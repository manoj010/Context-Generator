# AI Context Generator Backend

FastAPI backend for the AI Context Generator. The first iteration uses a deterministic mock AI service, so no API keys are required.

## Setup

```bash
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The API runs at:

```text
http://localhost:8000
```

## Endpoint

```http
POST /api/generate-context
```

Request:

```json
{
  "input_text": "An app that helps users convert rough ideas into polished summaries.",
  "tone": "professional"
}
```

Response:

```json
{
  "one_word_hook": "Clarity",
  "short_summary": "A focused solution for an app that helps users convert rough ideas into polished summaries.",
  "small_context": "...",
  "long_context": "...",
  "tags": ["Writing", "Product", "Ideas"]
}
```

## Validation

- `input_text` is required.
- Minimum length: 5 characters.
- Maximum length: 3000 characters.
- `tone` must be one of: `professional`, `casual`, `technical`, `startup`, `luxury`.
