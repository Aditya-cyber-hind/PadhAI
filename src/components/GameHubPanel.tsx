'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import RapidFirePanel from './RapidFirePanel';
import FlashcardMatchPanel from './FlashcardMatchPanel';
import QuizGamePanel from './QuizGamePanel';

interface Props {
  sources: string;
  notebookId: string;
  hasSources: boolean;
}

type GameId = 'rapid-fire' | 'flashcard-match' | 'shoot-answer';

const GAMES: Array<{
  id: GameId;
  emoji: string;
  title: string;
  subtitle: string;
  gradient: string;
  ring: string;
  badge: string;
}> = [
  {
    id: 'rapid-fire',
    emoji: '⚡',
    title: 'Rapid Fire',
    subtitle: '10 questions · 5 seconds each',
    gradient: 'from-amber-400 via-orange-400 to-red-400',
    ring: 'ring-amber-300',
    badge: 'Speed',
  },
  {
    id: 'flashcard-match',
    emoji: '🃏',
    title: 'Flashcard Match',
    subtitle: 'Flip and match the pairs',
    gradient: 'from-violet-400 via-purple-400 to-fuchsia-400',
    ring: 'ring-violet-300',
    badge: 'Memory',
  },
  {
    id: 'shoot-answer',
    emoji: '🎯',
    title: 'Shoot the Answer',
    subtitle: 'Click the floating correct answer',
    gradient: 'from-emerald-400 via-teal-400 to-cyan-400',
    ring: 'ring-emerald-300',
    badge: 'Action',
  },
];

export default function GameHubPanel({
  sources,
  notebookId,
  hasSources,
}: Props) {
  const [activeGame, setActiveGame] = useState<GameId | null>(null);

  if (!hasSources) {
    return (
      <div className="h-full flex items-center justify-center p-8">
        <div className="text-center max-w-sm">
          <div className="text-5xl mb-4">🎮</div>
          <h3 className="font-display text-lg font-semibold text-stone-900 mb-1">
            No sources yet
          </h3>
          <p className="text-sm text-stone-500">
            Add a PDF, article, or paste some text on the Sources panel —
            then come back to play games generated from your material.
          </p>
        </div>
      </div>
    );
  }

  if (activeGame === 'rapid-fire') {
    return (
      <RapidFirePanel
        notebookId={notebookId}
        hasSources={hasSources}
        onBack={() => setActiveGame(null)}
      />
    );
  }

  if (activeGame === 'flashcard-match') {
    return (
      <FlashcardMatchPanel
        notebookId={notebookId}
        hasSources={hasSources}
        onBack={() => setActiveGame(null)}
      />
    );
  }

  if (activeGame === 'shoot-answer') {
    return (
      <QuizGamePanel
        notebookId={notebookId}
        hasSources={hasSources}
        onBack={() => setActiveGame(null)}
      />
    );
  }

  return (
    <div className="h-full overflow-y-auto bg-gradient-to-br from-stone-50 via-white to-accent-50/40">
      <div className="p-4 sm:p-8 max-w-5xl mx-auto">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-100 text-accent-800 text-xs font-semibold mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-500 animate-pulse" />
            3 games available
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-stone-900 mb-2">
            🎮 Games
          </h1>
          <p className="text-sm sm:text-base text-stone-600 max-w-xl">
            Turn your sources into playable challenges. Questions and cards
            are generated fresh from your material every time.
          </p>
        </motion.div>

        {/* Game cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {GAMES.map((game, i) => (
            <motion.button
              key={game.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, duration: 0.35 }}
              whileHover={{ y: -6, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setActiveGame(game.id)}
              className={`group relative text-left rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-shadow ring-2 ring-transparent hover:${game.ring} bg-white`}
            >
              {/* Gradient header */}
              <div
                className={`relative h-28 sm:h-32 bg-gradient-to-br ${game.gradient} flex items-center justify-center overflow-hidden`}
              >
                <div className="absolute inset-0 opacity-30 mix-blend-overlay bg-[radial-gradient(circle_at_30%_20%,white,transparent_60%)]" />
                <motion.div
                  className="text-6xl drop-shadow-lg"
                  animate={{ y: [0, -6, 0], rotate: [0, 6, -6, 0] }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: i * 0.4,
                  }}
                >
                  {game.emoji}
                </motion.div>
                <span className="absolute top-3 right-3 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/90 text-stone-700 shadow-sm">
                  {game.badge}
                </span>
              </div>

              {/* Body */}
              <div className="p-4 sm:p-5">
                <h3 className="font-display text-lg font-bold text-stone-900 mb-1">
                  {game.title}
                </h3>
                <p className="text-xs sm:text-sm text-stone-500 mb-4">
                  {game.subtitle}
                </p>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-600 group-hover:gap-2.5 transition-all">
                  Play
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </span>
              </div>
            </motion.button>
          ))}
        </div>

        {/* Tip */}
        <div className="mt-8 p-4 rounded-xl bg-white/70 border border-stone-200 backdrop-blur-sm">
          <p className="text-xs text-stone-500 flex items-start gap-2">
            <span className="text-base leading-none">💡</span>
            <span>
              <strong className="text-stone-700">Tip:</strong> games are
              generated fresh from your current sources each time. Add more
              sources for more variety.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}