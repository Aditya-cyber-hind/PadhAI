'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface Props {
  notebookId: string;
  hasSources: boolean;
  onBack: () => void;
}

interface Question {
  id?: string;
  question: string;
  options: string[];
  correct_index: number;
  explanation?: string;
}

const ROUND_TIME = 5; // seconds per question
const ROUND_COUNT = 10;

type Phase = 'loading' | 'playing' | 'result' | 'error';

export default function RapidFirePanel({ notebookId, onBack }: Props) {
  const [phase, setPhase] = useState<Phase>('loading');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [reveal, setReveal] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_TIME);
  const [error, setError] = useState('');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const loadQuestions = useCallback(async () => {
    setPhase('loading');
    setError('');
    setQuestions([]);
    setCurrentIdx(0);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setSelected(null);
    setReveal(false);
    try {
      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notebookId,
          numQuestions: ROUND_COUNT,
          difficulty: 'medium',
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to generate questions');
      }
      const data = await res.json();
      const qs: Question[] = (data.questions ?? []).slice(0, ROUND_COUNT);
      if (qs.length === 0) throw new Error('No questions returned');
      setQuestions(qs);
      setTimeLeft(ROUND_TIME);
      setPhase('playing');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setPhase('error');
    }
  }, [notebookId]);

  useEffect(() => {
    loadQuestions();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [loadQuestions]);

  // Per-question countdown
  useEffect(() => {
    if (phase !== 'playing' || reveal) return;
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          // Time's up — reveal as a miss
          setReveal(true);
          setStreak(0);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [phase, reveal, currentIdx]);

  const current = questions[currentIdx];
  const timePct = (timeLeft / ROUND_TIME) * 100;

  const pick = (idx: number) => {
    if (reveal || selected !== null) return;
    setSelected(idx);
    setReveal(true);
    if (timerRef.current) clearInterval(timerRef.current);

    const isCorrect = idx === current.correct_index;
    if (isCorrect) {
      const bonus = Math.round(timeLeft * 2);
      setScore((s) => s + 10 + bonus);
      setStreak((s) => {
        const next = s + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
    } else {
      setStreak(0);
    }
  };

  const next = () => {
    if (currentIdx + 1 >= questions.length) {
      setPhase('result');
      return;
    }
    setCurrentIdx((i) => i + 1);
    setSelected(null);
    setReveal(false);
    setTimeLeft(ROUND_TIME);
  };

  if (phase === 'loading') {
    return (
      <div className="h-full flex items-center justify-center p-8">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-accent-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-stone-500">
            Generating questions from your sources…
          </p>
        </div>
      </div>
    );
  }

  if (phase === 'error') {
    return (
      <div className="h-full flex items-center justify-center p-8">
        <div className="text-center max-w-sm">
          <div className="text-4xl mb-3">😕</div>
          <h3 className="font-display text-lg font-semibold text-stone-900 mb-1">
            Couldn't start the game
          </h3>
          <p className="text-sm text-stone-500 mb-4">{error}</p>
          <div className="flex gap-2 justify-center">
            <button
              onClick={loadQuestions}
              className="px-4 py-2 text-sm bg-accent-500 text-white rounded-lg hover:bg-accent-600 transition"
            >
              Try again
            </button>
            <button
              onClick={onBack}
              className="px-4 py-2 text-sm text-stone-600 hover:bg-stone-100 rounded-lg transition"
            >
              ← Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'result') {
    const maxPossible = questions.length * 20; // 10 base + 10 max time bonus
    const pct = Math.round((score / maxPossible) * 100);
    const rating =
      pct >= 80 ? '🔥 On fire!' : pct >= 50 ? '💪 Solid' : '🌱 Keep practicing';

    return (
      <div className="h-full flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md w-full"
        >
          <div className="text-5xl mb-4">🏁</div>
          <h2 className="font-display text-2xl font-bold text-stone-900 mb-1">
            Round complete
          </h2>
          <p className="text-sm text-stone-500 mb-6">{rating}</p>

          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="p-3 rounded-lg bg-white border border-stone-200">
              <p className="text-[10px] uppercase tracking-wide text-stone-400 mb-1">
                Score
              </p>
              <p className="font-display text-2xl font-bold text-accent-600">
                {score}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-white border border-stone-200">
              <p className="text-[10px] uppercase tracking-wide text-stone-400 mb-1">
                Best streak
              </p>
              <p className="font-display text-2xl font-bold text-stone-900">
                {bestStreak}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-white border border-stone-200">
              <p className="text-[10px] uppercase tracking-wide text-stone-400 mb-1">
                Accuracy
              </p>
              <p className="font-display text-2xl font-bold text-stone-900">
                {pct}%
              </p>
            </div>
          </div>

          <div className="flex gap-2 justify-center">
            <button
              onClick={loadQuestions}
              className="px-5 py-2.5 bg-accent-500 text-white rounded-lg hover:bg-accent-600 font-medium transition shadow-sm"
            >
              Play again
            </button>
            <button
              onClick={onBack}
              className="px-5 py-2.5 text-stone-600 hover:bg-stone-100 rounded-lg transition"
            >
              ← Back to games
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // Playing
  return (
    <div className="h-full flex flex-col p-4 sm:p-6 max-w-2xl mx-auto w-full">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onBack}
          className="text-sm text-stone-500 hover:text-stone-800 transition"
        >
          ← Back
        </button>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-stone-500">
            Q {currentIdx + 1}/{questions.length}
          </span>
          {streak > 1 && (
            <motion.span
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="px-2 py-0.5 rounded-full bg-accent-100 text-accent-800 text-xs font-semibold"
            >
              🔥 {streak}
            </motion.span>
          )}
          <span className="font-mono font-bold text-accent-600 tabular-nums">
            {score}
          </span>
        </div>
      </div>

      {/* Timer bar */}
      <div className="h-1.5 w-full bg-stone-200 rounded-full overflow-hidden mb-6">
        <motion.div
          className={`h-full ${
            timeLeft <= 2 ? 'bg-red-500' : 'bg-accent-500'
          }`}
          initial={false}
          animate={{ width: `${timePct}%` }}
          transition={{ duration: 0.3, ease: 'linear' }}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentIdx}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.2 }}
        >
          <h2 className="font-display text-lg sm:text-2xl font-bold text-stone-900 mb-5 leading-snug">
            {current.question}
          </h2>

          <div className="space-y-2.5">
            {current.options.map((opt, idx) => {
              const isCorrect = idx === current.correct_index;
              const isPicked = idx === selected;
              let cls =
                'w-full text-left px-4 py-3 rounded-lg border-2 transition-all ';
              if (!reveal) {
                cls +=
                  'border-stone-200 bg-white hover:border-accent-400 hover:bg-accent-50 cursor-pointer';
              } else if (isCorrect) {
                cls += 'border-emerald-400 bg-emerald-50 text-emerald-900';
              } else if (isPicked && !isCorrect) {
                cls += 'border-red-400 bg-red-50 text-red-900';
              } else {
                cls += 'border-stone-200 bg-white opacity-60';
              }

              return (
                <button
                  key={idx}
                  onClick={() => pick(idx)}
                  disabled={reveal}
                  className={cls}
                >
                  <span className="inline-flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-stone-100 text-stone-600 text-xs font-bold flex items-center justify-center flex-shrink-0">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="text-sm">{opt}</span>
                    {reveal && isCorrect && <span className="ml-1">✅</span>}
                    {reveal && isPicked && !isCorrect && (
                      <span className="ml-1">❌</span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {reveal && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-5"
            >
              {current.explanation && (
                <p className="text-sm text-stone-600 mb-4 p-3 bg-stone-50 rounded-lg border border-stone-200">
                  {current.explanation}
                </p>
              )}
              <button
                onClick={next}
                className="w-full px-4 py-2.5 bg-accent-500 text-white rounded-lg hover:bg-accent-600 font-medium transition shadow-sm"
              >
                {currentIdx + 1 >= questions.length
                  ? 'See results'
                  : 'Next question →'}
              </button>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}