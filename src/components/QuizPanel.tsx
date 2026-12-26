'use client';

import { useEffect, useState, useMemo, useRef } from 'react';
import { downloadBlob, safeFilename } from '@/lib/export/download';
import { quizToMarkdown } from '@/lib/export/markdown';
import { quizToPdf } from '@/lib/export/pdf';
import ConfirmModal from './ConfirmModal';
import EmptyState from './EmptyState';
import PanelSkeleton from './PanelSkeleton';
import SourceSelector, { type SourceItem } from './SourceSelector';
import { celebrateBig } from '@/lib/confetti';

interface Question {
  id?: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  topic?: string | null;
}

interface QuizMeta {
  id: string;
  notebook_id: string;
  user_id: string;
  title: string;
  difficulty: string;
  question_count: number;
  created_at: string;
}

interface Props {
  sources: string;
  notebookId: string;
  hasSources: boolean;
  sourceNames?: string[];
  focusTopics?: string[] | null;
  onFocusTopicsConsumed?: () => void;
}

type View = 'list' | 'setup' | 'taking';
type CountOption = 'less' | 'standard' | 'more' | 'alot';
type DifficultyOption = 'easy' | 'standard' | 'hard' | 'expert';

const COUNT_TO_NUMBER: Record<CountOption, number> = {
  less: 3,
  standard: 5,
  more: 8,
  alot: 12,
};

interface TopicStat {
  topic: string;
  correct: number;
  total: number;
  pct: number;
}

