"""
Evidence checks done by code, not by the model.

A quote counts only if it really appears, as one continuous piece, in the page text the
model was given. Whitespace, letter case and typographic quotes/dashes are ignored, nothing else.
Joining pieces with "..." is not allowed: it lets the model build a sentence the page never says.
"""

import re

MIN_QUOTE_CHARS = 15

_TRANSLATE = str.maketrans({"‘": "'", "’": "'", "“": '"', "”": '"', "–": "-", "—": "-", " ": " ", "…": "..."})


def normalize(text: str) -> str:
    return re.sub(r"\s+", " ", text.translate(_TRANSLATE)).strip().lower()


def quote_in(quote: str | None, text: str) -> bool:
    """True if the quote appears in the text as one continuous piece."""
    if not quote:
        return False
    # "..." at the very start or end (a cut sentence) is fine; in the middle it is a join
    q = normalize(quote).strip(" \"'")
    q = q.removeprefix("...").removesuffix("...").strip(" .\"'")
    if "..." in q or len(q) < MIN_QUOTE_CHARS:
        return False
    return q in normalize(text)


def year_of(date: str) -> int | None:
    """Year from a date like '2021-08-12' or '2021'."""
    match = re.match(r"(19|20)\d\d", date or "")
    return int(match.group(0)) if match else None


def numbers_in(text: str) -> set[str]:
    """Numbers as written: '9', '85', '2.5'. Used to catch invented figures in emails."""
    return set(re.findall(r"\d+(?:[.,]\d+)?", text))