"""Ingest official scheme guideline PDFs into a disk-persisted numpy vector index.

Usage:
    python -m backend.scripts.ingest
"""

from __future__ import annotations

import json
import sys
import time
from pathlib import Path

import numpy as np
from google import genai
from google.genai import types
from pypdf import PdfReader

from backend.app.config import (
    GEMINI_API_KEY,
    GEMINI_EMBED_MODEL,
    INDEX_DIR,
    PDF_DIR,
)
from backend.app.rag import EMBEDDING_DIM, normalize_rows

# About 500 tokens (~375 words) with ~75-word overlap.
TARGET_WORDS = 375
OVERLAP_WORDS = 75


def load_manifest(pdf_dir: Path) -> list[dict[str, str]]:
    manifest_path = pdf_dir / "manifest.json"
    if not manifest_path.exists():
        raise FileNotFoundError(
            f"Missing {manifest_path}. Provide manifest.json mapping PDFs to scheme & source_url."
        )
    return json.loads(manifest_path.read_text(encoding="utf-8"))


def chunk_words(text: str, target_words: int = TARGET_WORDS, overlap_words: int = OVERLAP_WORDS) -> list[str]:
    words = text.split()
    if not words:
        return []
    if len(words) <= target_words:
        return [" ".join(words)]

    chunks: list[str] = []
    step = max(1, target_words - overlap_words)
    for start in range(0, len(words), step):
        window = words[start : start + target_words]
        if len(window) < 25 and chunks:
            break
        chunks.append(" ".join(window))
        if start + target_words >= len(words):
            break
    return chunks


def extract_chunks(manifest: list[dict[str, str]], pdf_dir: Path) -> list[dict]:
    records: list[dict] = []
    for entry in manifest:
        pdf_path = pdf_dir / entry["filename"]
        if not pdf_path.exists():
            raise FileNotFoundError(f"PDF not found: {pdf_path}")

        reader = PdfReader(str(pdf_path))
        scheme = entry["scheme"]
        source_url = entry["source_url"]

        for page_num, page in enumerate(reader.pages, start=1):
            raw_text = (page.extract_text() or "").strip()
            if not raw_text:
                continue
            cleaned = " ".join(raw_text.split())
            for part_idx, chunk_text in enumerate(chunk_words(cleaned), start=1):
                records.append(
                    {
                        "id": f"{pdf_path.stem}-p{page_num}-c{part_idx}",
                        "scheme": scheme,
                        "source_url": source_url,
                        "page": page_num,
                        "text": chunk_text,
                    }
                )
    return records


def embed_records(records: list[dict]) -> np.ndarray:
    if not GEMINI_API_KEY:
        raise RuntimeError("GEMINI_API_KEY is required to run ingestion.")

    client = genai.Client(
        api_key=GEMINI_API_KEY,
        http_options={"api_version": "v1beta"},
    )
    vectors: list[list[float]] = []

    for idx, rec in enumerate(records, start=1):
        content = (
            f"title: {rec['scheme']} (page {rec['page']}) | text: {rec['text']}"
            if "embedding-2" in GEMINI_EMBED_MODEL
            else rec["text"]
        )
        cfg = (
            types.EmbedContentConfig(output_dimensionality=EMBEDDING_DIM)
            if "embedding-2" in GEMINI_EMBED_MODEL
            else types.EmbedContentConfig(
                task_type="RETRIEVAL_DOCUMENT",
                output_dimensionality=EMBEDDING_DIM,
            )
        )
        resp = client.models.embed_content(
            model=GEMINI_EMBED_MODEL,
            contents=content,
            config=cfg,
        )
        vectors.append(list(resp.embeddings[0].values))
        if idx % 10 == 0 or idx == len(records):
            print(f"Embedded {idx}/{len(records)} chunks...")
        time.sleep(0.05)

    mat = np.array(vectors, dtype=np.float32)
    return normalize_rows(mat)


def main() -> int:
    PDF_DIR.mkdir(parents=True, exist_ok=True)
    INDEX_DIR.mkdir(parents=True, exist_ok=True)

    manifest = load_manifest(PDF_DIR)
    records = extract_chunks(manifest, PDF_DIR)
    if not records:
        print("No text chunks extracted from PDFs.", file=sys.stderr)
        return 1

    print(f"Extracted {len(records)} chunks across {len(manifest)} PDFs.")
    vectors = embed_records(records)

    np.save(INDEX_DIR / "embeddings.npy", vectors)
    (INDEX_DIR / "chunks.json").write_text(
        json.dumps(records, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"Saved index to {INDEX_DIR} ({vectors.shape}).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
