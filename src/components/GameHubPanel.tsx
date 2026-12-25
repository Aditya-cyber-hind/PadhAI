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
}> = [
  {
    id: 'rapid-fire',
    emoji: '⚡',
    title: 'Rapid Fire',
    subtitle: '10 questions · 5 seconds each',
  },
  {
    id: 'flashcard-match',
    emoji: '🃏',
    title: 'Flashcard Match',
    subtitle: 'Flip and match the pairs',
  },
  {
    id: 'shoot-answer',
    emoji: '🎯',
    title: 'Shoot the Answer',
    subtitle: 'Click the floating correct answer',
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
          <div className="text-4xl mb-3">🎮</div>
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
    <div className="h-full overflow-y-auto p-4 sm:p-6">
      <div className="mb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-stone-900 mb-1">
          🎮 Games
        </h1>
        <p className="text-sm text-stone-500">
          Turn your sources into playable challenges. Questions and cards
          are generated from your material.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {GAMES.map((game) => (
          <motion.button
            key={game.id}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setActiveGame(game.id)}
            className="text-left p-5 rounded-xl border-2 border-stone-200 bg-white hover:border-accent-400 hover:shadow-lg transition-all"
          >
            <div className="text-3xl mb-3">{game.emoji}</div>
            <h3 className="font-display text-lg font-bold text-stone-900 mb-1">
              {game.title}
            </h3>
            <p className="text-xs text-stone-500">{game.subtitle}</p>
          </motion.button>
        ))}
      </div>

      <div className="mt-8 p-4 rounded-lg bg-stone-100 border border-stone-200">
        <p className="text-xs text-stone-500">
          💡 <strong>Tip:</strong> games are generated fresh each time from
          your current sources. Add more sources for more variety.
        </p>
      </div>
    </div>
  );
}