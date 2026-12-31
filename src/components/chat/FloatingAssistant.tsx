import { useEffect, useRef, useState } from 'react';
import { Bot, LoaderCircle, MessageCircle, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import { profile } from '../../data/portfolio';

type Message = { role: 'user' | 'assistant'; content: string };
type ChatResponse = { answer: string; conversation_id: string; warning?: string };

const starters = [
  'Tell me about Parvesh.',
  'What are your technical skills?',
  'What projects have you worked on?',
  'Tell me about your professional experience.',
  'What is your educational background?',
];
const welcome = "Hi! I'm Parvesh. 👋\n\nAsk me about my technical skills, professional experience, projects, or career journey. Feel free to ask me anything!";
const apiUrl = import.meta.env.VITE_CHAT_API_URL || '/api/chat';
const linkedInResumeUrl = 'http://www.linkedin.com/in/parvesh-kumar-04bbb5232';
function allowedLink(href: string): { href: string; download?: boolean } | null {
  if (href === profile.resumeUrl) return { href: profile.resumeUrl, download: true };
  if (href.toLowerCase() === `mailto:${profile.email}`.toLowerCase()) return { href: `mailto:${profile.email}` };

  try {
    const target = new URL(href);
    if (target.protocol !== 'https:' && target.protocol !== 'http:') return null;
    const normalize = (value: string) => {
      const url = new URL(value);
      return `${url.hostname.replace(/^www\./, '').toLowerCase()}${url.pathname.replace(/\/$/, '')}`;
    };
    const knownSocials = [...profile.socials.map((social) => social.href), linkedInResumeUrl];
    const known = knownSocials.find((socialUrl) => normalize(socialUrl) === normalize(href));
    return known ? { href: known.startsWith('http://') ? known.replace('http://', 'https://') : known } : null;
  } catch {
    return null;
  }
}

function ChatLink({ href, children }: { href: string; children: string }) {
  const link = allowedLink(href);
  if (!link) return <>{children}</>;
  return <a href={link.href} download={link.download ? profile.resumeFileName : undefined} target={link.download ? undefined : '_blank'} rel={link.download ? undefined : 'noreferrer'} className="text-accent underline decoration-accent/50 underline-offset-2 hover:decoration-accent">{children}</a>;
}

function InlineFormatting({ text }: { text: string }) {
  return <>{text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={index} className="font-semibold">{part.slice(2, -2)}</strong>;
    if (part.startsWith('`') && part.endsWith('`')) return <code key={index} className="rounded bg-bg/70 px-1 py-0.5 font-mono text-[0.9em]">{part.slice(1, -1)}</code>;
    const markdownLink = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (markdownLink) return <ChatLink key={index} href={markdownLink[2]}>{markdownLink[1]}</ChatLink>;
    const pieces = part.split(/((?:https?:\/\/|mailto:)[^\s<>"']+|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})/gi);
    return <span key={index}>{pieces.map((piece, pieceIndex) => {
      const trailing = piece.match(/[.,;!?]+$/)?.[0] ?? '';
      const candidate = trailing ? piece.slice(0, -trailing.length) : piece;
      const href = candidate.includes('@') && !candidate.startsWith('mailto:') ? `mailto:${candidate}` : candidate;
      return allowedLink(href) ? <span key={pieceIndex}><ChatLink href={href}>{candidate}</ChatLink>{trailing}</span> : piece;
    })}</span>;
  })}</>;
}

function AssistantContent({ content }: { content: string }) {
  return <div>{content.split('\n').map((line, index) => {
    const heading = line.match(/^#{1,6}\s+(.+)$/);
    const bullet = line.match(/^\s*[-*]\s+(.+)$/);
    const numbered = line.match(/^\s*\d+\.\s+(.+)$/);
    if (heading) return <h3 key={index} className="mb-2 mt-2 text-[1.02em] font-semibold first:mt-0"><InlineFormatting text={heading[1]} /></h3>;
    if (bullet || numbered) return <p key={index} className="mb-1.5 flex gap-2 last:mb-0"><span aria-hidden="true">{bullet ? '•' : '›'}</span><span><InlineFormatting text={(bullet || numbered)![1]} /></span></p>;
    if (!line.trim()) return <div key={index} className="h-2" />;
    return <p key={index} className="mb-1.5 last:mb-0"><InlineFormatting text={line} /></p>;
  })}</div>;
}

export function FloatingAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [contextWarning, setContextWarning] = useState('');
  const [conversationId, setConversationId] = useState<string>(() => crypto.randomUUID());
  const [messages, setMessages] = useState<Message[]>([{ role: 'assistant', content: welcome }]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const generationRef = useRef(0);

  useEffect(() => {
    if (open) scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy, open]);

  async function sendMessage(text = input) {
    const message = text.trim();
    if (!message || busy) return;
    const next = [...messages, { role: 'user' as const, content: message }];
    const generation = generationRef.current;
    setContextWarning('');
    setMessages(next);
    setInput('');
    setBusy(true);
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversation_id: conversationId,
          message,
          conversation: next.slice(0, -1).slice(-100),
          conversation_chars: next.reduce((total, item) => total + item.content.length, 0),
        }),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { detail?: string } | null;
        const detail = typeof payload?.detail === 'string' ? payload.detail : undefined;
        throw new Error(response.status === 422 ? 'This message or chat history is too long. Please start a fresh chat or ask a shorter question.' : detail || 'The assistant is unavailable right now. Please try again in a moment.');
      }
      const data = (await response.json()) as ChatResponse;
      if (generation !== generationRef.current) return;
      setConversationId(data.conversation_id);
      setContextWarning(data.warning || '');
      setMessages((current) => [...current, { role: 'assistant', content: data.answer }]);
    } catch (error) {
      if (generation !== generationRef.current) return;
      setMessages((current) => [
        ...current,
        { role: 'assistant', content: error instanceof TypeError ? 'The assistant is unavailable right now. Please try again in a moment.' : error instanceof Error ? error.message : 'Something went wrong. Please try again.' },
      ]);
    } finally {
      if (generation === generationRef.current) {
        setBusy(false);
        inputRef.current?.focus();
      }
    }
  }

  function startFreshChat() {
    generationRef.current += 1;
    setConversationId(crypto.randomUUID());
    setMessages([{ role: 'assistant', content: welcome }]);
    setInput('');
    setContextWarning('');
    setBusy(false);
    inputRef.current?.focus();
  }

  return (
    <div className={`fixed right-4 z-[70] sm:right-6 ${open ? 'bottom-4 sm:bottom-6' : 'bottom-5 sm:bottom-6'}`}>
      {open && (
        <section
          id="portfolio-chat"
          aria-label="Parvesh"
          className="mb-3 flex h-[min(39rem,calc(100dvh-7rem))] w-[min(25rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl shadow-black/25 transition-all duration-200"
        >
          <header className="flex shrink-0 items-center gap-3 border-b border-border bg-surface-2/70 px-4 py-3">
            <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent"><Bot size={21} /></div>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold text-fg">Parvesh</h2>
              <p className="flex items-center gap-1.5 text-xs text-muted"><span className="size-1.5 rounded-full bg-emerald-500" />Your guide to my professional journey</p>
            </div>
            <button onClick={startFreshChat} className="rounded-lg p-2 text-muted hover:bg-bg hover:text-fg" aria-label="Start a fresh chat" title="Start a fresh chat"><RotateCcw size={17} /></button>
            <button onClick={() => setOpen(false)} className="rounded-lg p-2 text-muted hover:bg-bg hover:text-fg" aria-label="Close chat"><X size={17} /></button>
          </header>
            <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-4" aria-live="polite">
              {messages.map((item, index) => <div key={`${index}-${item.role}`} className={`mb-3 flex ${item.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${item.role === 'user' ? 'rounded-br-md bg-accent text-white' : 'rounded-bl-md bg-surface-2 text-fg'}`}>{item.role === 'assistant' ? <AssistantContent content={item.content} /> : item.content}</div>
              </div>)}
              {contextWarning && <p className="mb-3 rounded-xl border border-accent/30 bg-accent-soft px-3 py-2 text-xs text-muted" role="status">{contextWarning}</p>}
              {messages.length === 1 && <div className="mt-2 flex flex-wrap gap-2">{starters.map((question) => <button key={question} disabled={busy} onClick={() => void sendMessage(question)} className="rounded-xl border border-border px-3 py-2 text-left text-xs text-muted transition hover:border-accent/50 hover:text-fg disabled:opacity-50">{question}</button>)}</div>}
              {busy && <div className="flex items-center gap-2 text-xs text-muted"><span className="rounded-xl bg-surface-2 px-3 py-2.5"><LoaderCircle className="inline animate-spin" size={14} /> <span className="ml-1">Thinking…</span></span></div>}
            </div>
            <form className="shrink-0 border-t border-border p-3" onSubmit={(event) => { event.preventDefault(); void sendMessage(); }}>
              <div className="flex items-end gap-2 rounded-xl border border-border bg-bg p-2 focus-within:border-accent/60">
                <textarea ref={inputRef} value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void sendMessage(); } }} rows={1} maxLength={2000} placeholder="Ask about me…" aria-label="Message Parvesh's assistant" className="max-h-28 min-h-9 flex-1 resize-y bg-transparent px-1 py-2 text-sm text-fg outline-none placeholder:text-muted" />
                <button type="submit" disabled={!input.trim() || busy} className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40" aria-label="Send message"><Send size={16} /></button>
              </div>
              <p className="mt-1.5 text-center text-[10px] text-muted">Enter to send · Shift + Enter for a new line</p>
            </form>
        </section>
      )}
      {!open && <div className="group relative mr-4 flex justify-end sm:mr-0">
        <span className="pointer-events-none absolute right-full top-1/2 mr-3 -translate-y-1/2 whitespace-nowrap rounded-lg border border-border bg-surface px-3 py-2 text-xs text-fg opacity-0 shadow-lg transition group-hover:opacity-100 group-focus-within:opacity-100">Ask me anything about Parvesh</span>
        <button onClick={() => setOpen(true)} aria-label="Open Parvesh's assistant" aria-expanded={open} aria-controls="portfolio-chat" className="relative grid size-16 place-items-center rounded-full bg-accent text-white shadow-lg shadow-accent/30 transition hover:scale-105 hover:shadow-xl focus-visible:outline-offset-4 sm:size-[3rem]">
          <MessageCircle size={24} strokeWidth={1.9} aria-hidden="true" />
          <Sparkles className="absolute top-1.5 right-1.5" size={12} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>}
    </div>
  );
}
