"""In-memory numpy vector index and Gemini embedding retrieval for scheme PDFs."""

from __future__ import annotations

import json
import logging
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import numpy as np
from google import genai
from google.genai import types

from .config import (
    GEMINI_API_KEY,
    GEMINI_EMBED_MODEL,
    INDEX_DIR,
    RAG_SIMILARITY_THRESHOLD,
    RAG_TOP_K,
)

logger = logging.getLogger(__name__)

EMBEDDING_DIM = 768

SCHEME_ALIASES: dict[str, tuple[str, ...]] = {
    "PM-KISAN": ("pm-kisan", "pm kisan", "pmkisan", "kisan samman"),
    "Ayushman Bharat PM-JAY": ("pm-jay", "pmjay", "ayushman", "nha", "jan arogya"),
    "Mukhyamantri Majhi Ladki Bahin Yojana": (
        "ladki bahin",
        "ladaki bahin",
        "majhi ladki",
        "maharashtra",
    ),
}


def canonicalize_scheme(name: str | None) -> str | None:
    if not name:
        return None
    low = name.strip().lower()
    for canonical, aliases in SCHEME_ALIASES.items():
        if low == canonical.lower() or any(alias in low for alias in aliases):
            return canonical
    return name.strip()


def normalize_rows(matrix: np.ndarray) -> np.ndarray:
    if matrix.size == 0:
        return matrix
    norms = np.linalg.norm(matrix, axis=1, keepdims=True)
    norms = np.where(norms == 0, 1.0, norms)
    return (matrix / norms).astype(np.float32)


@dataclass
class ChunkRecord:
    chunk_id: str
    scheme: str
    source_url: str
    page: int
    text: str


class SchemeVectorIndex:
    """Loads disk-persisted embeddings + chunk metadata into memory for fast cosine search."""

    def __init__(self, index_dir: Path = INDEX_DIR) -> None:
        self.index_dir = index_dir
        self.chunks: list[ChunkRecord] = []
        self.vectors: np.ndarray = np.empty((0, EMBEDDING_DIM), dtype=np.float32)
        self._client: genai.Client | None = None
        self.load()

    def load(self) -> None:
        emb_path = self.index_dir / "embeddings.npy"
        meta_path = self.index_dir / "chunks.json"
        if not emb_path.exists() or not meta_path.exists():
            logger.warning("RAG index files not found in %s; starting empty.", self.index_dir)
            self.chunks = []
            self.vectors = np.empty((0, EMBEDDING_DIM), dtype=np.float32)
            return

        raw_meta = json.loads(meta_path.read_text(encoding="utf-8"))
        self.chunks = [
            ChunkRecord(
                chunk_id=item["id"],
                scheme=item["scheme"],
                source_url=item["source_url"],
                page=int(item["page"]),
                text=item["text"],
            )
            for item in raw_meta
        ]
        vecs = np.load(emb_path).astype(np.float32)
        if vecs.ndim == 1 and vecs.size > 0:
            vecs = vecs.reshape(1, -1)
        self.vectors = normalize_rows(vecs)
        logger.info("Loaded %d indexed chunks from %s", len(self.chunks), self.index_dir)

    def _get_client(self) -> genai.Client:
        if self._client is None:
            if not GEMINI_API_KEY:
                raise RuntimeError("GEMINI_API_KEY is not configured.")
            self._client = genai.Client(
                api_key=GEMINI_API_KEY,
                http_options={"api_version": "v1beta"},
            )
        return self._client

    def embed_query(self, query: str) -> np.ndarray:
        client = self._get_client()
        prompt_text = (
            f"task: question answering | query: {query}"
            if "embedding-2" in GEMINI_EMBED_MODEL
            else query
        )
        cfg = (
            types.EmbedContentConfig(output_dimensionality=EMBEDDING_DIM)
            if "embedding-2" in GEMINI_EMBED_MODEL
            else types.EmbedContentConfig(
                task_type="RETRIEVAL_QUERY",
                output_dimensionality=EMBEDDING_DIM,
            )
        )
        response = client.models.embed_content(
            model=GEMINI_EMBED_MODEL,
            contents=prompt_text,
            config=cfg,
        )
        values = np.array(response.embeddings[0].values, dtype=np.float32)
        norm = float(np.linalg.norm(values))
        if norm > 0:
            values = values / norm
        return values

    def search(
        self,
        query: str,
        scheme: str | None = None,
        top_k: int = RAG_TOP_K,
        threshold: float = RAG_SIMILARITY_THRESHOLD,
    ) -> dict[str, Any]:
        if not self.chunks or self.vectors.shape[0] == 0:
            return {
                "found": False,
                "threshold": threshold,
                "best_score": 0.0,
                "results": [],
                "reason": "Index is empty.",
            }

        q_vec = self.embed_query(query)
        scores = self.vectors @ q_vec

        canonical_scheme = canonicalize_scheme(scheme)
        if canonical_scheme:
            candidate_indices = [
                i
                for i, c in enumerate(self.chunks)
                if c.scheme.lower() == canonical_scheme.lower()
            ]
        else:
            candidate_indices = list(range(len(self.chunks)))

        if not candidate_indices:
            return {
                "found": False,
                "threshold": threshold,
                "best_score": 0.0,
                "results": [],
                "reason": f"No documents indexed for scheme '{scheme}'.",
            }

        ranked = sorted(candidate_indices, key=lambda idx: float(scores[idx]), reverse=True)
        best_score = float(scores[ranked[0]])
        hits: list[dict[str, Any]] = []
        for idx in ranked[:top_k]:
            score = float(scores[idx])
            if score < threshold:
                continue
            chunk = self.chunks[idx]
            hits.append(
                {
                    "chunk_id": chunk.chunk_id,
                    "scheme": chunk.scheme,
                    "source_url": chunk.source_url,
                    "page": chunk.page,
                    "score": round(score, 4),
                    "text": chunk.text,
                }
            )

        return {
            "found": len(hits) > 0,
            "threshold": threshold,
            "best_score": round(best_score, 4),
            "results": hits,
        }


_index_singleton: SchemeVectorIndex | None = None


def get_index() -> SchemeVectorIndex:
    global _index_singleton
    if _index_singleton is None:
        _index_singleton = SchemeVectorIndex()
    return _index_singleton
