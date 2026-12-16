"""
Evidence checks done by code, not by the model.

A quote counts only if it really appears in the page text the model was given.
Whitespace, letter case and typographic quotes/dashes are ignored, nothing else.
"""

import re

MIN_QUOTE_CHARS = 15

_TRANSLATE = str.maketrans({"‘": "'", "’": "'", "“": '"', "”": '"', "–": "-", "—": "-", " ": " "})


def normalize(text: str) -> str:
    return re.sub(r"\s+", " ", text.translate(_TRANSLATE)).strip().lower()


def quote_in(quote: str | None, text: str) -> bool:
    """True if the quote (or every part of it around '...') appears in the text."""
    if not quote:
        return False
    page = normalize(text)
    parts = [normalize(p).strip(" .\"'") for p in re.split(r"\.\.\.|…", quote)]
    parts = [p for p in parts if p]
    if not parts or sum(len(p) for p in parts) < MIN_QUOTE_CHARS:
        return False
    return all(p in page for p in parts)


def numbers_in(text: str) -> set[str]:
    """Numbers as written: '9', '85', '2.5'. Used to catch invented figures in emails."""
    return set(re.findall(r"\d+(?:[.,]\d+)?", text))
