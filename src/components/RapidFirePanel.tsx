'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  playCorrect,
  playWrong,
  playTick,
  playWin,
  playLose,
} from '@/lib/sfx';
import { celebrateSmall } from '@/lib/confetti';
import { usePersonalBest } from '@/lib/usePersonalBest';

interface Props {
  notebookId: string;
  hasSources: boolean;
  onBack: () => void;
}

interface Question {
  question: string;
  options: string[];
  correct_index: number;
  explanation?: string;
}

const ROUND_TIME = 5;
const ROUND_COUNT = 10;
type Phase = 'loading' | 'playing' | 'result' | 'error';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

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
  const [scorePop, setScorePop] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastTickRef = useRef<number | null>(null);

  const [best, submitBest] = usePersonalBest('rapid-fire', notebookId);
  const [isNewBest, setIsNewBest] = useState(false);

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
    setIsNewBest(false);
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
      const rawQs = data.questions ?? data.quiz?.questions ?? [];
      const qs: Question[] = shuffle(
        rawQs.slice(0, ROUND_COUNT).map((q: any) => ({
          question: q.question,
          options: q.options,
          correct_index: q.correct_index ?? q.correctIndex ?? 0,
          explanation: q.explanation,
        }))
      );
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

  useEffect(() => {
    if (phase !== 'playing' || reveal) return;
    if (timerRef.current) clearInterval(timerRef.current);
    lastTickRef.current = null;
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          setReveal(true);
          setStreak(0);
          playWrong();
          return 0;
        }
        const next = t - 1;
        // Tick sound in the last 3 seconds
        if (next <= 3 && lastTickRef.current !== next) {
          lastTickRef.current = next;
          playTick();
        }
        return next;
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
      setScorePop((p) => p + 1);
      setStreak((s) => {
        const next = s + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
      playCorrect();
      celebrateSmall();
    } else {
      setStreak(0);
      playWrong();
    }
  };

  const next = () => {
    if (currentIdx + 1 >= questions.length) {
      const newBest = submitBest(score);
      setIsNewBest(newBest);
      if (newBest) playWin();
      else playWin();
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
      <div className="h-full flex items-center justify-center p-8 bg-gradient-to-br from-amber-50 via-white to-orange-50">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-12 h-12 border-4 border-amber-400 border-t-transparent rounded-full mx-auto mb-4"
          />
          <p className="text-sm font-medium text-stone-600">
            Generating questions from your sources…
          </p>
        </div>
      </div>
    );
  }

  if (phase === 'error') {
    return (
      <div className="h-full flex items-center justify-center p-8 bg-gradient-to-br from-red-50 via-white to-orange-50">
        <div className="text-center max-w-sm">
          <div className="text-5xl mb-4">😕</div>
          <h3 className="font-display text-lg font-semibold text-stone-900 mb-1">
            Couldn't start the game
          </h3>
          <p className="text-sm text-stone-500 mb-5">{error}</p>
          <div className="flex gap-2 justify-center">
            <button
              onClick={loadQuestions}
              className="px-5 py-2.5 text-sm bg-amber-500 text-white rounded-lg hover:bg-amber-600 font-medium transition shadow-sm"
            >
              Try again
            </button>
            <button
              onClick={onBack}
              className="px-5 py-2.5 text-sm text-stone-600 hover:bg-stone-100 rounded-lg transition"
            >
              ← Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'result') {
    const maxPossible = questions.length * 20;
    const pct = Math.round((score / maxPossible) * 100);
    const rating =
      pct >= 80
        ? { label: 'On fire!', emoji: '🔥', color: 'text-orange-600' }
        : pct >= 50
        ? { label: 'Solid', emoji: '💪', color: 'text-emerald-600' }
        : { label: 'Keep practicing', emoji: '🌱', color: 'text-stone-600' };

    return (
      <div className="h-full flex items-center justify-center p-8 bg-gradient-to-br from-amber-50 via-white to-orange-50">
        <motion.div
          initial={{ opacity: 0, scale: 0.85, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 18 }}
          className="text-center max-w-md w-full"
        >
          <motion.div
            className="text-6xl mb-4"
            animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
            transition={{ duration: 0.6 }}
          >
            🏁
          </motion.div>
          <h2 className="font-display text-3xl font-bold text-stone-900 mb-1">
            Round complete
          </h2>
          <p className={`text-sm font-semibold mb-2 ${rating.color}`}>
            {rating.emoji} {rating.label}
          </p>
          {isNewBest && (
            <motion.p
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="inline-block px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs font-bold mb-4 shadow-md"
            >
              🏆 New personal best!
            </motion.p>
          )}
          {!isNewBest && best > 0 && (
            <p className="text-xs text-stone-400 mb-4">Best: {best}</p>
          )}

          <div className="grid grid-cols-3 gap-3 mb-6">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="p-4 rounded-xl bg-white border border-stone-200 shadow-sm"
            >
              <p className="text-[10px] uppercase tracking-wide text-stone-400 mb-1">
                Score
              </p>
              <p className="font-display text-2xl font-bold text-amber-600">
                {score}
              </p>
            </motion.div>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: 'spring' }}
              className="p-4 rounded-xl bg-white border border-stone-200 shadow-sm"
            >
              <p className="text-[10px] uppercase tracking-wide text-stone-400 mb-1">
                Best streak
              </p>
              <p className="font-display text-2xl font-bold text-stone-900">
                🔥 {bestStreak}
              </p>
            </motion.div>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.4, type: 'spring' }}
              className="p-4 rounded-xl bg-white border border-stone-200 shadow-sm"
            >
              <p className="text-[10px] uppercase tracking-wide text-stone-400 mb-1">
                Accuracy
              </p>
              <p className="font-display text-2xl font-bold text-stone-900">
                {pct}%
              </p>
            </motion.div>
          </div>

          <div className="flex gap-2 justify-center">
            <button
              onClick={loadQuestions}
              className="px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl hover:from-amber-600 hover:to-orange-600 font-semibold transition shadow-md"
            >
              Play again
            </button>
            <button
              onClick={onBack}
              className="px-6 py-3 text-stone-600 hover:bg-stone-100 rounded-xl transition"
            >
              ← Back to games
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const urgent = timeLeft <= 2;

  return (
    <div className="h-full flex flex-col p-4 sm:p-6 max-w-2xl mx-auto w-full bg-gradient-to-br from-amber-50/40 via-white to-orange-50/40">
      {/* Urgency vignette */}
      <AnimatePresence>
        {urgent && !reveal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 pointer-events-none z-0"
            style={{
              background:
                'radial-gradient(circle at center, transparent 50%, rgba(239,68,68,0.18) 100%)',
            }}
          />
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between mb-4 relative z-10">
        <button
          onClick={onBack}
          className="text-sm text-stone-500 hover:text-stone-800 transition flex items-center gap-1"
        >
          ← Back
        </button>
        <div className="flex items-center gap-3 text-sm">
          <span className="px-2.5 py-1 rounded-full bg-white border border-stone-200 text-stone-600 text-xs font-semibold">
            Q {currentIdx + 1}/{questions.length}
          </span>
          <AnimatePresence>
            {streak > 1 && (
              <motion.span
                key="streak"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                className="px-2.5 py-1 rounded-full bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs font-bold shadow-sm"
              >
                🔥 {streak}
              </motion.span>
            )}
          </AnimatePresence>
          <motion.span
            key={scorePop}
            initial={{ scale: 1.4, color: '#f59e0b' }}
            animate={{ scale: 1, color: '#1c1917' }}
            transition={{ duration: 0.4 }}
            className="font-mono font-bold text-lg tabular-nums"
          >
            {score}
          </motion.span>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-6 relative z-10">
        <motion.div
          className="relative w-14 h-14 flex-shrink-0"
          animate={urgent ? { scale: [1, 1.08, 1] } : {}}
          transition={{ duration: 0.5, repeat: urgent ? Infinity : 0 }}
        >
          <svg className="w-full h-full -rotate-90" viewBox="0 0 56 56">
            <circle cx="28" cy="28" r="24" fill="none" stroke="#e7e5e4" strokeWidth="5" />
            <motion.circle
              cx="28"
              cy="28"
              r="24"
              fill="none"
              stroke={urgent ? '#ef4444' : '#f59e0b'}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 24}
              animate={{ strokeDashoffset: 2 * Math.PI * 24 * (1 - timePct / 100) }}
              transition={{ duration: 0.3, ease: 'linear' }}
            />
          </svg>
          <div
            className={`absolute inset-0 flex items-center justify-center font-display font-bold text-lg ${
              urgent ? 'text-red-600' : 'text-amber-600'
            }`}
          >
            {timeLeft}
          </div>
        </motion.div>

        <div className="flex-1">
          <div className="h-2 w-full bg-stone-200 rounded-full overflow-hidden">
            <motion.div
              className={`h-full ${
                urgent
                  ? 'bg-gradient-to-r from-red-500 to-red-400'
                  : 'bg-gradient-to-r from-amber-400 to-orange-400'
              }`}
              initial={false}
              animate={{ width: `${timePct}%` }}
              transition={{ duration: 0.3, ease: 'linear' }}
            />
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentIdx}
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -16, scale: 0.98 }}
          transition={{ duration: 0.25 }}
          className="relative z-10"
        >
          <div className="relative p-5 sm:p-6 rounded-2xl bg-white border-2 border-amber-200 shadow-lg mb-5 overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 via-orange-400 to-red-400" />
            <h2 className="font-display text-lg sm:text-2xl font-bold text-stone-900 leading-snug">
              {current.question}
            </h2>
          </div>

          <div className="space-y-2.5">
            {current.options.map((opt, idx) => {
              const isCorrect = idx === current.correct_index;
              const isPicked = idx === selected;
              let cls =
                'group w-full text-left px-4 py-3.5 rounded-xl border-2 transition-all ';
              if (!reveal) {
                cls +=
                  'border-stone-200 bg-white hover:border-amber-400 hover:bg-amber-50 cursor-pointer hover:shadow-md';
              } else if (isCorrect) {
                cls +=
                  'border-emerald-400 bg-gradient-to-r from-emerald-50 to-green-50 text-emerald-900 shadow-md';
              } else if (isPicked && !isCorrect) {
                cls +=
                  'border-red-400 bg-gradient-to-r from-red-50 to-rose-50 text-red-900';
              } else {
                cls += 'border-stone-200 bg-white opacity-50';
              }

              return (
                <motion.button
                  key={idx}
                  onClick={() => pick(idx)}
                  disabled={reveal}
                  whileHover={!reveal ? { x: 4 } : undefined}
                  whileTap={!reveal ? { scale: 0.98 } : undefined}
                  className={cls}
                >
                  <span className="inline-flex items-center gap-3">
                    <span
                      className={`w-8 h-8 rounded-lg text-sm font-bold flex items-center justify-center flex-shrink-0 transition-colors ${
                        reveal && isCorrect
                          ? 'bg-emerald-500 text-white'
                          : reveal && isPicked && !isCorrect
                          ? 'bg-red-500 text-white'
                          : 'bg-amber-100 text-amber-700 group-hover:bg-amber-200'
                      }`}
                    >
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span className="text-sm sm:text-base">{opt}</span>
                    {reveal && isCorrect && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="ml-auto text-xl"
                      >
                        ✅
                      </motion.span>
                    )}
                    {reveal && isPicked && !isCorrect && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="ml-auto text-xl"
                      >
                        ❌
                      </motion.span>
                    )}
                  </span>
                </motion.button>
              );
            })}
          </div>

          {reveal && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-5"
            >
              {current.explanation && (
                <p className="text-sm text-stone-600 mb-4 p-4 bg-white rounded-xl border border-stone-200 shadow-sm">
                  💡 {current.explanation}
                </p>
              )}
              <button
                onClick={next}
                className="w-full px-4 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl hover:from-amber-600 hover:to-orange-600 font-semibold transition shadow-md"
              >
                {currentIdx + 1 >= questions.length
                  ? 'See results 🏁'
                  : 'Next question →'}
              </button>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}