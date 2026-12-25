'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';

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

const ROUNDS = 5;
const LIVES = 3;
const ROUND_TIME = 15;
type Phase = 'loading' | 'playing' | 'won' | 'lost' | 'error';

interface FloatingOption {
  id: number;
  text: string;
  isCorrect: boolean;
  x: number; // % from left
  y: number; // % from top
  vx: number; // drift velocity
  vy: number;
  hit: boolean;
  missed: boolean;
}

export default function QuizGamePanel({ notebookId, onBack }: Props) {
  const [phase, setPhase] = useState<Phase>('loading');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [round, setRound] = useState(0);
  const [lives, setLives] = useState(LIVES);
  const [score, setScore] = useState(0);
  const [options, setOptions] = useState<FloatingOption[]>([]);
  const [timeLeft, setTimeLeft] = useState(ROUND_TIME);
  const [error, setError] = useState('');
  const [roundResult, setRoundResult] = useState<'correct' | 'wrong' | 'timeout' | null>(null);

  const loadQuestions = useCallback(async () => {
    setPhase('loading');
    setError('');
    setQuestions([]);
    setRound(0);
    setLives(LIVES);
    setScore(0);
    setOptions([]);
    setTimeLeft(ROUND_TIME);
    setRoundResult(null);
    try {
      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notebookId,
          numQuestions: ROUNDS,
          difficulty: 'medium',
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to generate questions');
      }
      const data = await res.json();
      const qs: Question[] = (data.questions ?? []).slice(0, ROUNDS);
      if (qs.length === 0) throw new Error('No questions returned');
      setQuestions(qs);
      setPhase('playing');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setPhase('error');
    }
  }, [notebookId]);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  const current = questions[round];

  // Build floating options when round changes
  useEffect(() => {
    if (phase !== 'playing' || !current) return;
    const built: FloatingOption[] = current.options.map((text, i) => ({
      id: i,
      text,
      isCorrect: i === current.correct_index,
      x: 10 + Math.random() * 70,
      y: 15 + Math.random() * 60,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      hit: false,
      missed: false,
    }));
    setOptions(built);
    setTimeLeft(ROUND_TIME);
    setRoundResult(null);
  }, [phase, round, current]);

  // Timer
  useEffect(() => {
    if (phase !== 'playing' || roundResult) return;
    if (timeLeft <= 0) {
      setRoundResult('timeout');
      setLives((l) => l - 1);
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, timeLeft, roundResult]);

  // Drift animation — update positions every 100ms
  useEffect(() => {
    if (phase !== 'playing' || roundResult) return;
    const interval = setInterval(() => {
      setOptions((prev) =>
        prev.map((o) => {
          if (o.hit || o.missed) return o;
          let nx = o.x + o.vx;
          let ny = o.y + o.vy;
          let nvx = o.vx;
          let nvy = o.vy;
          if (nx < 4 || nx > 88) {
            nvx = -nvx;
            nx = Math.max(4, Math.min(88, nx));
          }
          if (ny < 6 || ny > 78) {
            nvy = -nvy;
            ny = Math.max(6, Math.min(78, ny));
          }
          return { ...o, x: nx, y: ny, vx: nvx, vy: nvy };
        })
      );
    }, 100);
    return () => clearInterval(interval);
  }, [phase, roundResult]);

  // Handle round result → advance after delay
  useEffect(() => {
    if (!roundResult) return;
    const t = setTimeout(() => {
      if (roundResult === 'correct') {
        if (round + 1 >= questions.length) {
          setPhase('won');
          return;
        }
        setRound((r) => r + 1);
      } else {
        // wrong or timeout — lose a life
        if (lives - 1 <= 0) {
          setPhase('lost');
          return;
        }
        if (round + 1 >= questions.length) {
          setPhase('won');
          return;
        }
        setRound((r) => r + 1);
      }
    }, 1400);
    return () => clearTimeout(t);
  }, [roundResult, round, lives, questions.length]);

  const shoot = (optId: number) => {
    if (roundResult) return;
    const opt = options.find((o) => o.id === optId);
    if (!opt || opt.hit || opt.missed) return;

    if (opt.isCorrect) {
      setOptions((prev) =>
        prev.map((o) => (o.id === optId ? { ...o, hit: true } : o))
      );
      const bonus = Math.round(timeLeft * 2);
      setScore((s) => s + 10 + bonus);
      setRoundResult('correct');
    } else {
      setOptions((prev) =>
        prev.map((o) => (o.id === optId ? { ...o, missed: true } : o))
      );
      setScore((s) => Math.max(0, s - 3));
      setLives((l) => l - 1);
      setRoundResult('wrong');
    }
  };

  if (phase === 'loading') {
    return (
      <div className="h-full flex items-center justify-center p-8">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-accent-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-stone-500">Generating questions…</p>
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

  if (phase === 'won' || phase === 'lost') {
    const won = phase === 'won';
    return (
      <div className="h-full flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md w-full"
        >
          <div className="text-5xl mb-4">{won ? '🏆' : '💔'}</div>
          <h2 className="font-display text-2xl font-bold text-stone-900 mb-1">
            {won ? 'You cleared it!' : 'Out of lives'}
          </h2>
          <p className="text-sm text-stone-500 mb-6">
            {won
              ? `You finished with ${score} points.`
              : `You made it to round ${round + 1} with ${score} points.`}
          </p>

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

  const timePct = (timeLeft / ROUND_TIME) * 100;

  return (
    <div className="h-full flex flex-col p-4 sm:p-6 max-w-3xl mx-auto w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={onBack}
          className="text-sm text-stone-500 hover:text-stone-800 transition"
        >
          ← Back
        </button>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-stone-500">
            Round {round + 1}/{questions.length}
          </span>
          <span className="flex items-center gap-1">
            {Array.from({ length: LIVES }).map((_, i) => (
              <span
                key={i}
                className={`text-base ${
                  i < lives ? 'opacity-100' : 'opacity-25'
                }`}
              >
                ❤️
              </span>
            ))}
          </span>
          <span className="font-mono font-bold text-accent-600 tabular-nums">
            {score}
          </span>
        </div>
      </div>

      {/* Timer bar */}
      <div className="h-1.5 w-full bg-stone-200 rounded-full overflow-hidden mb-3">
        <motion.div
          className={`h-full ${timeLeft <= 4 ? 'bg-red-500' : 'bg-accent-500'}`}
          initial={false}
          animate={{ width: `${timePct}%` }}
          transition={{ duration: 0.3, ease: 'linear' }}
        />
      </div>

      {/* Question */}
      {current && (
        <h2 className="font-display text-base sm:text-xl font-bold text-stone-900 mb-4 leading-snug">
          {current.question}
        </h2>
      )}

      {/* Play area */}
      <div className="relative flex-1 min-h-[300px] rounded-xl bg-gradient-to-br from-stone-50 via-white to-accent-50/30 border border-stone-200 overflow-hidden">
        <AnimatePresence>
          {options.map((opt) => {
            if (opt.hit || opt.missed) return null;
            return (
              <motion.button
                key={opt.id}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  left: `${opt.x}%`,
                  top: `${opt.y}%`,
                }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={{ duration: 0.2 }}
                onClick={() => shoot(opt.id)}
                disabled={Boolean(roundResult)}
                className="absolute px-3 py-2 max-w-[40%] rounded-lg bg-white border-2 border-accent-300 shadow-md hover:border-accent-500 hover:shadow-lg text-xs sm:text-sm font-medium text-stone-800 transition-colors"
                style={{ left: `${opt.x}%`, top: `${opt.y}%` }}
              >
                {opt.text.length > 40 ? opt.text.slice(0, 40) + '…' : opt.text}
              </motion.button>
            );
          })}
        </AnimatePresence>

        {roundResult && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute inset-0 flex items-center justify-center bg-white/85 backdrop-blur-sm"
          >
            <div className="text-center px-6">
              {roundResult === 'correct' ? (
                <>
                  <div className="text-4xl mb-2">✅</div>
                  <p className="font-display text-xl font-bold text-emerald-700 mb-1">
                    Correct!
                  </p>
                  {current?.explanation && (
                    <p className="text-xs text-stone-600 max-w-sm">
                      {current.explanation}
                    </p>
                  )}
                </>
              ) : roundResult === 'timeout' ? (
                <>
                  <div className="text-4xl mb-2">⏰</div>
                  <p className="font-display text-xl font-bold text-amber-700 mb-1">
                    Time's up
                  </p>
                  <p className="text-xs text-stone-600 max-w-sm">
                    {current?.options[current.correct_index]}
                  </p>
                </>
              ) : (
                <>
                  <div className="text-4xl mb-2">❌</div>
                  <p className="font-display text-xl font-bold text-red-700 mb-1">
                    Wrong one — you lost a life
                  </p>
                  <p className="text-xs text-stone-600 max-w-sm">
                    Correct answer: {current?.options[current.correct_index]}
                  </p>
                </>
              )}
            </div>
          </motion.div>
        )}
      </div>

      <p className="text-[11px] text-stone-400 text-center mt-3">
        Click the correct answer before the timer runs out.
      </p>
    </div>
  );
}