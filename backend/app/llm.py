import json
from collections.abc import Callable
from typing import TypeVar

from openai import OpenAI, OpenAIError
from pydantic import BaseModel, ValidationError

from app.config import settings
from app.usage import Usage

T = TypeVar("T", bound=BaseModel)

MAX_TOKENS = 2000


class LLMError(Exception):
    """The model is unavailable or returned an invalid answer twice."""


# max_retries: the OpenAI client waits and retries by itself on 429 (free-tier rate limit)
client = OpenAI(
    base_url=settings.llm_base_url,
    api_key=settings.llm_api_key,
    timeout=settings.llm_timeout,
    max_retries=5,
)


def _complete(messages: list[dict], temperature: float, usage: Usage | None) -> str:
    try:
        response = client.chat.completions.create(
            model=settings.llm_model,
            messages=messages,
            temperature=temperature,
            max_tokens=MAX_TOKENS,
        )
    except OpenAIError as e:
        raise LLMError(f"model request failed: {e}") from e
    if usage is not None and response.usage is not None:
        usage.add_llm(response.usage.prompt_tokens, response.usage.completion_tokens)
    return response.choices[0].message.content or ""


def _extract_json(text: str) -> str:
    start, end = text.find("{"), text.rfind("}")
    if start == -1 or end < start:
        return text
    return text[start : end + 1]


def _schema_instructions(schema: type[BaseModel]) -> str:
    return (
        "\n\nReply with ONLY a JSON object, no other text. "
        "It must match this JSON Schema:\n"
        + json.dumps(schema.model_json_schema(), ensure_ascii=False)
    )


def _parse(
    raw: str, schema: type[T], check: Callable[[T], list[str]] | None
) -> tuple[T | None, list[str]]:
    try:
        obj = schema.model_validate_json(_extract_json(raw))
    except ValidationError as error:
        return None, [f"Invalid JSON for the schema: {error.errors(include_url=False)}"]
    return obj, (check(obj) if check else [])


def chat_json(
    system: str,
    user: str,
    schema: type[T],
    temperature: float = 0.3,
    check: Callable[[T], list[str]] | None = None,
    usage: Usage | None = None,
) -> T:
    """
    Asks the model for JSON matching `schema`. If the JSON is invalid or `check` finds
    problems, the model gets ONE retry with the exact list of problems.
    After the retry the answer is returned even if `check` still complains:
    the caller re-checks it and downgrades what cannot be verified.
    """
    messages = [
        {"role": "system", "content": system + _schema_instructions(schema)},
        {"role": "user", "content": user},
    ]
    raw = _complete(messages, temperature, usage)
    obj, problems = _parse(raw, schema, check)
    if obj is not None and not problems:
        return obj

    messages += [
        {"role": "assistant", "content": raw},
        {
            "role": "user",
            "content": "Your previous answer has problems:\n- "
            + "\n- ".join(problems)
            + "\nReply with ONLY the corrected JSON object.",
        },
    ]
    raw = _complete(messages, 0.0, usage)
    obj, problems = _parse(raw, schema, check)
    if obj is None:
        reason = problems[0][:300] if problems else "unknown"
        raise LLMError(f"model returned invalid output twice: {reason}")
    return obj
