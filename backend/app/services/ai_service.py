import re
from collections import Counter

from app.schemas import ContextRequest, ContextResponse


STOP_WORDS = {
    "a",
    "an",
    "and",
    "are",
    "as",
    "at",
    "be",
    "by",
    "for",
    "from",
    "helps",
    "in",
    "into",
    "is",
    "it",
    "of",
    "on",
    "or",
    "that",
    "the",
    "their",
    "this",
    "to",
    "users",
    "with",
}

TONE_OPENERS = {
    "professional": "This solution helps teams",
    "casual": "This makes it easier for people",
    "technical": "This system is designed to",
    "startup": "This product helps modern teams",
    "luxury": "This refined experience helps users",
}

TONE_BENEFITS = {
    "professional": "clearer communication, stronger positioning, and more consistent messaging",
    "casual": "turn loose thoughts into something simple, useful, and easy to share",
    "technical": "transform unstructured input into normalized, reusable context artifacts",
    "startup": "move from rough idea to launch-ready messaging faster",
    "luxury": "shape raw ideas into polished, elevated, and memorable language",
}

HOOKS = {
    "ai": "Clarity",
    "app": "Clarity",
    "idea": "Spark",
    "ideas": "Spark",
    "write": "Voice",
    "writing": "Voice",
    "summary": "Clarity",
    "summaries": "Clarity",
    "product": "Momentum",
    "team": "Alignment",
    "data": "Insight",
    "design": "Elegance",
}


def generate_context(payload: ContextRequest) -> ContextResponse:
    """Deterministic mock generator, shaped so a real provider can replace it later."""
    cleaned = _normalize_text(payload.input_text)
    keywords = _extract_keywords(cleaned)
    hook = _select_hook(keywords)
    subject = _subject_phrase(cleaned)
    tags = _generate_tags(keywords, cleaned)

    return ContextResponse(
        one_word_hook=hook,
        short_summary=_short_summary(subject, payload.tone),
        small_context=_small_context(subject, payload.tone),
        long_context=_long_context(subject, payload.tone),
        tags=tags,
    )


def _normalize_text(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def _extract_keywords(text: str) -> list[str]:
    words = re.findall(r"[A-Za-z][A-Za-z0-9-]{2,}", text.lower())
    filtered = [word for word in words if word not in STOP_WORDS]
    counts = Counter(filtered)
    return [word for word, _ in counts.most_common(8)]


def _select_hook(keywords: list[str]) -> str:
    for keyword in keywords:
        if keyword in HOOKS:
            return HOOKS[keyword]
    return keywords[0].capitalize() if keywords else "Clarity"


def _subject_phrase(text: str) -> str:
    sentence = re.split(r"(?<=[.!?])\s+", text)[0]
    sentence = sentence.strip(" .!?")
    if len(sentence) <= 140:
        return sentence[0].lower() + sentence[1:] if sentence else "the idea"
    return sentence[:137].rsplit(" ", 1)[0].lower() + "..."


def _short_summary(subject: str, tone: str) -> str:
    templates = {
        "professional": f"A focused solution for {subject}.",
        "casual": f"A simple way to make {subject} easier to understand.",
        "technical": f"A structured approach for processing {subject}.",
        "startup": f"A faster way to turn {subject} into usable momentum.",
        "luxury": f"An elevated approach to presenting {subject}.",
    }
    return templates[tone]


def _small_context(subject: str, tone: str) -> str:
    return (
        f"{TONE_OPENERS[tone]} turn {subject} into clear, structured context. "
        f"It is useful when raw notes, early concepts, or rough descriptions need "
        f"{TONE_BENEFITS[tone]}."
    )


def _long_context(subject: str, tone: str) -> str:
    return (
        f"{TONE_OPENERS[tone]} transform {subject} into polished context that can support "
        f"websites, blogs, portfolios, product pages, internal briefs, and campaign drafts. "
        f"The generated output gives users a quick hook, a concise summary, expandable context, "
        f"and searchable tags, making it easier to move from an unfinished thought to content "
        f"that feels organized, intentional, and ready for the next step. In a {tone} tone, "
        f"the result emphasizes {TONE_BENEFITS[tone]}."
    )


def _generate_tags(keywords: list[str], text: str) -> list[str]:
    lower_text = text.lower()
    tags: list[str] = []

    if "ai" in lower_text or "artificial intelligence" in lower_text:
        tags.append("AI")
    if any(word in lower_text for word in ["write", "writing", "summary", "summaries", "content"]):
        tags.append("Writing")
    if any(word in lower_text for word in ["app", "tool", "product", "platform"]):
        tags.append("Product")
    if any(word in lower_text for word in ["team", "workflow", "productivity"]):
        tags.append("Productivity")

    tags.extend(keyword.capitalize() for keyword in keywords if keyword.capitalize() not in tags)
    fallback_tags = ["Context", "Content", "Ideas", "Communication"]

    for tag in fallback_tags:
        if tag not in tags:
            tags.append(tag)

    return tags[:6]
