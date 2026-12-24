'use client';

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, UIMessage } from 'ai';
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeRaw from 'rehype-raw';
import rehypeKatex from 'rehype-katex';
import ToastStack, { ToastMessage } from './Toast';
import { sanitizeCitations } from '@/lib/chat/sanitizeCitations';
import { useCitation } from './CitationContext';
import { messageEntry } from '@/lib/motion';
import ConfirmModal from './ConfirmModal';
import EmptyState from './EmptyState';
import PanelSkeleton from './PanelSkeleton';
import ChatChart from './ChatChart';
import { parseChartPayload } from '@/lib/chat/chart-schema';
import CodeRunner from './CodeRunner';
import VoiceButton from './VoiceButton';
import SpeakButton from './SpeakButton';
import MultiLangRunner from './MultiLangRunner';

interface Props {
  sources: string;
  notebookId: string;
  sourceNames: string[];
  pendingMessage?: string | null;
  onPendingMessageConsumed?: () => void;
}

interface Citation {
  id: number;
  sourceName: string;
  content: string;
}

const CHAT_KEY_PREFIX = 'padh-ai-chat::';
const MAX_CANDIDATE_RETRIES = 8;

function loadFromLocal(notebookId: string): UIMessage[] {
  if (typeof window === 'undefined' || !notebookId) return [];
  try {
    const raw = localStorage.getItem(CHAT_KEY_PREFIX + notebookId);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
}

function saveToLocal(notebookId: string, messages: UIMessage[]) {
  if (!notebookId) return;
  try { localStorage.setItem(CHAT_KEY_PREFIX + notebookId, JSON.stringify(messages)); } catch {}
}

function decodeCitationsHeader(b64: string): Citation[] | null {
  try {
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) { bytes[i] = binary.charCodeAt(i); }
    const json = new TextDecoder('utf-8').decode(bytes);
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed : null;
  } catch { return null; }
}

function classifyError(err: unknown): { code: string | null; message: string } {
  const raw = String((err as any)?.message ?? err ?? '');
  const codeMatch = raw.match(/"error"\s*:\s*"([A-Z_]+)"/);
  const code = codeMatch ? codeMatch[1] : null;
  const msgMatch = raw.match(/"message"\s*:\s*"([^"]+)"/);
  const message = msgMatch ? msgMatch[1] : raw;
  return { code, message };
}

function CopyIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function CheckIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function RefreshIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </svg>
  );
}

function MessageAvatar({ role }: { role: 'user' | 'assistant' }) {
  if (role === 'assistant') {
    return (
      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-accent-400 to-accent-600 flex items-center justify-center shadow-sm flex-shrink-0">
        <span className="text-white text-[11px] font-bold font-display">P</span>
      </div>
    );
  }
  return (
    <div className="w-7 h-7 rounded-full bg-stone-800 flex items-center justify-center shadow-sm flex-shrink-0">
      <span className="text-white text-[11px] font-bold">Y</span>
    </div>
  );
}

function extractChartPayload(children: any): string | null {
  if (children == null) return null;
  const child = Array.isArray(children) ? children[0] : children;
  if (child == null) return null;
  const className: string = child?.props?.className ?? '';
  if (typeof className === 'string' && className.includes('language-chart')) {
    const raw = child?.props?.children;
    if (typeof raw === 'string') return raw;
    if (Array.isArray(raw)) return raw.map(String).join('');
    return String(raw ?? '');
  }
  return null;
}

