import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const BASE_DIR = path.resolve(__dirname, "..", "..");
export const DATA_DIR = path.join(BASE_DIR, "data");
export const PDF_DIR = path.join(DATA_DIR, "pdfs");
export const INDEX_DIR = path.join(DATA_DIR, "index");
export const PUBLIC_DIR = path.join(BASE_DIR, "public");
export const DIST_DIR = path.join(BASE_DIR, "dist");

function validModel(raw: string | undefined, fallback: string): string {
  const trimmed = (raw ?? "").trim();
  return /^gemini-[a-z0-9.-]{1,48}$/i.test(trimmed) ? trimmed : fallback;
}

export const PORT = Number.parseInt(process.env.PORT ?? "3000", 10) || 3000;
export const GEMINI_API_KEY = (process.env.GEMINI_API_KEY ?? "").trim();
export const GEMINI_LIVE_MODEL = validModel(process.env.GEMINI_LIVE_MODEL, "gemini-4-live");
export const GEMINI_FAST_MODEL = validModel(process.env.GEMINI_FAST_MODEL, "gemini-4-hydrogen");
export const GEMINI_EMBED_MODEL = validModel(process.env.GEMINI_EMBED_MODEL, "gemini-embedding-2");
export const GEMINI_TTS_MODEL = validModel(
  process.env.GEMINI_TTS_MODEL,
  "gemini-3.8-flash-lite-tts"
);
export const GEMINI_TRANSCRIBE_MODEL = validModel(
  process.env.GEMINI_TRANSCRIBE_MODEL,
  "gemini-3.5-transcribe"
);
export const RAG_SIMILARITY_THRESHOLD =
  Number.parseFloat(process.env.RAG_SIMILARITY_THRESHOLD ?? "0.68") || 0.68;
export const RAG_TOP_K = Number.parseInt(process.env.RAG_TOP_K ?? "4", 10) || 4;
