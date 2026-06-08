from typing import Literal

from pydantic import BaseModel, Field

Tone = Literal["professional", "casual", "technical", "startup", "luxury"]


class ContextRequest(BaseModel):
    input_text: str = Field(..., min_length=5, max_length=3000)
    tone: Tone


class ContextResponse(BaseModel):
    one_word_hook: str
    short_summary: str
    small_context: str
    long_context: str
    tags: list[str]
