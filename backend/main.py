"""Small RAG API for the portfolio assistant. Resume text is extracted at request time."""

from __future__ import annotations

import os
import re
import time
from collections import defaultdict, deque
from pathlib import Path
from uuid import UUID, uuid4

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
try:
    from .ai_service import assistant_meta_response, generate_answer, scope_response
except ImportError:
    # Vercel can load this module directly as ``main:app`` when backend/ is its root.
    from ai_service import assistant_meta_response, generate_answer, scope_response
from pypdf import PdfReader

BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BACKEND_DIR.parent
ROOT = PROJECT_ROOT if (PROJECT_ROOT / "public").is_dir() else BACKEND_DIR
load_dotenv(ROOT / ".env")
DEFAULT_RESUME_PATH = (
    Path("public") / "Parvesh_Kumar_A_Resume.pdf"
    if (ROOT / "public").is_dir()
    else Path("assets") / "Parvesh_Kumar_A_Resume.pdf"
)
FALLBACK = "I don't have that information in my resume at the moment."
MAX_HISTORY = 8
RATE_WINDOW_SECONDS = 60
RATE_LIMIT = 12

app = FastAPI(title="Parvesh Portfolio Assistant", docs_url=None, redoc_url=None)
origins = [item.strip() for item in os.getenv("CHAT_ALLOWED_ORIGINS", "").split(",") if item.strip()]
if origins:
    app.add_middleware(CORSMiddleware, allow_origins=origins, allow_methods=["POST", "GET"], allow_headers=["Content-Type"])

requests_by_ip: dict[str, deque[float]] = defaultdict(deque)


class HistoryItem(BaseModel):
    role: str
    content: str = Field(max_length=2000)


class ChatRequest(BaseModel):
    conversation_id: str | None = None
    message: str = Field(min_length=1, max_length=2000)
    history: list[HistoryItem] = Field(default_factory=list, max_length=MAX_HISTORY)


class ChatResponse(BaseModel):
    answer: str
    conversation_id: str


def retrieve_resume(query: str) -> str:
    """Extract the current resume PDF and return the most relevant page text."""
    configured_path = Path(os.getenv("RESUME_PDF_PATH", str(DEFAULT_RESUME_PATH)))
    resume_path = configured_path if configured_path.is_absolute() else ROOT / configured_path
    if not resume_path.is_file():
        # Keep the resume available when backend/ is deployed as its own Vercel project.
        resume_path = BACKEND_DIR / "assets" / "Parvesh_Kumar_A_Resume.pdf"
    if not resume_path.is_file():
        raise HTTPException(status_code=503, detail="The resume PDF source was not found by the assistant.")
    try:
        pages = [page.extract_text() or "" for page in PdfReader(str(resume_path)).pages]
    except Exception:
        raise HTTPException(status_code=503, detail="The assistant could not read the resume PDF.") from None

    # Ignore punctuation such as the trailing period in "Tell me about Parvesh.".
    words = set(re.findall(r"[a-z0-9+#]{2,}", query.lower()))
    stop_words = {"what", "when", "where", "which", "who", "about", "tell", "does", "did", "have", "has", "his", "him", "the", "and", "for", "with", "from", "that", "this", "are", "is", "was", "were", "can", "could", "please", "parvesh", "me", "you", "your", "yourself", "my", "myself"}
    words -= stop_words
    synonyms = {"educational": "education", "academic": "education"}
    normalized_words = {synonyms.get(word, word) for word in words}
    for word in tuple(normalized_words):
        if len(word) > 4 and word.endswith("ies"):
            normalized_words.add(word[:-3] + "y")
        elif len(word) > 3 and word.endswith("s"):
            normalized_words.add(word[:-1])
    words = normalized_words
    if not words:
        words = {"parvesh"}

    chunks: list[tuple[int, str]] = []
    for page_number, page_text in enumerate(pages, start=1):
        content = page_text.strip()
        if not content:
            continue
        normalized = content.lower()
        score = sum(2 if re.search(rf"(?<!\w){re.escape(word)}(?!\w)", normalized) else 0 for word in words)
        if score:
            chunks.append((score, f"Resume page {page_number}:\n{content}"))
    chunks.sort(key=lambda item: item[0], reverse=True)
    return "\n\n".join(content for _, content in chunks[:3])


def check_rate_limit(client_ip: str) -> None:
    now = time.monotonic()
    calls = requests_by_ip[client_ip]
    while calls and now - calls[0] > RATE_WINDOW_SECONDS:
        calls.popleft()
    if len(calls) >= RATE_LIMIT:
        raise HTTPException(status_code=429, detail="Please wait a moment before sending another message.")
    calls.append(now)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/chat", response_model=ChatResponse)
def chat(body: ChatRequest, request: Request) -> ChatResponse:
    message = body.message.strip()
    if not message:
        raise HTTPException(status_code=422, detail="Message cannot be empty.")
    try:
        conversation_id = str(UUID(body.conversation_id)) if body.conversation_id else str(uuid4())
    except (ValueError, TypeError, AttributeError):
        conversation_id = str(uuid4())

    client_ip = request.client.host if request.client else "unknown"
    check_rate_limit(client_ip)
    meta_answer = assistant_meta_response(message)
    if meta_answer:
        return ChatResponse(answer=meta_answer, conversation_id=conversation_id)
    previous_question = next((item.content for item in reversed(body.history) if item.role == "user"), "")
    retrieval_question = message
    if re.search(r"\b(what makes (me|you) different|how am i different|what sets (me|you) apart|what are my strengths?)\b", message.lower()):
        retrieval_question += " skills experience projects"
    context = retrieve_resume(f"{retrieval_question} {previous_question}")
    if not context:
        profile_terms = {"parvesh", "he", "his", "him", "skills", "experience", "projects", "project", "education", "degree", "work", "resume", "job", "career", "different", "strength", "strengths", "unique"}
        words = set(re.findall(r"[a-z0-9+#]{2,}", message.lower()))
        answer = FALLBACK if words & profile_terms else scope_response()
        return ChatResponse(answer=answer, conversation_id=conversation_id)
    history = [{"role": item.role, "content": item.content} for item in body.history]
    return ChatResponse(answer=generate_answer(message, history, context), conversation_id=conversation_id)
