"""Web search through Tavily (free plan). Returns page text so code can verify quotes."""

import re
from dataclasses import dataclass

import httpx

from app.config import settings
from app.usage import Usage

TAVILY_URL = "https://api.tavily.com/search"


class SearchError(Exception):
    """Search is unavailable (no key, out of credits, network)."""


@dataclass
class Page:
    url: str
    title: str
    text: str  # snippet + page text; every quote is checked against this
    date: str = ""  # "2021-08-12" or "2021" when known, otherwise ""


_URL_DATE = re.compile(r"/((?:19|20)\d\d)(?:[/-](\d\d))?(?:[/-](\d\d))?/")


def page_date(published: str | None, url: str) -> str:
    """Publication date from Tavily if it gives one, otherwise from the URL (/2021/08/...)."""
    if published and re.match(r"(19|20)\d\d-\d\d-\d\d", published):
        return published[:10]
    match = _URL_DATE.search(url)
    if not match:
        return ""
    return "-".join(part for part in match.groups() if part)


def search(query: str, max_results: int = 5, usage: Usage | None = None) -> list[Page]:
    try:
        response = httpx.post(
            TAVILY_URL,
            headers={"Authorization": f"Bearer {settings.tavily_api_key}"},
            json={
                "query": query,
                "max_results": max_results,
                "search_depth": "basic",  # 1 credit per search
                "include_raw_content": "text",
            },
            timeout=30,
        )
        response.raise_for_status()
    except httpx.HTTPError as e:
        raise SearchError(f"search failed for '{query}': {e}") from e
    if usage is not None:
        usage.searches += 1

    pages = []
    for r in response.json().get("results", []):
        text = "\n".join(t for t in (r.get("content"), r.get("raw_content")) if t)
        if r.get("url") and text:
            pages.append(Page(
                url=r["url"], title=r.get("title") or r["url"], text=text,
                date=page_date(r.get("published_date"), r["url"]),
            ))
    return pages