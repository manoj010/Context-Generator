from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.schemas import ContextRequest, ContextResponse
from app.services.ai_service import generate_context

app = FastAPI(
    title="AI Context Generator API",
    description="Generate structured context from raw text.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/generate-context", response_model=ContextResponse)
def generate_context_endpoint(payload: ContextRequest) -> ContextResponse:
    return generate_context(payload)
