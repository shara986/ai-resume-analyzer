from __future__ import annotations

import re
from typing import Any


STOP_WORDS = {
    "the", "and", "a", "an", "to", "in", "of", "for", "with", "on", "at", "by",
    "from", "as", "is", "are", "was", "were", "be", "or", "that", "this", "it",
    "you", "your", "we", "our", "they", "their", "he", "she", "his", "her",
}


def _tokenize(text: str) -> list[str]:
    return re.findall(r"[a-z0-9]+", (text or "").lower())


def detect_keyword_stuffing(
    resume_text: str,
    keywords: list[str],
    threshold: float = 0.05,
) -> dict[str, Any]:
    tokens = _tokenize(resume_text)
    if not tokens:
        return {"flag": False, "repeated_terms": []}

    total = len(tokens)
    counts: dict[str, int] = {}
    for token in tokens:
        counts[token] = counts.get(token, 0) + 1

    repeated_terms: list[str] = []
    for kw in keywords:
        key = (kw or "").strip().lower()
        if not key:
            continue
        hits = counts.get(key, 0)
        if hits / total > threshold:
            repeated_terms.append(key)

    # Detect unnatural repetition of non-stopwords
    for token, hits in counts.items():
        if token in STOP_WORDS or len(token) < 4:
            continue
        if hits / total > threshold:
            repeated_terms.append(token)

    repeated_terms = sorted(set(repeated_terms))
    return {"flag": len(repeated_terms) > 0, "repeated_terms": repeated_terms}


def apply_quality_penalty(resume_quality_score: float, flagged: bool) -> float:
    if not flagged:
        return resume_quality_score
    penalty = 8.0
    return max(0.0, resume_quality_score - penalty)
