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
  x: number;
  y: number;
  vx: number;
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
  const [roundResult, setRoundResult] = useState<
    'correct' | 'wrong' | 'timeout' | null
  >(null);
  const [shake, setShake] = useState(0);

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
      const rawQs = data.questions ?? data.quiz?.questions ?? [];
      const qs: Question[] = rawQs.slice(0, ROUNDS).map((q: any) => ({
        question: q.question,
        options: q.options,
        correct_index: q.correct_index ?? q.correctIndex ?? 0,
        explanation: q.explanation,
      }));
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

  useEffect(() => {
    if (phase !== 'playing' || !current) return;
    const built: FloatingOption[] = current.options.map((text, i) => ({
      id: i,
      text,
      isCorrect: i === current.correct_index,
      x: 8 + Math.random() * 66,
      y: 12 + Math.random() * 58,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      hit: false,
      missed: false,
    }));
    setOptions(built);
    setTimeLeft(ROUND_TIME);
    setRoundResult(null);
  }, [phase, round, current]);

  useEffect(() => {
    if (phase !== 'playing' || roundResult) return;
    if (timeLeft <= 0) {
      setRoundResult('timeout');
      setLives((l) => l - 1);
      setShake((s) => s + 1);
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, timeLeft, roundResult]);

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
          if (nx < 4 || nx > 84) {
            nvx = -nvx;
            nx = Math.max(4, Math.min(84, nx));
          }
          if (ny < 6 || ny > 74) {
            nvy = -nvy;
            ny = Math.max(6, Math.min(74, ny));
          }
          return { ...o, x: nx, y: ny, vx: nvx, vy: nvy };
        })
      );
    }, 80);
    return () => clearInterval(interval);
  }, [phase, roundResult]);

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
    }, 1500);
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
      setShake((s) => s + 1);
      setRoundResult('wrong');
    }
  };

  if (phase === 'loading') {
    return (
      <div className="h-full flex items-center justify-center p-8 bg-gradient-to-br from-emerald-50 via-white to-cyan-50">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-12 h-12 border-4 border-emerald-400 border-t-transparent rounded-full mx-auto mb-4"
          />
          <p className="text-sm font-medium text-stone-600">
            Generating questions…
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
              className="px-5 py-2.5 text-sm bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 font-medium transition shadow-sm"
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

  if (phase === 'won' || phase === 'lost') {
    const won = phase === 'won';
    return (
      <div
        className={`h-full flex items-center justify-center p-8 bg-gradient-to-br ${
          won
            ? 'from-emerald-50 via-white to-cyan-50'
            : 'from-red-50 via-white to-orange-50'
        }`}
      >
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
            {won ? '🏆' : '💔'}
          </motion.div>
          <h2 className="font-display text-3xl font-bold text-stone-900 mb-1">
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
              className={`px-6 py-3 bg-gradient-to-r ${
                won
                  ? 'from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600'
                  : 'from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600'
              } text-white rounded-xl font-semibold transition shadow-md`}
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

  const timePct = (timeLeft / ROUND_TIME) * 100;

  return (
    <div className="h-full flex flex-col p-4 sm:p-6 max-w-3xl mx-auto w-full bg-gradient-to-br from-emerald-50/40 via-white to-cyan-50/40">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={onBack}
          className="text-sm text-stone-500 hover:text-stone-800 transition flex items-center gap-1"
        >
          ← Back
        </button>
        <div className="flex items-center gap-3 text-sm">
          <span className="px-2.5 py-1 rounded-full bg-white border border-stone-200 text-stone-600 text-xs font-semibold">
            Round {round + 1}/{questions.length}
          </span>
          <span className="flex items-center gap-0.5">
            {Array.from({ length: LIVES }).map((_, i) => (
              <motion.span
                key={i}
                animate={{ scale: i < lives ? 1 : 0.85 }}
                className={`text-base ${i < lives ? 'opacity-100' : 'opacity-25'}`}
              >
                ❤️
              </motion.span>
            ))}
          </span>
          <motion.span
            key={score}
            initial={{ scale: 1.4, color: '#10b981' }}
            animate={{ scale: 1, color: '#1c1917' }}
            transition={{ duration: 0.4 }}
            className="font-mono font-bold text-lg tabular-nums"
          >
            {score}
          </motion.span>
        </div>
      </div>

      {/* Timer bar */}
      <div className="h-2 w-full bg-stone-200 rounded-full overflow-hidden mb-4">
        <motion.div
          className={`h-full ${
            timeLeft <= 4
              ? 'bg-gradient-to-r from-red-500 to-red-400'
              : 'bg-gradient-to-r from-emerald-400 to-cyan-400'
          }`}
          initial={false}
          animate={{ width: `${timePct}%` }}
          transition={{ duration: 0.3, ease: 'linear' }}
        />
      </div>

      {/* Question card */}
      {current && (
        <div className="relative p-4 sm:p-5 rounded-2xl bg-white border-2 border-emerald-200 shadow-lg mb-4 overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400" />
          <h2 className="font-display text-base sm:text-xl font-bold text-stone-900 leading-snug">
            {current.question}
          </h2>
        </div>
      )}

      {/* Play area */}
      <motion.div
        key={shake}
        animate={shake ? { x: [0, -8, 8, -6, 6, 0] } : {}}
        transition={{ duration: 0.4 }}
        className="relative flex-1 min-h-[280px] rounded-2xl bg-gradient-to-br from-emerald-50/60 via-white to-cyan-50/60 border-2 border-emerald-200 overflow-hidden shadow-inner"
      >
        {/* decorative grid */}
        <div className="absolute inset-0 opacity-40 pointer-events-none bg-[radial-gradient(circle_at_20%_20%,rgba(16,185,129,0.15),transparent_50%),radial-gradient(circle_at_80%_80%,rgba(6,182,212,0.15),transparent_50%)]" />

        <AnimatePresence>
          {options.map((opt) => {
            if (opt.hit || opt.missed) return null;
            return (
              <motion.button
                key={opt.id}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  left: `${opt.x}%`,
                  top: `${opt.y}%`,
                }}
                exit={{ opacity: 0, scale: 0.4 }}
                transition={{ duration: 0.2 }}
                onClick={() => shoot(opt.id)}
                disabled={Boolean(roundResult)}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                className="absolute px-3 py-2 max-w-[42%] rounded-xl bg-gradient-to-br from-white to-emerald-50 border-2 border-emerald-300 shadow-md hover:border-emerald-500 hover:shadow-xl text-xs sm:text-sm font-semibold text-stone-800 transition-colors"
                style={{ left: `${opt.x}%`, top: `${opt.y}%` }}
              >
                {opt.text.length > 38 ? opt.text.slice(0, 38) + '…' : opt.text}
              </motion.button>
            );
          })}
        </AnimatePresence>

        {roundResult && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex items-center justify-center bg-white/85 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.8, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              className="text-center px-6"
            >
              {roundResult === 'correct' ? (
                <>
                  <motion.div
                    className="text-5xl mb-2"
                    animate={{ scale: [1, 1.3, 1], rotate: [0, 15, -15, 0] }}
                    transition={{ duration: 0.5 }}
                  >
                    ✅
                  </motion.div>
                  <p className="font-display text-2xl font-bold text-emerald-700 mb-1">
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
                  <div className="text-5xl mb-2">⏰</div>
                  <p className="font-display text-2xl font-bold text-amber-700 mb-1">
                    Time's up
                  </p>
                  <p className="text-xs text-stone-600 max-w-sm">
                    Correct answer: {current?.options[current.correct_index]}
                  </p>
                </>
              ) : (
                <>
                  <div className="text-5xl mb-2">❌</div>
                  <p className="font-display text-2xl font-bold text-red-700 mb-1">
                    Wrong one — you lost a life
                  </p>
                  <p className="text-xs text-stone-600 max-w-sm">
                    Correct answer: {current?.options[current.correct_index]}
                  </p>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </motion.div>

      <p className="text-[11px] text-stone-400 text-center mt-3">
        Click the correct answer before the timer runs out.
      </p>
    </div>
  );
}