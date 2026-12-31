"""Small RAG API for the portfolio assistant. Resume text is extracted at request time."""

from __future__ import annotations

import os
import re
import smtplib
import time
from collections import defaultdict, deque
from email.message import EmailMessage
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
RATE_WINDOW_SECONDS = 60
RATE_LIMIT = 12

app = FastAPI(title="Parvesh Portfolio Assistant", docs_url=None, redoc_url=None)
origins = [item.strip() for item in os.getenv("CHAT_ALLOWED_ORIGINS", "").split(",") if item.strip()]
if origins:
    app.add_middleware(CORSMiddleware, allow_origins=origins, allow_methods=["POST", "GET"], allow_headers=["Content-Type"])

requests_by_ip: dict[str, deque[float]] = defaultdict(deque)


class HistoryItem(BaseModel):
    role: str
    content: str = Field(max_length=6000)


class ChatRequest(BaseModel):
    conversation_id: str | None = None
    message: str = Field(min_length=1, max_length=2000)
    conversation: list[HistoryItem] = Field(default_factory=list, max_length=100)
    conversation_chars: int = Field(default=0, ge=0, le=1_000_000)


class ChatResponse(BaseModel):
    answer: str
    conversation_id: str
    warning: str | None = None


class ContactRequest(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: str = Field(min_length=3, max_length=254)
    subject: str = Field(default="", max_length=160)
    message: str = Field(min_length=1, max_length=5000)
    honeypot: str = Field(default="", max_length=200)


def retrieve_resume(query: str) -> str:
    """Combine the editable candidate profile with the most relevant resume pages."""
    profile_path = BACKEND_DIR / "assistant_profile.md"
    profile = profile_path.read_text(encoding="utf-8").strip() if profile_path.is_file() else ""
    configured_path = Path(os.getenv("RESUME_PDF_PATH", str(DEFAULT_RESUME_PATH)))
    resume_path = configured_path if configured_path.is_absolute() else ROOT / configured_path
    if not resume_path.is_file():
        # Keep the resume available when backend/ is deployed as its own Vercel project.
        resume_path = BACKEND_DIR / "assets" / "Parvesh_Kumar_A_Resume.pdf"
    pages: list[str] = []
    if resume_path.is_file():
        try:
            pages = [page.extract_text() or "" for page in PdfReader(str(resume_path)).pages]
        except Exception:
            if not profile:
                raise HTTPException(status_code=503, detail="The assistant could not read the resume PDF.") from None
    elif not profile:
        raise HTTPException(status_code=503, detail="The assistant could not find candidate profile information.")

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
    resume_context = "\n\n".join(content for _, content in chunks[:3])
    return "\n\n".join(section for section in (profile, resume_context) if section)


def check_rate_limit(client_ip: str) -> None:
    now = time.monotonic()
    calls = requests_by_ip[client_ip]
    while calls and now - calls[0] > RATE_WINDOW_SECONDS:
        calls.popleft()
    if len(calls) >= RATE_LIMIT:
        raise HTTPException(status_code=429, detail="Please wait a moment before sending another message.")
    calls.append(now)


def retrieve_conversation(query: str, messages: list[HistoryItem]) -> list[dict[str, str]]:
    """Retrieve a few relevant earlier turns instead of sending the full chat to the model."""
    turns: list[dict[str, str]] = []
    pending: dict[str, str] | None = None
    for item in messages:
        if item.role == "user":
            if pending:
                turns.append(pending)
            pending = {"user": item.content, "assistant": ""}
        elif item.role == "assistant" and pending:
            pending["assistant"] = item.content
            turns.append(pending)
            pending = None
    if pending:
        turns.append(pending)
    if not turns:
        return []

    stop_words = {
        "about", "again", "and", "are", "can", "did", "do", "for", "from", "had", "has", "have", "how", "i", "it", "me", "my", "of", "on", "or", "please", "say", "said", "tell", "that", "the", "this", "to", "was", "what", "when", "where", "which", "who", "why", "with", "you", "your",
    }

    def terms(text: str) -> set[str]:
        return {word for word in re.findall(r"[a-z0-9+#]{2,}", text.lower()) if word not in stop_words}

    query_terms = terms(query)
    turn_terms = [terms(f"{turn['user']} {turn['assistant']}") for turn in turns]
    document_frequency = {word: sum(word in words for words in turn_terms) for word in query_terms}
    scored: list[tuple[float, int]] = []
    last_index = len(turns) - 1
    for index, words in enumerate(turn_terms):
        score = sum(1 + (len(turns) - document_frequency[word]) / max(len(turns), 1) for word in query_terms if word in words)
        score += 0.08 * (index + 1) / len(turns)
        if score:
            scored.append((score, index))

    references_previous = bool(re.search(r"\b(earlier|previous|before|above|that|those|same|it|they|them|what did i ask|what did you say|continue|follow up)\b", query.lower()))
    if not scored:
        selected = [last_index]
    else:
        selected = [index for _, index in sorted(scored, reverse=True)[:3]]
        if references_previous and last_index not in selected:
            selected.append(last_index)
    selected = sorted(set(selected))

    def relevant_excerpt(text: str, limit: int) -> str:
        if len(text) <= limit:
            return text
        sentences = re.split(r"(?<=[.!?])\s+|\n+", text)
        ranked = sorted(
            enumerate(sentences),
            key=lambda entry: (sum(word in terms(entry[1]) for word in query_terms), -entry[0]),
            reverse=True,
        )
        chosen: list[tuple[int, str]] = []
        size = 0
        for sentence_index, sentence in ranked:
            if not sentence.strip() or size + len(sentence) > limit:
                continue
            chosen.append((sentence_index, sentence))
            size += len(sentence)
        if not chosen:
            return text[:limit].rstrip() + "…"
        return " … ".join(sentence for _, sentence in sorted(chosen))

    retrieved: list[dict[str, str]] = []
    for index in selected:
        turn = turns[index]
        retrieved.append({"role": "user", "content": relevant_excerpt(turn["user"], 800)})
        if turn["assistant"]:
            retrieved.append({"role": "assistant", "content": relevant_excerpt(turn["assistant"], 1400)})
    return retrieved


def conversation_warning(messages: list[HistoryItem], current_message: str, conversation_chars: int = 0) -> str | None:
    """Estimate cumulative chat size and warn before long chats lose earlier details."""
    try:
        threshold = max(1000, int(os.getenv("ASSISTANT_CHAT_WARNING_TOKENS", "12000")))
    except ValueError:
        threshold = 12000
    total_chars = conversation_chars or sum(len(item.content) for item in messages) + len(current_message)
    estimated_tokens = total_chars // 4
    if estimated_tokens >= threshold:
        return "This chat is getting long. I may not retain every earlier detail; start a new chat soon to keep the context focused."
    return None


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/contact")
def contact(body: ContactRequest, request: Request) -> dict[str, str]:
    # Silently accept filled honeypots so simple bots don't learn the check.
    if body.honeypot.strip():
        return {"status": "sent"}

    name = " ".join(body.name.split())
    sender_email = body.email.strip()
    subject = " ".join(body.subject.split())
    message = body.message.strip()
    if not name or not message or not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", sender_email):
        raise HTTPException(status_code=422, detail="Please provide a valid name, email, and message.")

    client_ip = request.client.host if request.client else "unknown"
    check_rate_limit(client_ip)
    host = os.getenv("SMTP_HOST", "").strip()
    username = os.getenv("SMTP_USERNAME", "").strip()
    to_email = os.getenv("SMTP_TO_EMAIL", "parveshkumara001@gmail.com").strip()
    from_email = os.getenv("SMTP_FROM_EMAIL", username).strip()
    if not host or not to_email or not from_email:
        raise HTTPException(status_code=503, detail="The contact form email service is not configured yet.")

    mail = EmailMessage()
    mail["Subject"] = subject or f"Portfolio enquiry from {name}"
    mail["From"] = from_email
    mail["To"] = to_email
    mail["Reply-To"] = sender_email
    mail.set_content(f"Name: {name}\nEmail: {sender_email}\n\n{message}")

    password = "".join(os.getenv("SMTP_PASSWORD", "").split())
    use_ssl = os.getenv("SMTP_USE_SSL", "false").strip().lower() in {"1", "true", "yes"}
    use_starttls = os.getenv("SMTP_USE_STARTTLS", "true").strip().lower() in {"1", "true", "yes"}
    try:
        port = int(os.getenv("SMTP_PORT", "587"))
        smtp_class = smtplib.SMTP_SSL if use_ssl else smtplib.SMTP
        with smtp_class(host, port, timeout=20) as smtp:
            if use_starttls and not use_ssl:
                smtp.starttls()
            if username:
                smtp.login(username, password)
            smtp.send_message(mail)
    except (smtplib.SMTPException, OSError, ValueError):
        raise HTTPException(status_code=502, detail="The message could not be sent right now. Please try again later.") from None
    return {"status": "sent"}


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
    warning = conversation_warning(body.conversation, message, body.conversation_chars)
    meta_answer = assistant_meta_response(message)
    if meta_answer:
        return ChatResponse(answer=meta_answer, conversation_id=conversation_id, warning=warning)
    relevant_history = retrieve_conversation(message, body.conversation)
    previous_question = next((item["content"] for item in reversed(relevant_history) if item["role"] == "user"), "")
    retrieval_question = message
    if re.search(r"\b(what makes (me|you) different|how am i different|what sets (me|you) apart|what are my strengths?)\b", message.lower()):
        retrieval_question += " skills experience projects"
    context = retrieve_resume(f"{retrieval_question} {previous_question}")
    if not context:
        profile_terms = {"parvesh", "he", "his", "him", "skills", "experience", "projects", "project", "education", "degree", "work", "resume", "job", "career", "different", "strength", "strengths", "unique"}
        words = set(re.findall(r"[a-z0-9+#]{2,}", message.lower()))
        answer = FALLBACK if words & profile_terms else scope_response()
        return ChatResponse(answer=answer, conversation_id=conversation_id, warning=warning)
    return ChatResponse(
        answer=generate_answer(message, relevant_history, context),
        conversation_id=conversation_id,
        warning=warning,
    )
