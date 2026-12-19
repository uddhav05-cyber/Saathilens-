import fs from "node:fs";
import path from "node:path";
import { GoogleGenAI } from "@google/genai";
import {
  GEMINI_API_KEY,
  GEMINI_EMBED_MODEL,
  INDEX_DIR,
  RAG_SIMILARITY_THRESHOLD,
  RAG_TOP_K,
} from "./config.ts";
import { VERIFIED_SCHEMES } from "./schemesData.ts";

export const EMBEDDING_DIM = 768;

const SCHEME_ALIASES: Record<string, string[]> = {
  "PM-KISAN": ["pm-kisan", "pm kisan", "pmkisan", "kisan samman"],
  "Ayushman Bharat PM-JAY": ["pm-jay", "pmjay", "ayushman", "nha", "jan arogya"],
  "Mukhyamantri Majhi Ladki Bahin Yojana": [
    "ladki bahin",
    "ladaki bahin",
    "majhi ladki",
    "maharashtra",
  ],
};

export function canonicalizeScheme(name: string | null | undefined): string | null {
  if (!name) return null;
  const low = name.trim().toLowerCase();
  if (!low) return null;
  for (const [canonical, aliases] of Object.entries(SCHEME_ALIASES)) {
    if (low === canonical.toLowerCase() || aliases.some((alias) => low.includes(alias))) {
      return canonical;
    }
  }
  return name.trim();
}

export interface ChunkRecord {
  id: string;
  scheme: string;
  source_url: string;
  page: number;
  text: string;
}

export interface SearchHit {
  chunk_id: string;
  scheme: string;
  scheme_id?: string;
  source_url: string;
  page: number | string;
  score: number;
  text: string;
  last_verified?: string;
}

export interface SearchResult {
  found: boolean;
  threshold: number;
  best_score: number;
  results: SearchHit[];
  reason?: string;
}

function normalizeVector(vec: Float32Array): Float32Array {
  let normSq = 0;
  for (let i = 0; i < vec.length; i++) {
    normSq += vec[i] * vec[i];
  }
  const norm = Math.sqrt(normSq);
  if (norm === 0) return vec;
  const out = new Float32Array(vec.length);
  for (let i = 0; i < vec.length; i++) {
    out[i] = vec[i] / norm;
  }
  return out;
}

function dotProduct(a: Float32Array, b: Float32Array): number {
  const len = Math.min(a.length, b.length);
  let sum = 0;
  for (let i = 0; i < len; i++) {
    sum += a[i] * b[i];
  }
  return sum;
}

function parseFloat32Npy(buffer: Buffer): { rows: number; cols: number; data: Float32Array[] } {
  const magic = buffer.subarray(0, 6).toString("latin1");
  if (magic !== "\x93NUMPY") {
    throw new Error("Invalid .npy file header");
  }
  const major = buffer[6];
  const headerLen = major === 1 ? buffer.readUInt16LE(8) : buffer.readUInt32LE(8);
  const headerStart = major === 1 ? 10 : 12;
  const headerStr = buffer.subarray(headerStart, headerStart + headerLen).toString("latin1");

  if (!headerStr.includes("'<f4'") && !headerStr.includes('"<f4"')) {
    throw new Error(`Unsupported .npy dtype in header: ${headerStr}`);
  }

  const shapeMatch = headerStr.match(/'shape'\s*:\s*\(([^)]+)\)/);
  if (!shapeMatch) {
    throw new Error(`Could not parse shape from .npy header: ${headerStr}`);
  }
  const dims = shapeMatch[1]
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => Number.parseInt(s, 10));

  const rows = dims.length === 1 ? 1 : dims[0];
  const cols = dims.length === 1 ? dims[0] : dims[1];
  const dataOffset = headerStart + headerLen;

  const vectors: Float32Array[] = [];
  for (let r = 0; r < rows; r++) {
    const vec = new Float32Array(cols);
    const rowByteOffset = dataOffset + r * cols * 4;
    for (let c = 0; c < cols; c++) {
      vec[c] = buffer.readFloatLE(rowByteOffset + c * 4);
    }
    vectors.push(normalizeVector(vec));
  }

  return { rows, cols, data: vectors };
}

