# Breadcrumbs: video-studio > scripts > help demo kokoro provider
# Purpose: Preserve the historical Kokoro CLI contract while directing operators to the checked-in audio assets.
# Public contract: Run as a compatibility CLI that validates invocation shape and reports the minimal-workspace limitation.

from __future__ import annotations

import argparse
import re
import sys


SENTENCE_PATTERN = re.compile(r"(?<=[.!?])\s+")


def split_text_for_synthesis(text: str, max_chunk_characters: int = 280) -> list[str]:
    normalized_text = " ".join(text.split())
    if not normalized_text:
        return []

    sentences = SENTENCE_PATTERN.split(normalized_text)
    chunks: list[str] = []
    current_chunk = ""

    for sentence in sentences:
        sentence = sentence.strip()
        if not sentence:
            continue

        candidate = sentence if not current_chunk else f"{current_chunk} {sentence}"
        if len(candidate) <= max_chunk_characters:
            current_chunk = candidate
            continue

        if current_chunk:
            chunks.append(current_chunk)
            current_chunk = ""

        while len(sentence) > max_chunk_characters:
            split_at = sentence.rfind(" ", 0, max_chunk_characters + 1)
            if split_at <= 0:
                split_at = max_chunk_characters
            chunks.append(sentence[:split_at].strip())
            sentence = sentence[split_at:].strip()

        current_chunk = sentence

    if current_chunk:
        chunks.append(current_chunk)

    return chunks


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Compatibility wrapper for the historical Kokoro help-demo provider."
    )
    parser.add_argument("--voice", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--text-file", required=True)
    parser.parse_args()

    print(
        "The minimal video-studio workspace does not bundle a live Kokoro synthesis runtime. "
        "Use the checked-in WAV assets under public/help-demo/audio or restore the full provider integration.",
        file=sys.stderr,
    )
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