function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHrs = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHrs < 24) return `${diffHrs}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export default function QuizPanel({
  sources,
  notebookId,
  hasSources,
  sourceNames = [],
  focusTopics,
  onFocusTopicsConsumed,
}: Props) {
  const [view, setView] = useState<View>('list');
  const [quizzes, setQuizzes] = useState<QuizMeta[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [activeQuizTitle, setActiveQuizTitle] = useState('PadhAI Quiz');

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [currentQuizId, setCurrentQuizId] = useState<string>('');
  const [attemptSaved, setAttemptSaved] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [complete, setComplete] = useState(false);
  const [error, setError] = useState('');

  const [count, setCount] = useState<CountOption>('standard');
  const [difficulty, setDifficulty] = useState<DifficultyOption>('standard');
  const [includedSources, setIncludedSources] = useState<string[]>([]);

  const [deleteTarget, setDeleteTarget] = useState<QuizMeta | null>(null);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);

  const [retaking, setRetaking] = useState(false);

  const focusTopicsHandledRef = useRef(false);

  const sourceItems: SourceItem[] = useMemo(
    () => sourceNames.map((name) => ({ name })),
    [sourceNames]
  );

  useEffect(() => {
    if (!notebookId) return;
    let cancelled = false;
    setLoadingList(true);
    (async () => {
      try {
        const res = await fetch(`/api/quiz?notebookId=${notebookId}`);
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && Array.isArray(data.quizzes)) setQuizzes(data.quizzes);
      } catch (err) {
        console.error('[quiz] list load failed:', err);
      } finally {
        if (!cancelled) setLoadingList(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [notebookId]);

  const refreshList = async () => {
    try {
      const res = await fetch(`/api/quiz?notebookId=${notebookId}`);
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.quizzes)) setQuizzes(data.quizzes);
    } catch (err) {
      console.error('[quiz] list refresh failed:', err);
    }
  };

  const openQuiz = async (quizId: string, title: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/quiz/${quizId}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load quiz');
      setQuestions(data.quiz.questions);
      setActiveQuizTitle(data.quiz.title);
      setCurrentIndex(0);
      setSelected(null);
      setAnswers([]);
      setSelectedIndices([]);
      setCurrentQuizId(quizId);
      setAttemptSaved(null);
      setComplete(false);
      setView('taking');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Load failed');
    } finally {
      setLoading(false);
    }
  };

  const generateQuiz = async (topicsOverride?: string[]) => {
    if (!hasSources) {
      setError('Please upload a PDF or paste some text first.');
      return;
    }

    setLoading(true);
    setError('');
    setComplete(false);

    try {
      const useTopics = topicsOverride;
      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sources,
          notebookId,
          numQuestions: useTopics
            ? Math.min(useTopics.length * 3, 10)
            : COUNT_TO_NUMBER[count],
          difficulty,
          focusTopics: useTopics,
          includedSources: topicsOverride ? [] : includedSources,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate quiz');

      setQuestions(data.quiz.questions);
      setActiveQuizTitle(data.quiz.title);
      setCurrentIndex(0);
      setSelected(null);
      setAnswers([]);
      setSelectedIndices([]);
      setCurrentQuizId(data.quiz.id);
      setAttemptSaved(null);
      setView('taking');
      await refreshList();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Quiz failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!focusTopics || focusTopics.length === 0) return;
    if (focusTopicsHandledRef.current) return;
    focusTopicsHandledRef.current = true;
    setRetaking(true);
    (async () => {
      try {
        await generateQuiz(focusTopics);
      } finally {
        setRetaking(false);
        onFocusTopicsConsumed?.();
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusTopics]);

  const handleRetakeWeak = async (topics: string[]) => {
    setRetaking(true);
    try {
      await generateQuiz(topics);
    } finally {
      setRetaking(false);
    }
  };

  const handleDeleteQuizClick = (quiz: QuizMeta, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteTarget(quiz);
  };

  const onConfirmDeleteOne = async () => {
    if (!deleteTarget) return;
    const quizId = deleteTarget.id;
    setDeleteTarget(null);
    try {
      const res = await fetch(`/api/quiz/${quizId}`, { method: 'DELETE' });
      if (res.ok) {
        setQuizzes((prev) => prev.filter((q) => q.id !== quizId));
      }
    } catch (err) {
      console.error('[quiz] delete failed:', err);
    }
  };

  const onConfirmDeleteAll = async () => {
    setConfirmDeleteAll(false);
    try {
      const res = await fetch(`/api/quiz?notebookId=${notebookId}`, { method: 'DELETE' });
      if (res.ok) setQuizzes([]);
    } catch (err) {
      console.error('[quiz] delete all failed:', err);
    }
  };

  const handleSelect = (index: number) => {
    if (selected !== null) return;
    setSelected(index);
    setAnswers([...answers, index === questions[currentIndex].correctIndex]);
    setSelectedIndices([...selectedIndices, index]);
  };

  const handleNext = async () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelected(null);
      return;
    }
    setComplete(true);
    celebrateBig();

    if (
      currentQuizId &&
      questions.length > 0 &&
      selectedIndices.length === questions.length
    ) {
      const payload = {
        answers: questions.map((q, i) => ({
          question_id: q.id ?? '',
          selected_index: selectedIndices[i],
        })),
      };
      try {
        const res = await fetch(`/api/quiz/${currentQuizId}/submit`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        setAttemptSaved(res.ok);
      } catch (err) {
        console.error('[quiz] submit failed:', err);
        setAttemptSaved(false);
      }
    }
  };

  const handleExport = async (format: 'md' | 'pdf') => {
    if (questions.length === 0) return;
    const title = activeQuizTitle;
    const base = safeFilename(title);
    const meta = { title, generatedAt: new Date() };

    if (format === 'md') {
      const md = quizToMarkdown(questions, meta);
      downloadBlob(new Blob([md], { type: 'text/markdown' }), `${base}.md`);
      return;
    }

    const { extractMath, renderLatexToPng } = await import('@/lib/export/latex');
    const mathMap: Record<string, { dataUrl: string; width: number; height: number }> = {};
    let counter = 0;

    const buildField = (text: string) => {
      const { text: plain, segments } = extractMath(text);
      const placeholders: { key: string; latex: string; displayMode: boolean }[] = [];
      let out = plain;
      for (let i = 0; i < segments.length; i++) {
        const key = `MATH_${counter}`;
        out = out.replace(`{{MATH_${i}}}`, `{{${key}}}`);
        placeholders.push({
          key,
          latex: segments[i].latex,
          displayMode: segments[i].displayMode,
        });
        counter++;
      }
      return { text: out, placeholders };
    };

    const transformed = questions.map((q) => ({
      question: buildField(q.question),
      options: q.options.map(buildField),
      explanation: buildField(q.explanation),
      correctIndex: q.correctIndex,
    }));

    for (const q of transformed) {
      const fields = [q.question, ...q.options, q.explanation];
      for (const field of fields) {
        for (const p of field.placeholders) {
          if (mathMap[p.key]) continue;
          mathMap[p.key] = await renderLatexToPng(p.latex, p.displayMode);
        }
      }
    }

    const pdf = await quizToPdf(
      transformed.map((q) => ({
        question: q.question.text,
        options: q.options.map((o) => o.text),
        explanation: q.explanation.text,
        correctIndex: q.correctIndex,
      })),
      meta,
      mathMap
    );
    downloadBlob(pdf, `${base}.pdf`);
  };

  const score = answers.filter(Boolean).length;

  const topicStats: TopicStat[] = useMemo(() => {
    if (questions.length === 0) return [];
    const byTopic = new Map<string, { correct: number; total: number }>();
    for (let i = 0; i < questions.length; i++) {
      const topic = (questions[i].topic || 'Uncategorized').trim();
      if (!byTopic.has(topic)) byTopic.set(topic, { correct: 0, total: 0 });
      const stat = byTopic.get(topic)!;
      stat.total += 1;
      if (answers[i]) stat.correct += 1;
    }
    return Array.from(byTopic.entries())
      .map(([topic, s]) => ({
        topic,
        correct: s.correct,
        total: s.total,
        pct: Math.round((s.correct / s.total) * 100),
      }))
      .sort((a, b) => a.pct - b.pct);
  }, [questions, answers]);

  const weakTopics = useMemo(
    () => topicStats.filter((t) => t.pct < 70 && t.topic !== 'Uncategorized'),
    [topicStats]
  );

  if (view === 'list') {
    if (loadingList) {
      return <PanelSkeleton variant="list" rows={3} status="Loading your quizzes..." />;
    }

    if (!hasSources && quizzes.length === 0) {
      return (
        <EmptyState
          emoji="📝"
          title="Quiz yourself"
          description="Turn any chapter into a practice quiz with clear explanations for every answer."
          hint="Add a source first — then come back to generate quizzes."
        />
      );
    }

    return (
      <>
        <div className="h-full overflow-y-auto">
          <div className="p-4 sm:p-6 max-w-3xl mx-auto">
            <header className="mb-4 sm:mb-6 flex items-start justify-between gap-3">
              <div>
                <h1 className="font-display text-xl sm:text-2xl font-bold text-stone-900">📝 Quiz</h1>
                <p className="text-sm text-stone-500">
                  {quizzes.length === 0
                    ? 'Generate your first quiz from your sources'
                    : `${quizzes.length} saved quiz${quizzes.length === 1 ? '' : 'zes'}`}
                </p>
              </div>
              {quizzes.length > 0 && (
                <button
                  onClick={() => setConfirmDeleteAll(true)}
                  className="text-xs px-3 py-1.5 border border-stone-300 rounded-lg hover:bg-stone-100 hover:border-red-300 hover:text-red-600 transition"
                >
                  Delete all
                </button>
              )}
            </header>

            {quizzes.length === 0 ? (
              <EmptyState
                emoji="✨"
                title="No quizzes yet"
                description="Generate a quiz from your sources — questions are saved so you can retake them anytime."
                actionLabel="Generate your first quiz"
                onAction={() => {
                  setView('setup');
                  setError('');
                }}
              />
            ) : (
              <>
                <button
                  onClick={() => {
                    setView('setup');
                    setError('');
                  }}
                  className="w-full mb-4 sm:mb-6 px-6 py-3 sm:py-4 bg-accent-500 text-white rounded-xl hover:bg-accent-600 font-medium transition shadow-sm"
                >
                  + New Quiz
                </button>

                <div className="space-y-2 sm:space-y-3">
                  {quizzes.map((q) => (
                    <div
                      key={q.id}
                      onClick={() => openQuiz(q.id, q.title)}
                      className="group bg-white rounded-xl border border-stone-200 p-4 sm:p-5 cursor-pointer hover:border-accent-300 hover:shadow-md hover:-translate-y-0.5 transition-all relative"
                    >
                      <h3 className="font-semibold text-stone-900 pr-10 truncate">
                        {q.title}
                      </h3>
                      <p className="text-xs text-stone-500 mt-1">
                        {q.question_count} question{q.question_count === 1 ? '' : 's'}
                        {' · '}
                        <span className="capitalize">{q.difficulty}</span>
                        {' · '}
                        {formatRelativeDate(q.created_at)}
                      </p>
                      <button
                        onClick={(e) => handleDeleteQuizClick(q, e)}
                        className="absolute top-4 right-4 p-1.5 text-stone-300 hover:text-red-600 opacity-0 group-hover:opacity-100 transition"
                        title="Delete quiz"
                      >
                        🗑️
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        <ConfirmModal
          open={deleteTarget !== null}
          title={deleteTarget ? `Delete "${deleteTarget.title}"?` : 'Delete quiz?'}
          description="This quiz will be permanently deleted. You can always generate a new one."
          confirmLabel="Delete"
          variant="danger"
          onConfirm={onConfirmDeleteOne}
          onCancel={() => setDeleteTarget(null)}
        />

        <ConfirmModal
          open={confirmDeleteAll}
          title="Delete ALL quizzes?"
          description="Every saved quiz in this notebook will be permanently deleted. This cannot be undone."
          confirmLabel="Delete all"
          variant="danger"
          onConfirm={onConfirmDeleteAll}
          onCancel={() => setConfirmDeleteAll(false)}
        />
      </>
    );
  }

  if (view === 'setup') {
    return (
      <div className="h-full overflow-y-auto">
        <div className="p-4 sm:p-6 max-w-3xl mx-auto">
          <button
            onClick={() => {
              setView('list');
              setError('');
            }}
            className="text-xs text-stone-500 hover:text-accent-600 mb-4 transition"
          >
            ← Back to quizzes
          </button>

          <header className="mb-4 sm:mb-6">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-stone-900">New Quiz</h1>
            <p className="text-sm text-stone-500">
              Questions will be saved automatically so you can retake them anytime.
            </p>
          </header>

          <div className="bg-white p-4 sm:p-6 rounded-xl border border-stone-200">
            <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-6">
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-2">
                  Number of questions
                </label>
                <select
                  value={count}
                  onChange={(e) => setCount(e.target.value as CountOption)}
                  className="w-full p-2.5 sm:p-3 border border-stone-300 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-accent-400 focus:border-accent-400"
                >
                  <option value="less">Less (3)</option>
                  <option value="standard">Standard (5)</option>
                  <option value="more">More (8)</option>
                  <option value="alot">A lot (12)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-2">
                  Difficulty
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as DifficultyOption)}
                  className="w-full p-2.5 sm:p-3 border border-stone-300 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-accent-400 focus:border-accent-400"
                >
                  <option value="easy">Easy</option>
                  <option value="standard">Standard</option>
                  <option value="hard">Hard</option>
                  <option value="expert">Expert</option>
                </select>
              </div>
            </div>

            {sourceItems.length > 1 && (
              <div className="mb-4 sm:mb-6">
                <SourceSelector
                  sources={sourceItems}
                  selected={includedSources}
                  onChange={setIncludedSources}
                  disabled={loading}
                />
              </div>
            )}

            <div className="text-center">
              <button
                onClick={() => generateQuiz()}
                disabled={loading}
                className="px-6 py-2.5 sm:py-3 bg-accent-500 text-white rounded-lg hover:bg-accent-600 disabled:bg-stone-100 disabled:text-stone-400 disabled:cursor-not-allowed font-medium transition"
              >
                {loading ? 'Generating...' : 'Generate Quiz'}
              </button>
              {error && <p className="text-red-600 mt-3 text-sm">{error}</p>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <PanelSkeleton
        variant="card"
        rows={3}
        status={retaking ? 'Building focused retake...' : 'Loading quiz...'}
      />
    );
  }

  if (complete) {
    return (
      <div className="h-full overflow-y-auto">
        <div className="p-4 sm:p-6 max-w-3xl mx-auto">
          <button
            onClick={() => {
              setView('list');
              setComplete(false);
            }}
            className="text-xs text-stone-500 hover:text-accent-600 mb-4 transition"
          >
            ← Back to quizzes
          </button>

          <div className="bg-white p-4 sm:p-6 rounded-xl border border-stone-200 mb-4">
            <h2 className="font-display text-2xl sm:text-3xl font-bold mb-4 text-stone-900">
              You scored {score}/{questions.length}
            </h2>
            {attemptSaved === false && (
              <p className="text-xs text-red-600 mb-2">
                Warning: could not save this attempt to history.
              </p>
            )}
            {attemptSaved === true && (
              <p className="text-xs text-green-700 mb-2">Attempt saved</p>
            )}

            {topicStats.length > 0 && (
              <div className="mb-6 pb-6 border-b border-stone-100">
                <h3 className="text-sm font-semibold text-stone-700 mb-3">
                  Where you struggled
                </h3>
                <div className="space-y-2">
                  {topicStats.map((t) => {
                    const isWeak = t.pct < 70;
                    const isStrong = t.pct >= 90;
                    const barColor = isWeak
                      ? 'bg-red-500'
                      : isStrong
                      ? 'bg-green-500'
                      : 'bg-amber-500';
                    const badgeColor = isWeak
                      ? 'bg-red-100 text-red-700 border-red-200'
                      : isStrong
                      ? 'bg-green-100 text-green-700 border-green-200'
                      : 'bg-amber-100 text-amber-700 border-amber-200';

                    return (
                      <div key={t.topic} className="flex items-center gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-medium text-stone-800 truncate">
                              {t.topic}
                            </span>
                            <span
                              className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full border ${badgeColor} flex-shrink-0`}
                            >
                              {t.correct}/{t.total}
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${barColor} transition-all duration-500`}
                              style={{ width: `${t.pct}%` }}
                            />
                          </div>
                        </div>
                        <span className="text-xs font-semibold text-stone-500 w-10 text-right flex-shrink-0">
                          {t.pct}%
                        </span>
                      </div>
                    );
                  })}
                </div>

                {weakTopics.length > 0 && (
                  <button
                    onClick={() => handleRetakeWeak(weakTopics.map((t) => t.topic))}
                    disabled={retaking}
                    className="mt-4 w-full px-4 py-2.5 bg-accent-500 text-white rounded-lg hover:bg-accent-600 disabled:bg-stone-100 disabled:text-stone-400 font-medium transition text-sm"
                  >
                    {retaking
                      ? 'Building focused quiz...'
                      : `Retake weak topics (${weakTopics.length})`}
                  </button>
                )}

                {weakTopics.length === 0 && (
                  <p className="mt-4 text-xs text-green-700 font-medium text-center">
                    🎉 No weak topics — you scored 70%+ on everything
                  </p>
                )}
              </div>
            )}

            <div className="space-y-4 mb-6">
              {questions.map((q, i) => (
                <div key={i} className="text-sm border-b border-stone-100 pb-3">
                  <p className="font-medium mb-1">Q{i + 1}: {q.question}</p>
                  {q.topic && (
                    <p className="text-[10px] uppercase tracking-wider text-stone-400 mb-1">
                      {q.topic}
                    </p>
                  )}
                  <p className={answers[i] ? 'text-green-700' : 'text-red-600'}>
                    {answers[i] ? '✓ Correct' : '✗ Wrong'} — {q.options[q.correctIndex]}
                  </p>
                  <p className="text-stone-600 italic mt-1">{q.explanation}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => {
                  setCurrentIndex(0);
                  setSelected(null);
                  setAnswers([]);
                  setSelectedIndices([]);
                  setAttemptSaved(null);
                  setComplete(false);
                }}
                className="px-4 py-2 bg-accent-500 text-white rounded-lg hover:bg-accent-600 transition"
              >
                Try Again
              </button>
              <button
                onClick={() => handleExport('md')}
                className="px-4 py-2 border border-stone-300 rounded-lg hover:bg-stone-100 transition"
              >
                ↓ Markdown
              </button>
              <button
                onClick={() => handleExport('pdf')}
                className="px-4 py-2 border border-stone-300 rounded-lg hover:bg-stone-100 transition"
              >
                ↓ PDF
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const q = questions[currentIndex];
  if (!q) {
    return (
      <div className="h-full overflow-y-auto">
        <div className="p-4 sm:p-6 max-w-3xl mx-auto">
          <p className="text-sm text-stone-500">No questions in this quiz.</p>
          <button
            onClick={() => setView('list')}
            className="mt-4 text-xs text-stone-500 hover:text-accent-600"
          >
            ← Back to quizzes
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="p-4 sm:p-6 max-w-3xl mx-auto">
        <button
          onClick={() => {
            setView('list');
            setComplete(false);
          }}
          className="text-xs text-stone-500 hover:text-accent-600 mb-4 transition"
        >
          ← Back to quizzes
        </button>

        <div className="mb-4 flex justify-between items-center text-sm text-stone-500">
          <span>Question {currentIndex + 1} of {questions.length}</span>
          <div className="flex items-center gap-2">
            <span>Score: {score}</span>
            <button
              onClick={() => handleExport('md')}
              className="text-xs px-2.5 py-1.5 border border-stone-300 rounded hover:bg-stone-100 transition"
            >
              ↓ MD
            </button>
            <button
              onClick={() => handleExport('pdf')}
              className="text-xs px-2.5 py-1.5 border border-stone-300 rounded hover:bg-stone-100 transition"
            >
              ↓ PDF
            </button>
          </div>
        </div>

        <div className="bg-white p-4 sm:p-6 rounded-xl border border-stone-200">
          {q.topic && (
            <div className="inline-block mb-3 text-[10px] font-semibold uppercase tracking-wider text-accent-700 bg-accent-50 border border-accent-200 px-2 py-0.5 rounded-full">
              {q.topic}
            </div>
          )}
          <h2 className="text-base sm:text-lg font-semibold mb-4">{q.question}</h2>

          <div className="space-y-2">
            {q.options.map((option, i) => (
              <button
                key={i}
                onClick={() => handleSelect(i)}
                disabled={selected !== null}
                className={`w-full text-left p-3 rounded-lg border transition ${
                  selected === i
                    ? i === q.correctIndex
                      ? 'bg-green-50 border-green-500'
                      : 'bg-red-50 border-red-500'
                    : selected !== null && i === q.correctIndex
                    ? 'bg-green-50 border-green-500'
                    : 'bg-white border-stone-200 hover:border-accent-300'
                }`}
              >
                {option}
              </button>
            ))}
          </div>

          {selected !== null && (
            <div className="mt-4">
              <p className="text-sm text-stone-600 italic mb-4">{q.explanation}</p>
              <button
                onClick={handleNext}
                className="px-4 py-2 bg-accent-500 text-white rounded-lg hover:bg-accent-600 transition"
              >
                {currentIndex < questions.length - 1 ? 'Next Question' : 'See Results'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}