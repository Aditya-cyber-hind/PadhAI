'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion } from 'motion/react';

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
}

const PAIR_COUNT = 6;
type Phase = 'loading' | 'playing' | 'won' | 'error';

export default function FlashcardMatchPanel({ notebookId, onBack }: Props) {
  const [phase, setPhase] = useState<Phase>('loading');
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  const loadCards = useCallback(async () => {
    setPhase('loading');
    setError('');
    setTiles([]);
    setSelectedIds([]);
    setMoves(0);
    setChecking(false);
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
      const cards: CardData[] = (data.flashcards ?? data.cards ?? [])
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
      // Shuffle
      for (let i = built.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [built[i], built[j]] = [built[j], built[i]];
      }
      setTiles(built);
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
        setTimeout(() => {
          setTiles((prev) =>
            prev.map((t) =>
              t.id === a || t.id === b
                ? { ...t, matched: true, flipped: true }
                : t
            )
          );
          setSelectedIds([]);
          setChecking(false);
        }, 500);
      } else {
        // No match — flip back
        setTimeout(() => {
          setTiles((prev) =>
            prev.map((t) =>
              t.id === a || t.id === b
                ? { ...t, flipped: false, matched: false }
                : t
            )
          );
          setSelectedIds([]);
          setChecking(false);
        }, 900);
      }
    }
  };

  // Check win
  useEffect(() => {
    if (phase !== 'playing' || tiles.length === 0) return;
    if (tiles.every((t) => t.matched)) {
      setPhase('won');
    }
  }, [tiles, phase]);

  if (phase === 'loading') {
    return (
      <div className="h-full flex items-center justify-center p-8">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-accent-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-stone-500">Generating flashcards…</p>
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
              onClick={loadCards}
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

  if (phase === 'won') {
    const pairs = tiles.length / 2;
    const perfect = moves === pairs;
    return (
      <div className="h-full flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md w-full"
        >
          <div className="text-5xl mb-4">🎉</div>
          <h2 className="font-display text-2xl font-bold text-stone-900 mb-1">
            All matched!
          </h2>
          <p className="text-sm text-stone-500 mb-6">
            {perfect
              ? 'Perfect — every pair in the minimum moves.'
              : `You matched all ${pairs} pairs in ${moves} moves.`}
          </p>

          <div className="flex gap-2 justify-center">
            <button
              onClick={loadCards}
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

  const pairs = tiles.length / 2;
  return (
    <div className="h-full flex flex-col p-4 sm:p-6 max-w-3xl mx-auto w-full">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onBack}
          className="text-sm text-stone-500 hover:text-stone-800 transition"
        >
          ← Back
        </button>
        <div className="flex items-center gap-4 text-sm">
          <span className="text-stone-500">
            {tiles.filter((t) => t.matched).length / 2}/{pairs} pairs
          </span>
          <span className="font-mono font-bold text-stone-900 tabular-nums">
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
              className={`relative aspect-square rounded-lg border-2 transition-all overflow-hidden ${
                tile.matched
                  ? 'border-emerald-300 bg-emerald-50 cursor-default'
                  : showFace
                  ? 'border-accent-300 bg-white cursor-pointer'
                  : 'border-stone-200 bg-gradient-to-br from-stone-100 to-stone-200 cursor-pointer hover:border-accent-300'
              }`}
            >
              {showFace ? (
                <div className="absolute inset-0 p-2 flex items-center justify-center overflow-hidden">
                  <p
                    className={`text-[10px] sm:text-xs text-center leading-tight ${
                      tile.kind === 'term'
                        ? 'font-semibold text-stone-900'
                        : 'text-stone-600'
                    }`}
                  >
                    {tile.text.length > 80
                      ? tile.text.slice(0, 80) + '…'
                      : tile.text}
                  </p>
                </div>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-2xl opacity-30">?</span>
                </div>
              )}
              {tile.matched && (
                <div className="absolute top-1 right-1 text-emerald-500 text-xs">
                  ✓
                </div>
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