function ThoughtBlock({ text, isStreaming }: { text: string; isStreaming: boolean }) {
  const [isOpen, setIsOpen] = useState(isStreaming);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [text, isOpen]);

  useEffect(() => {
    if (!isStreaming) setIsOpen(false);
  }, [isStreaming]);

  if (!text && !isStreaming) return null;

  return (
    <div className="mb-3 max-w-[90%]">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 text-xs font-medium transition-colors border border-stone-200 shadow-sm"
      >
        <span>🧠 Thoughts</span>
        {isStreaming && (
          <span className="w-3 h-3 border-2 border-stone-400 border-t-transparent rounded-full animate-spin" />
        )}
        <svg
          width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div
              ref={scrollRef}
              className="mt-2 p-3 bg-stone-50 border-l-2 border-stone-300 rounded-r-lg text-xs text-stone-500 font-mono leading-relaxed whitespace-pre-wrap max-h-48 overflow-y-auto"
            >
              {text || 'Thinking...'}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ChatPanel({
  sources,
  notebookId,
  sourceNames,
  pendingMessage,
  onPendingMessageConsumed,
}: Props) {
  const { showCitation } = useCitation();
  const [input, setInput] = useState('');
  const [useWebSearch, setUseWebSearch] = useState(false);
  const [statusMessage, setStatusMessage] = useState('Thinking...');
  const [initialMessages] = useState<UIMessage[]>(() => loadFromLocal(notebookId));
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [dailyLimitHit, setDailyLimitHit] = useState(false);
  const [pendingCandidateIndex, setPendingCandidateIndex] = useState(0);
  const [lastUserText, setLastUserText] = useState('');
  const [retryingMessageId, setRetryingMessageId] = useState<string | null>(null);
  const [citations, setCitations] = useState<Citation[]>([]);
  const [confirmClear, setConfirmClear] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const [isEditingInput, setIsEditingInput] = useState(false);

  useEffect(() => {
    if (!pendingMessage) return;
    setInput(pendingMessage);
    setTimeout(() => {
      inputRef.current?.focus();
      const len = pendingMessage.length;
      inputRef.current?.setSelectionRange(len, len);
    }, 50);
    onPendingMessageConsumed?.();
  }, [pendingMessage]);

  const pushToast = (type: ToastMessage['type'], message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const { messages, sendMessage, status, setMessages } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
      body: { sources, notebookId, sourceNames, useWebSearch, candidateIndex: pendingCandidateIndex },
      fetch: async (url, options) => {
        const res = await fetch(url as string, options as RequestInit);
        const citationsHeader = res.headers.get('X-Citations');
        if (citationsHeader) {
          const parsed = decodeCitationsHeader(citationsHeader);
          if (parsed && parsed.length > 0) setCitations(parsed);
        }
        return res;
      },
    }),
    messages: initialMessages,
    onError: (err) => {
      console.error('[chat] error:', err);
      const { code, message } = classifyError(err);
      if (code === 'DAILY_LIMIT_REACHED' || code === 'ORG_LIMIT_REACHED') {
        setDailyLimitHit(true); pushToast('error', message || 'Daily token limit reached.'); return;
      }
      if (code === 'ALL_MODELS_EXHAUSTED') {
        pushToast('error', message || 'All models are busy. Try again soon.'); return;
      }
      if (pendingCandidateIndex < MAX_CANDIDATE_RETRIES) {
        const nextIndex = pendingCandidateIndex + 1;
        setMessages((prev) => {
          const trimmed = [...prev];
          for (let i = trimmed.length - 1; i >= 0; i--) {
            if (trimmed[i].role === 'user') {
              setRetryingMessageId(trimmed[i].id);
              trimmed.splice(i, 1);
              break;
            }
          }
          return trimmed;
        });
        setPendingCandidateIndex(nextIndex);
        setStatusMessage('Switching to fallback model...');
        setTimeout(() => { if (lastUserText) sendMessage({ text: lastUserText }); }, 100);
        return;
      }
      pushToast('error', 'All models are busy. Try again in a few minutes.');
      setDailyLimitHit(false);
    },
  });

  const scrollRef = useRef<HTMLDivElement>(null);
  const lastSavedCount = useRef(initialMessages.length);

  useEffect(() => {
    if (!notebookId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/chat/history?notebookId=${notebookId}`);
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled) return;
        if (Array.isArray(data.messages) && data.messages.length > 0) {
          const restored: UIMessage[] = data.messages.map((m: any) => ({
            id: m.id, role: m.role, parts: [{ type: 'text', text: m.content }],
          }));
          setMessages(restored);
          lastSavedCount.current = restored.length;
        }
      } catch {}
    })();
    return () => { cancelled = true; };
  }, [notebookId, setMessages]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (messages.length === 0 && initialMessages.length === 0) return;
    saveToLocal(notebookId, messages);
    const isStreaming = status === 'streaming' || status === 'submitted';
    if (isStreaming) return;
    const newMessages = messages.slice(lastSavedCount.current);
    if (newMessages.length === 0) return;
    (async () => {
      for (const m of newMessages) {
        const text = m.parts?.filter((p): p is { type: 'text'; text: string } => p.type === 'text').map((p) => p.text).join('') ?? '';
        if (!text) continue;
        try {
          await fetch('/api/chat/history', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ notebookId, role: m.role, content: text }),
          });
        } catch {}
      }
      lastSavedCount.current = messages.length;
    })();
  }, [messages, notebookId, initialMessages.length, status]);

  useEffect(() => {
    if (status === 'ready' && messages.length > 0) {
      const last = messages[messages.length - 1];
      const hasText = last.parts?.some((p: any) => (p.type === 'text' || p.type === 'reasoning') && p.text?.trim());
      if (hasText) { setPendingCandidateIndex(0); setRetryingMessageId(null); }
    }
  }, [status, messages]);

  const isLoading = status === 'streaming' || status === 'submitted';

  useEffect(() => {
    if (!isLoading) { setStatusMessage('Thinking...'); return; }
    const stages = useWebSearch ? ['Searching the web...', 'Reading results...', 'Still working...'] : ['Thinking...', 'Reading your sources...', 'Composing...'];
    let i = 0; setStatusMessage(stages[0]);
    const interval = setInterval(() => { i = (i + 1) % stages.length; setStatusMessage(stages[i]); }, useWebSearch ? 3000 : 700);
    return () => clearInterval(interval);
  }, [isLoading, useWebSearch]);

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const pasted = e.clipboardData.getData('text');
    if (pasted.length > 1000) { setTimeout(() => setIsEditingInput(false), 10); }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || dailyLimitHit) return;
    if (pendingCandidateIndex !== 0) setPendingCandidateIndex(0);
    setRetryingMessageId(null); setLastUserText(input); setCitations([]);
    sendMessage({ text: input }); setInput(''); setIsEditingInput(false);
  };

  const onConfirmClear = async () => {
    setConfirmClear(false); setMessages([]); lastSavedCount.current = 0; setRetryingMessageId(null); setCitations([]); setDailyLimitHit(false);
    try {
      localStorage.removeItem(CHAT_KEY_PREFIX + notebookId);
      await fetch(`/api/chat/history?notebookId=${notebookId}`, { method: 'DELETE' });
      pushToast('success', 'Conversation cleared');
    } catch {}
  };

  const renderMessageText = (m: UIMessage) => {
    if (!m.parts) return '';
    let text = m.parts.filter((p): p is { type: 'text'; text: string } => p.type === 'text').map((p) => p.text).join('');
    text = sanitizeCitations(text);
    text = text.replace(/\u202F/g, ' ');
    text = text.replace(/\\\(\s*([\s\S]*?)\s*\\\)/g, '$$$1$$');
    text = text.replace(/\\\[\s*([\s\S]*?)\s*\\\]/g, '$$$$$1$$$$');
    text = text.replace(/^\[\s*([^\]\n]+(?:\\[a-zA-Z]+|\^|_)[^\]\n]*)\s*\]$/gm, '$$$$$1$$$$');
    return text;
  };

  const injectCitationMarkers = (text: string): string => {
    if (citations.length === 0) return text;
    const validIds = new Set(citations.map((c) => c.id));
    return text.replace(/\[(\d+)\]/g, (match, numStr) => {
      const id = parseInt(numStr, 10);
      if (validIds.has(id)) { return `<cite-ref data-id="${id}">${id}</cite-ref>`; }
      return match;
    });
  };

  const dedupedMessages = messages.filter((m, idx) => {
    if (m.role !== 'user') return true;
    const next = messages[idx + 1];
    if (!next || next.role !== 'user') return true;
    const a = renderMessageText(m).trim();
    const b = renderMessageText(next).trim();
    return a !== b;
  });

  const lastMessage = dedupedMessages[dedupedMessages.length - 1];
  const showSkeleton = isLoading && lastMessage?.role === 'user';
  const citationMap = new Map(citations.map((c) => [c.id, c]));

  const handleCopyMessage = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {}
  };

  const handleRetryLast = () => {
    if (!lastUserText || isLoading) return;
    if (pendingCandidateIndex !== 0) setPendingCandidateIndex(0);
    setRetryingMessageId(null); setCitations([]);
    sendMessage({ text: lastUserText });
  };

  const suggestions = [
    { label: 'Summarize my sources', hint: 'A concise overview of the key points', emoji: '📝' },
    { label: 'Explain a concept', hint: 'Ask "What is X?" with citations', emoji: '💡' },
    { label: 'Compare two ideas', hint: 'See how concepts relate in your sources', emoji: '⚖️' },
    { label: 'Quiz me on this', hint: 'Ask for practice questions', emoji: '🎯' },
  ];

  const applySuggestion = (prompt: string) => {
    setInput(prompt);
    inputRef.current?.focus();
  };

  return (
    <>
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
      <div className="h-full w-full min-w-0 flex flex-col">
        <div
          ref={scrollRef}
          className="flex-1 min-h-0 w-full overflow-y-auto px-3 py-3 sm:px-4 sm:py-5 md:p-6 space-y-4"
        >
          {dedupedMessages.length === 0 && isLoading && (
            <PanelSkeleton variant="chat" rows={3} status={statusMessage} />
          )}

          {dedupedMessages.length === 0 && !isLoading && (
            <EmptyState
              emoji="📖"
              title="Ask anything about your sources"
              description="Every answer cites the exact passage it came from — so you can verify it yourself."
              suggestions={
                sourceNames.length > 0
                  ? suggestions.map((s) => ({
                      label: `${s.emoji}  ${s.label}`, hint: s.hint, onClick: () => applySuggestion(s.label),
                    }))
                  : [{ label: '📚 Add a source first', hint: 'Upload a PDF or paste text in the Sources panel', onClick: () => {} }]
              }
            />
          )}

          {dedupedMessages.map((m, idx) => {
            const text = renderMessageText(m);
            const isUser = m.role === 'user';
            const isLastMessage = idx === dedupedMessages.length - 1;
            const isEmptyAssistant = m.role === 'assistant' && !text.trim() && isLastMessage && !isLoading;
            const isCopied = copiedId === m.id;
            const withCitations = m.role === 'assistant' ? injectCitationMarkers(text) : text;

            const reasoningText = m.parts
              ?.filter((p: any) => p.type === 'reasoning')
              .map((p: any) => p.text)
              .join('') || '';

            return (
              <motion.div
                key={m.id}
                variants={messageEntry}
                initial="hidden"
                animate="visible"
                className={`flex gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <MessageAvatar role={m.role as 'user' | 'assistant'} />

                <div className={`flex-1 min-w-0 ${isUser ? 'flex flex-col items-end' : ''}`}>
                  {isUser ? (
                    <div className="max-w-[85%] px-4 py-2.5 rounded-2xl rounded-tr-sm bg-stone-900 text-white text-sm leading-relaxed whitespace-pre-wrap shadow-sm">
                      {text}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {(reasoningText || (isLoading && isLastMessage)) && (
                         <ThoughtBlock text={reasoningText} isStreaming={isLoading && isLastMessage && !text} />
                      )}

                      {isEmptyAssistant ? (
                        <div className="px-3 py-2 rounded-xl bg-white border border-stone-200 text-sm text-stone-400 italic">
                          No response received. Try asking again.
                        </div>
                      ) : text.trim() ? (
                        <div className="prose prose-stone prose-sm max-w-none text-stone-700 leading-relaxed">
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm, remarkMath]}
                            rehypePlugins={[rehypeRaw, rehypeKatex]}
                            components={{
                              // @ts-ignore custom tag
                              'cite-ref': (props: any) => {
                                const id = parseInt(String(props['data-id']), 10);
                                const citation = citationMap.get(id);
                                if (!citation) return <span>[{id}]</span>;
                                return (
                                  <CitationPill id={id} sourceName={citation.sourceName} content={citation.content} onOpen={() => showCitation({ id, sourceName: citation.sourceName, content: citation.content })} />
                                );
                              },

                              pre({ children }: any) {
                                // 1. Chart blocks
                                const chartRaw = extractChartPayload(children);
                                if (chartRaw !== null) {
                                  const payload = parseChartPayload(chartRaw);
                                  if (payload) return <ChatChart payload={payload} />;
                                  return (
                                    <pre className="not-prose my-3 p-3 rounded-lg bg-stone-100 border border-red-200 text-xs overflow-x-auto">
                                      <code className="text-stone-700">{chartRaw}</code>
                                      <div className="mt-2 text-[10px] text-red-600 font-medium">⚠ Chart data could not be rendered</div>
                                    </pre>
                                  );
                                }

                                // 2. Runnable JavaScript — handle both array and string children
                                const child = Array.isArray(children) ? children[0] : children;
                                const className = child?.props?.className || '';
                                const rawChildren = child?.props?.children;

                                let codeString = '';
                                if (typeof rawChildren === 'string') {
                                  codeString = rawChildren;
                                } else if (Array.isArray(rawChildren)) {
                                  codeString = rawChildren.map(String).join('');
                                } else if (rawChildren != null) {
                                  codeString = String(rawChildren);
                                }

                                // Extract language from className (e.g. "language-python")
const langMatch = /language-(\w+)/.exec(className || '');
const lang = langMatch?.[1]?.toLowerCase() || '';

// JavaScript/TypeScript → WebContainer (fast, no network)
const isJsRunnable = lang === 'javascript' || lang === 'js' || lang === 'node' || lang === 'typescript' || lang === 'ts';
if (isJsRunnable && codeString.trim()) {
  return <CodeRunner initialCode={codeString.trim()} />;
}

// Everything else → OnlineCompiler.io
const isMultiLang = lang && !['chart', 'json', 'text', 'plaintext', 'markdown', 'md'].includes(lang);
if (isMultiLang && codeString.trim()) {
  return <MultiLangRunner code={codeString.trim()} language={lang} />;
}
                                // 3. Default code block
                                return (
                                  <pre className="not-prose my-3 p-3 rounded-lg bg-stone-900 text-stone-100 text-xs overflow-x-auto">
                                    {children}
                                  </pre>
                                );
                              },
                              code({ className, children }: any) { return <code className={className}>{children}</code>; },
                            }}
                          >
                            {withCitations}
                          </ReactMarkdown>
                        </div>
                      ) : (
                        !reasoningText && <p className="text-sm text-stone-400 italic">Composing...</p>
                      )}

                      {!isEmptyAssistant && text.trim() && !isLoading && (
                        <div className="flex items-center gap-1 opacity-0 hover:opacity-100 transition-opacity">
                          <button onClick={() => handleCopyMessage(m.id, text)} className="inline-flex items-center gap-1 text-[10px] font-medium text-stone-400 hover:text-accent-600 transition-colors px-1.5 py-0.5 rounded hover:bg-stone-50">
                            {isCopied ? <CheckIcon /> : <CopyIcon />}
                            <span>{isCopied ? 'Copied' : 'Copy'}</span>
                          </button>
                          <SpeakButton text={text} />
                          {isLastMessage && (
                            <button onClick={handleRetryLast} className="inline-flex items-center gap-1 text-[10px] font-medium text-stone-400 hover:text-accent-600 transition-colors px-1.5 py-0.5 rounded hover:bg-stone-50">
                              <RefreshIcon />
                              <span>Retry</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}                              

          {showSkeleton && (
            <div className="flex gap-2.5">
              <MessageAvatar role="assistant" />
              <div className="flex-1 min-w-0 max-w-lg">
                <div className="bg-white border border-stone-200 rounded-xl p-3 sm:p-4">
                  <div className="space-y-2">
                    <div className="h-3 bg-stone-100 rounded w-full animate-pulse" />
                    <div className="h-3 bg-stone-100 rounded w-5/6 animate-pulse" />
                    <div className="h-3 bg-stone-100 rounded w-4/6 animate-pulse" />
                  </div>
                  <p className="text-stone-400 italic text-xs mt-2">{statusMessage}</p>
                </div>
              </div>
            </div>
          )}

          {dailyLimitHit && (
            <div className="p-2.5 sm:p-4 rounded-xl bg-red-50 border border-red-200 max-w-full sm:max-w-4xl">
              <p className="text-xs font-semibold text-red-600 mb-1">Daily limit reached</p>
              <p className="text-sm text-red-700">Resets in 24 hours.</p>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="border-t border-stone-200 px-2 py-1.5 sm:px-4 sm:py-3 bg-white flex-shrink-0 w-full">
          {useWebSearch && (
            <div className="max-w-4xl mx-auto mb-1 px-2 py-0.5 bg-accent-50 border border-accent-200 rounded text-[10px] text-accent-800">⚠️ Web Search on</div>
          )}

          {input.length > 1000 && !isEditingInput && (
            <div className="max-w-4xl mx-auto mb-2 border border-stone-200 rounded-xl bg-stone-50 overflow-hidden shadow-sm">
              <div className="flex items-center justify-between px-3 py-1.5 border-b border-stone-200 bg-white">
                <span className="text-xs font-semibold text-stone-600">📄 Attached Document</span>
                <button type="button" onClick={() => setIsEditingInput(true)} className="text-[11px] text-accent-600 hover:text-accent-700 font-medium">Edit</button>
              </div>
              <div className="p-3 max-h-32 overflow-y-auto text-[13px] text-stone-600 leading-relaxed whitespace-pre-wrap font-serif opacity-70">
                {input.slice(0, 1000)}...
              </div>
            </div>
          )}

          <div className="flex items-end gap-1.5 max-w-4xl mx-auto">
            <button type="button" onClick={() => setUseWebSearch((v) => !v)} disabled={isLoading} className={`flex-shrink-0 w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg border text-base transition ${useWebSearch ? 'bg-accent-50 border-accent-300' : 'bg-white border-stone-300 hover:border-accent-300'} disabled:opacity-50 mb-0.5`} title={useWebSearch ? 'Web Search: On' : 'Web Search: Off'}>🌐</button>
            <VoiceButton
              onTranscript={(text) => {
                setInput((prev) => (prev ? `${prev} ${text}` : text));
                inputRef.current?.focus();
              }}
              disabled={isLoading || dailyLimitHit}
            />

            {input.length > 1000 && !isEditingInput ? (
              <div className="flex-1 min-w-0 px-3 py-2.5 border border-stone-200 rounded-lg bg-stone-50 text-sm text-stone-400 italic mb-0.5">Press "Ask" to send the attached document...</div>
            ) : (
              <textarea
                ref={inputRef}
                className="flex-1 min-w-0 px-2.5 py-2 sm:px-3 sm:py-2.5 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-accent-400 focus:border-accent-400 disabled:bg-stone-100 resize-none h-10 sm:h-11 overflow-hidden"
                style={{ fontSize: '16px' }}
                value={input}
                placeholder={dailyLimitHit ? 'Limit reached' : 'Ask...'}
                onChange={(e) => setInput(e.target.value)}
                onPaste={handlePaste}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(e); } }}
                disabled={isLoading || dailyLimitHit}
                rows={1}
              />
            )}

            <motion.button whileTap={{ scale: 0.95 }} type="submit" disabled={isLoading || !input.trim() || dailyLimitHit} className="flex-shrink-0 px-3 py-2 sm:px-5 sm:py-2.5 bg-accent-500 text-white rounded-lg hover:bg-accent-600 disabled:bg-stone-100 disabled:text-stone-400 disabled:cursor-not-allowed transition font-medium text-sm mb-0.5">Ask</motion.button>

            {messages.length > 0 && (
              <button type="button" onClick={() => setConfirmClear(true)} disabled={isLoading} className="flex-shrink-0 w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg text-stone-400 hover:text-red-600 hover:bg-stone-100 disabled:opacity-40 transition text-base mb-0.5" title="Clear chat">🗑️</button>
            )}
          </div>
        </form>
      </div>

      <ConfirmModal open={confirmClear} title="Clear this conversation?" description="This will permanently delete all messages in this notebook's chat. This cannot be undone." confirmLabel="Clear" variant="danger" onConfirm={onConfirmClear} onCancel={() => setConfirmClear(false)} />
    </>
  );
}

function CitationPill({
  id,
  sourceName,
  content,
  onOpen,
}: {
  id: number;
  sourceName: string;
  content: string;
  onOpen: () => void;
}) {
  const [showPopover, setShowPopover] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setShowPopover(true);
  };
  const handleLeave = () => {
    timeoutRef.current = setTimeout(() => setShowPopover(false), 150);
  };

  const handleClick = () => {
    setShowPopover(false);
    onOpen();
  };

  const preview = content.length > 300 ? content.slice(0, 300) + '…' : content;

  return (
    <span
      className="relative inline-block"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      <sup
        className="inline-flex items-center justify-center min-w-[1.25em] h-[1.25em] px-[0.35em] mx-[0.15em] rounded-full text-[0.7em] font-semibold bg-accent-100 text-accent-700 hover:bg-accent-200 cursor-pointer select-none"
        tabIndex={0}
        onClick={handleClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClick();
          }
        }}
        onFocus={handleEnter}
        onBlur={handleLeave}
        style={{ lineHeight: 1 }}
        role="button"
        aria-label={`View source ${id}`}
      >
        {id}
      </sup>
      {showPopover && (
        <span className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 sm:w-72 p-2.5 sm:p-3 rounded-lg bg-stone-900 text-white text-xs shadow-xl pointer-events-none">
          <span className="block font-semibold mb-1 text-stone-200">
            Source {id} · {sourceName}
          </span>
          <span className="block text-stone-300 leading-relaxed">{preview}</span>
          <span className="block mt-2 text-[0.65rem] text-stone-400 italic">
            Tap to see full passage
          </span>
        </span>
      )}
    </span>
  );
}