const STOP_WORDS = new Set([
  "what", "when", "where", "which", "who", "how", "why", "is", "are", "am", "was", "were",
  "the", "a", "an", "in", "on", "at", "for", "of", "to", "from", "with", "by", "and", "or",
  "can", "could", "would", "should", "do", "does", "did", "my", "me", "i", "you", "your",
  "this", "that", "these", "those", "about", "get", "have", "has", "2024", "2025", "2026",
  "क्या", "मैं", "के", "लिए", "हूँ", "है", "को", "का", "की", "में", "से", "और", "यह", "मुझे", "कैसे",
  "मला", "साठी", "काय", "आहे", "मी", "आणि", "हे", "कसे", "कोणती",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

export class SchemeVectorIndex {
  private readonly indexDir: string;
  public chunks: ChunkRecord[] = [];
  private vectors: Float32Array[] = [];
  private aiClient: GoogleGenAI | null = null;

  constructor(indexDir: string = INDEX_DIR) {
    this.indexDir = indexDir;
    this.load();
  }

  public load(): void {
    const embPath = path.join(this.indexDir, "embeddings.npy");
    const metaPath = path.join(this.indexDir, "chunks.json");
    if (!fs.existsSync(embPath) || !fs.existsSync(metaPath)) {
      console.warn(`RAG index files not found in ${this.indexDir}; starting with structured catalog only.`);
      this.chunks = [];
      this.vectors = [];
      return;
    }

    const rawMeta = JSON.parse(fs.readFileSync(metaPath, "utf-8")) as Array<{
      id: string;
      scheme: string;
      source_url: string;
      page: number | string;
      text: string;
    }>;

    this.chunks = rawMeta.map((item) => ({
      id: item.id,
      scheme: item.scheme,
      source_url: item.source_url,
      page: Number(item.page),
      text: item.text,
    }));

    const npyBuf = fs.readFileSync(embPath);
    const parsed = parseFloat32Npy(npyBuf);
    this.vectors = parsed.data;
    console.log(`Loaded ${this.chunks.length} indexed chunks (${parsed.rows}x${parsed.cols}) from ${this.indexDir}`);
  }

  private getClient(): GoogleGenAI {
    if (!this.aiClient) {
      if (!GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY is not configured.");
      }
      this.aiClient = new GoogleGenAI({
        apiKey: GEMINI_API_KEY,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } },
      });
    }
    return this.aiClient;
  }

  public async embedQuery(query: string): Promise<Float32Array> {
    const client = this.getClient();
    const isEmbed2 = GEMINI_EMBED_MODEL.includes("embedding-2");
    const promptText = isEmbed2 ? `task: question answering | query: ${query}` : query;
    const config = isEmbed2
      ? { outputDimensionality: EMBEDDING_DIM }
      : { taskType: "RETRIEVAL_QUERY", outputDimensionality: EMBEDDING_DIM };

    const response = await client.models.embedContent({
      model: GEMINI_EMBED_MODEL,
      contents: promptText,
      config,
    });

    const values = response.embeddings?.[0]?.values;
    if (!values || values.length === 0) {
      throw new Error("Embedding API returned no values.");
    }
    return normalizeVector(Float32Array.from(values));
  }

  private searchStructuredCatalog(query: string, topK: number = 3): SearchHit[] {
    const qTokens = tokenize(query);
    if (qTokens.length === 0) return [];
    const qLower = query.toLowerCase();

    const scored: Array<{ hit: SearchHit; score: number }> = [];
    for (const scheme of VERIFIED_SCHEMES) {
      const nameAndKeywords = [
        scheme.id,
        scheme.name.en,
        scheme.name.hi,
        scheme.name.mr,
        ...scheme.searchKeywords,
      ]
        .join(" ")
        .toLowerCase();

      const corpusText = [
        nameAndKeywords,
        scheme.department.en,
        scheme.benefitAmount.en,
        scheme.shortDescription.en,
        ...scheme.eligibilityRules.en,
        ...scheme.requiredDocuments.map((d) => d.name.en),
        ...scheme.applicationProcess.en,
        scheme.sourceExcerpt,
      ]
        .join(" ")
        .toLowerCase();

      const corpusTokenSet = new Set(tokenize(corpusText));
      let matches = 0;
      let keywordHits = 0;

      for (const tok of qTokens) {
        const matchedWord =
          corpusTokenSet.has(tok) ||
          (tok.length >= 4 && corpusText.includes(tok));
        if (matchedWord) {
          matches += 1;
          if (nameAndKeywords.includes(tok)) {
            keywordHits += 1;
          }
        }
      }

      // Direct scheme alias check (e.g., "pm-kisan", "ladki bahin")
      const aliasBoost =
        qLower.includes(scheme.id) ||
        scheme.searchKeywords.some((kw) => kw.length >= 4 && qLower.includes(kw.toLowerCase()))
          ? 0.45
          : 0;

      if (matches === 0 && aliasBoost === 0) continue;

      const tokenRatio = matches / Math.max(2, qTokens.length);
      const score = Math.min(0.95, tokenRatio + keywordHits * 0.25 + aliasBoost);

      if (score >= 0.55) {
        scored.push({
          score,
          hit: {
            chunk_id: `catalog-${scheme.id}`,
            scheme: scheme.name.en,
            scheme_id: scheme.id,
            source_url: scheme.sourceUrl,
            page: scheme.pageOrSection,
            score: Math.round(score * 10000) / 10000,
            text: `${scheme.sourceExcerpt} Eligibility: ${scheme.eligibilityRules.en.join(" ")} Documents: ${scheme.requiredDocuments.map((d) => d.name.en).join(", ")}.`,
            last_verified: scheme.lastVerifiedDate,
          },
        });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, topK).map((s) => s.hit);
  }

  public async search(
    query: string,
    scheme?: string | null,
    topK: number = RAG_TOP_K,
    threshold: number = RAG_SIMILARITY_THRESHOLD
  ): Promise<SearchResult> {
    const canonical = canonicalizeScheme(scheme);
    const hits: SearchHit[] = [];
    let bestScore = 0;

    if (GEMINI_API_KEY && this.chunks.length > 0 && this.vectors.length > 0) {
      try {
        const qVec = await this.embedQuery(query);
        const candidateIndices: number[] = [];
        for (let i = 0; i < this.chunks.length; i++) {
          if (!canonical || this.chunks[i].scheme.toLowerCase() === canonical.toLowerCase()) {
            candidateIndices.push(i);
          }
        }

        if (candidateIndices.length > 0) {
          const scored = candidateIndices.map((idx) => ({
            idx,
            score: dotProduct(this.vectors[idx], qVec),
          }));
          scored.sort((a, b) => b.score - a.score);
          bestScore = scored[0].score;

          for (const item of scored.slice(0, topK)) {
            if (item.score < threshold) continue;
            const chunk = this.chunks[item.idx];
            const matchedScheme = VERIFIED_SCHEMES.find(
              (s) =>
                s.name.en.toLowerCase().includes(chunk.scheme.toLowerCase()) ||
                chunk.scheme.toLowerCase().includes(s.id.replace("-", " "))
            );
            hits.push({
              chunk_id: chunk.id,
              scheme: chunk.scheme,
              scheme_id: matchedScheme?.id,
              source_url: chunk.source_url,
              page: chunk.page,
              score: Math.round(item.score * 10000) / 10000,
              text: chunk.text,
              last_verified: matchedScheme?.lastVerifiedDate ?? "2026-03-15",
            });
          }
        }
      } catch (err) {
        console.warn("Vector embedding search failed; falling back to verified catalog lexical match:", err);
      }
    }

    if (hits.length === 0) {
      const catalogHits = this.searchStructuredCatalog(query, topK);
      for (const hit of catalogHits) {
        if (!canonical || hit.scheme.toLowerCase().includes(canonical.toLowerCase())) {
          hits.push(hit);
          if (hit.score > bestScore) bestScore = hit.score;
        }
      }
    }

    return {
      found: hits.length > 0,
      threshold,
      best_score: Math.round(bestScore * 10000) / 10000,
      results: hits,
    };
  }
}

let indexSingleton: SchemeVectorIndex | null = null;

export function getIndex(): SchemeVectorIndex {
  if (!indexSingleton) {
    indexSingleton = new SchemeVectorIndex();
  }
  return indexSingleton;
}
