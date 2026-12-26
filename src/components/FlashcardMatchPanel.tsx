'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion } from 'motion/react';
import { playMatch, playWrong, playWin, playClick } from '@/lib/sfx';
import { celebrateSmall, celebrateBig } from '@/lib/confetti';
import { usePersonalBest } from '@/lib/usePersonalBest';

interface Props {
  notebookId: string;
  hasSources: boolean;
  onBack: () => void;
}

interface CardData {
  term: string;
  definition: string;
}

interface Tile {
  id: number;
  pairId: number;
  text: string;
  kind: 'term' | 'definition';
  matched: boolean;
  flipped: boolean;
  justMatched?: boolean;
  justMissed?: boolean;
}

const PAIR_COUNT = 6;
type Phase = 'loading' | 'playing' | 'won' | 'error';

function shuffleTiles(arr: Tile[]): Tile[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function FlashcardMatchPanel({ notebookId, onBack }: Props) {
  const [phase, setPhase] = useState<Phase>('loading');
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  const [bestScore, submitBest] = usePersonalBest('flashcard-match', notebookId);
  const [isNewBest, setIsNewBest] = useState(false);

  const loadCards = useCallback(async () => {
    setPhase('loading');
    setError('');
    setTiles([]);
    setSelectedIds([]);
    setMoves(0);
    setCombo(0);
    setBestCombo(0);
    setChecking(false);
    setIsNewBest(false);
    try {
      const res = await fetch('/api/flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notebookId, count: PAIR_COUNT }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to generate flashcards');
      }
      const data = await res.json();
      const rawCards = data.flashcards ?? data.cards ?? data.items ?? [];
      const cards: CardData[] = rawCards
        .slice(0, PAIR_COUNT)
        .map((c: any) => ({
          term: c.term ?? c.front ?? '',
          definition: c.definition ?? c.back ?? '',
        }))
        .filter((c: CardData) => c.term && c.definition);

      if (cards.length < 2) {
        throw new Error('Need at least 2 flashcards to play');
      }

      const built: Tile[] = [];
      cards.forEach((c, i) => {
        built.push({
          id: i * 2,
          pairId: i,
          text: c.term,
          kind: 'term',
          matched: false,
          flipped: false,
        });
        built.push({
          id: i * 2 + 1,
          pairId: i,
          text: c.definition,
          kind: 'definition',
          matched: false,
          flipped: false,
        });
      });
      setTiles(shuffleTiles(built));
      setPhase('playing');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setPhase('error');
    }
  }, [notebookId]);

  useEffect(() => {
    loadCards();
  }, [loadCards]);

  const flip = (id: number) => {
    if (checking) return;
    const tile = tiles.find((t) => t.id === id);
    if (!tile || tile.matched || tile.flipped) return;
    if (selectedIds.length >= 2) return;

    playClick();

    const nextSelected = [...selectedIds, id];
    setTiles((prev) =>
      prev.map((t) => (t.id === id ? { ...t, flipped: true } : t))
    );
    setSelectedIds(nextSelected);

    if (nextSelected.length === 2) {
      setChecking(true);
      setMoves((m) => m + 1);
      const [a, b] = nextSelected;
      const ta = tiles.find((t) => t.id === a)!;
      const tb = tiles.find((t) => t.id === b)!;

      if (ta.pairId === tb.pairId) {
        // Match
        setCombo((c) => {
          const n = c + 1;
          setBestCombo((b) => Math.max(b, n));
          return n;
        });
        playMatch();
        celebrateSmall();
        setTimeout(() => {
          setTiles((prev) =>
            prev.map((t) =>
              t.id === a || t.id === b
                ? { ...t, matched: true, flipped: true, justMatched: true }
                : t
            )
          );
          setSelectedIds([]);
          setChecking(false);
        }, 400);
      } else {
        // Mismatch
        setCombo(0);
        playWrong();
        setTiles((prev) =>
          prev.map((t) =>
            t.id === a || t.id === b ? { ...t, justMissed: true } : t
          )
        );
        setTimeout(() => {
          setTiles((prev) =>
            prev.map((t) =>
              t.id === a || t.id === b
                ? { ...t, flipped: false, matched: false, justMissed: false }
                : t
            )
          );
          setSelectedIds([]);
          setChecking(false);
        }, 900);
      }
    }
  };

  useEffect(() => {
    if (phase !== 'playing' || tiles.length === 0) return;
    if (tiles.every((t) => t.matched)) {
      const pairs = tiles.length / 2;
      // Score = pairs*100 - moves*10 + bestCombo*20 (lower moves = higher score)
      const score = Math.max(0, pairs * 100 - moves * 10 + bestCombo * 20);
      const newBest = submitBest(score);
      setIsNewBest(newBest);
      playWin();
      celebrateBig();
      setTimeout(() => setPhase('won'), 600);
    }
  }, [tiles, phase, moves, bestCombo, submitBest]);

  if (phase === 'loading') {
    return (
      <div className="h-full flex items-center justify-center p-8 bg-gradient-to-br from-violet-50 via-white to-fuchsia-50">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-12 h-12 border-4 border-violet-400 border-t-transparent rounded-full mx-auto mb-4"
          />
          <p className="text-sm font-medium text-stone-600">
            Generating flashcards…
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
              onClick={loadCards}
              className="px-5 py-2.5 text-sm bg-violet-500 text-white rounded-lg hover:bg-violet-600 font-medium transition shadow-sm"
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

  if (phase === 'won') {
    const pairs = tiles.length / 2;
    const perfect = moves === pairs;
    const score = Math.max(0, pairs * 100 - moves * 10 + bestCombo * 20);
    return (
      <div className="h-full flex items-center justify-center p-8 bg-gradient-to-br from-violet-50 via-white to-fuchsia-50">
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
            🎉
          </motion.div>
          <h2 className="font-display text-3xl font-bold text-stone-900 mb-1">
            All matched!
          </h2>
          <p className="text-sm text-stone-500 mb-2">
            {perfect
              ? 'Perfect — every pair in the minimum moves.'
              : `You matched all ${pairs} pairs in ${moves} moves.`}
          </p>
          {isNewBest && (
            <motion.p
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="inline-block px-3 py-1 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white text-xs font-bold mb-4 shadow-md"
            >
              🏆 New personal best!
            </motion.p>
          )}
          {!isNewBest && bestScore > 0 && (
            <p className="text-xs text-stone-400 mb-4">Best: {bestScore}</p>
          )}

          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="p-3 rounded-xl bg-white border border-stone-200 shadow-sm">
              <p className="text-[10px] uppercase tracking-wide text-stone-400 mb-1">
                Score
              </p>
              <p className="font-display text-2xl font-bold text-violet-600">
                {score}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-white border border-stone-200 shadow-sm">
              <p className="text-[10px] uppercase tracking-wide text-stone-400 mb-1">
                Moves
              </p>
              <p className="font-display text-2xl font-bold text-stone-900">
                {moves}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-white border border-stone-200 shadow-sm">
              <p className="text-[10px] uppercase tracking-wide text-stone-400 mb-1">
                Best combo
              </p>
              <p className="font-display text-2xl font-bold text-stone-900">
                🔥 {bestCombo}
              </p>
            </div>
          </div>

          <div className="flex gap-2 justify-center">
            <button
              onClick={loadCards}
              className="px-6 py-3 bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white rounded-xl hover:from-violet-600 hover:to-fuchsia-600 font-semibold transition shadow-md"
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

  const pairs = tiles.length / 2;
  const matchedCount = tiles.filter((t) => t.matched).length / 2;

  return (
    <div className="h-full flex flex-col p-4 sm:p-6 max-w-3xl mx-auto w-full bg-gradient-to-br from-violet-50/40 via-white to-fuchsia-50/40">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onBack}
          className="text-sm text-stone-500 hover:text-stone-800 transition flex items-center gap-1"
        >
          ← Back
        </button>
        <div className="flex items-center gap-3 text-sm">
          <span className="px-2.5 py-1 rounded-full bg-white border border-stone-200 text-stone-600 text-xs font-semibold">
            {matchedCount}/{pairs} pairs
          </span>
          {combo > 1 && (
            <motion.span
              key={combo}
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="px-2.5 py-1 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white text-xs font-bold shadow-sm"
            >
              🔥 {combo} combo
            </motion.span>
          )}
          <span className="px-2.5 py-1 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white text-xs font-bold shadow-sm tabular-nums">
            {moves} moves
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 sm:gap-3 flex-1 content-start">
        {tiles.map((tile) => {
          const showFace = tile.flipped || tile.matched;
          return (
            <motion.button
              key={tile.id}
              onClick={() => flip(tile.id)}
              disabled={tile.matched || checking}
              whileTap={{ scale: 0.95 }}
              whileHover={!tile.matched && !tile.flipped ? { y: -3 } : undefined}
              animate={
                tile.justMatched
                  ? { scale: [1, 1.15, 1] }
                  : tile.justMissed
                  ? { x: [0, -6, 6, -4, 4, 0] }
                  : {}
              }
              transition={{ duration: tile.justMatched ? 0.4 : 0.4 }}
              className={`relative aspect-square rounded-xl border-2 transition-all overflow-hidden ${
                tile.matched
                  ? 'border-emerald-300 bg-gradient-to-br from-emerald-50 to-green-50 cursor-default shadow-sm'
                  : showFace
                  ? 'border-violet-300 bg-white cursor-pointer shadow-md'
                  : 'border-violet-200 bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 cursor-pointer hover:shadow-lg'
              }`}
            >
              {showFace ? (
                <motion.div
                  initial={{ rotateY: 90, opacity: 0 }}
                  animate={{ rotateY: 0, opacity: 1 }}
                  transition={{ duration: 0.25 }}
                  className="absolute inset-0 p-2 flex items-center justify-center overflow-hidden"
                >
                  <p
                    className={`text-[10px] sm:text-xs text-center leading-tight ${
                      tile.kind === 'term'
                        ? 'font-bold text-stone-900'
                        : 'text-stone-600'
                    }`}
                  >
                    {tile.text.length > 90
                      ? tile.text.slice(0, 90) + '…'
                      : tile.text}
                  </p>
                </motion.div>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="absolute inset-0 opacity-25 mix-blend-overlay bg-[radial-gradient(circle_at_30%_30%,white,transparent_60%)]" />
                  <motion.span
                    className="relative text-3xl sm:text-4xl drop-shadow-md"
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    ✨
                  </motion.span>
                </div>
              )}
              {tile.matched && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-1 right-1 text-emerald-500 text-sm"
                >
                  ✓
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>

      <p className="text-[11px] text-stone-400 text-center mt-4">
        Flip two cards. If they match (term ↔ definition), they stay face up.
      </p>
    </div>
  );
}