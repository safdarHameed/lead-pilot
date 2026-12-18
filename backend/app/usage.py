import time
from dataclasses import dataclass, field


@dataclass
class Usage:
    """What one run cost: needed for the AI Disclosure Statement (calls and tokens per run)."""

    llm_calls: int = 0
    prompt_tokens: int = 0
    completion_tokens: int = 0
    searches: int = 0
    started: float = field(default_factory=time.monotonic)

    def add_llm(self, prompt_tokens: int, completion_tokens: int) -> None:
        self.llm_calls += 1
        self.prompt_tokens += prompt_tokens
        self.completion_tokens += completion_tokens

    def as_dict(self) -> dict:
        return {
            "llm_calls": self.llm_calls,
            "prompt_tokens": self.prompt_tokens,
            "completion_tokens": self.completion_tokens,
            "searches": self.searches,
            "seconds": round(time.monotonic() - self.started, 1),
        }
