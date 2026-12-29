import { useEffect, useRef, useState } from 'react';
import { Bot, LoaderCircle, MessageCircle, RotateCcw, Send, Sparkles, X } from 'lucide-react';

type Message = { role: 'user' | 'assistant'; content: string };
type ChatResponse = { answer: string; conversation_id: string };

const starters = [
  'Tell me about Parvesh.',
  'What are his technical skills?',
  'What projects has he worked on?',
  'Tell me about his professional experience.',
  'What is his educational background?',
];
const welcome = "Hi! I'm Parvesh's AI assistant. 👋\n\nCurious about his technical skills, professional experience, projects, or career journey? Feel free to ask me anything!";
const apiUrl = import.meta.env.VITE_CHAT_API_URL || '/api/chat';

function InlineFormatting({ text }: { text: string }) {
  return <>{text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={index} className="font-semibold">{part.slice(2, -2)}</strong>;
    if (part.startsWith('`') && part.endsWith('`')) return <code key={index} className="rounded bg-bg/70 px-1 py-0.5 font-mono text-[0.9em]">{part.slice(1, -1)}</code>;
    return <span key={index}>{part}</span>;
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
    setMessages(next);
    setInput('');
    setBusy(true);
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversation_id: conversationId, message, history: next.slice(-9, -1) }),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { detail?: string } | null;
        throw new Error(payload?.detail || 'The assistant is unavailable right now. Please try again in a moment.');
      }
      const data = (await response.json()) as ChatResponse;
      if (generation !== generationRef.current) return;
      setConversationId(data.conversation_id);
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
    setBusy(false);
    inputRef.current?.focus();
  }

  return (
    <div className={`fixed right-4 z-[70] sm:right-6 sm:bottom-6 ${open ? 'bottom-4' : 'bottom-20'}`}>
      {open && (
        <section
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
        <button onClick={() => setOpen(true)} aria-label="Open Parvesh" className="relative grid size-12 place-items-center rounded-full bg-accent text-white shadow-lg shadow-accent/30 transition hover:scale-105 hover:shadow-xl focus-visible:outline-offset-4 sm:size-14"><MessageCircle size={22} /><Sparkles className="absolute top-2 right-2" size={12} /></button>
      </div>}
    </div>
  );
}
