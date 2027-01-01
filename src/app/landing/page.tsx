'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { MotionConfig } from 'motion/react';
import Logo from '@/components/Logo';


const GITHUB = 'https://github.com/Aditya-cyber-hind';
const REPO = `${GITHUB}/PadhAI`;
const EXT = { target: '_blank', rel: 'noopener noreferrer' } as const;

const PROJECTS = [
  { emoji: '🗄️', name: 'HeavenDB', desc: 'SQL database engine in pure C', url: `${GITHUB}/HeavenDB` },
  { emoji: '🔧', name: 'Dapine', desc: 'Data pipeline programming language', url: `${GITHUB}/dapine` },
];

const FEATURES = [
  ['Chat with citations', 'Answers grounded in your sources, marked [1] [2].'],
  ['Quiz generator', 'Multiple choice, attempt tracking, weak-topic analysis.'],
  ['Flashcards', 'SM-2 spaced repetition.'],
  ['Slideshow and PPTX', '8 layouts across 3 themes, exportable.'],
  ['Brain Map', 'A typed knowledge graph.'],
  ['AI Podcast', 'A 90-second narrated explanation, voiced by ElevenLabs.'],
  ['Games', 'Rapid Fire, Flashcard Match, Shoot the Answer.'],
  ['Voice Mode', 'Speech recognition and synthesis in your browser.'],
  ['Code execution', 'JavaScript in-browser, 46 languages via proxy.'],
  ['Daily Streak', 'Freeze tokens, milestones, celebrations.'],
  ['Source Selection', 'Choose which sources feed each generation.'],
  ['Drag and drop', 'Organize your notebooks.'],
];

const SCENES = [
  { title: 'Drop in what you’re studying.', sub: 'A PDF, a YouTube video, a web article or your own notes.' },
  { title: 'Ask it anything.', sub: 'Type your question, or say it in Voice Mode.' },
  { title: 'See where the answer came from.', sub: 'Every claim points back to your source.' },
  { title: 'Then test yourself.', sub: 'Quizzes track your attempts and show weak topics.' },
  { title: 'Come back tomorrow.', sub: 'Flashcards return on schedule. Your streak grows.' },
];

const QUESTION = 'What happens in the light reactions?';
const ANSWER = [
  'Light energy splits water and releases oxygen. [1]',
  'The captured energy is stored as ATP and NADPH, which power the Calvin cycle. [2]',
].join(' ');

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const typed = (text: string, t: number) => text.slice(0, Math.round(text.length * clamp(t / 0.7)));

function Screen({ scene, t }: { scene: number; t: number }) {
  // Guard: if scene is out of range, default to 0
  const s = Number.isFinite(scene) && scene >= 0 && scene < SCENES.length ? scene : 0;
  const done = t > 0.5;
  return (
    <div className="flex h-80 w-full flex-col justify-center rounded-2xl bg-stone-50 p-6 text-stone-900 shadow-2xl shadow-amber-500/20 sm:h-96 sm:p-10">
      {s === 0 && (
        <div className="grid h-full place-items-center rounded-xl border-2 border-dashed border-stone-300">
          <div
            className="rounded-lg border border-stone-200 bg-white px-6 py-5 text-center shadow-lg transition-transform duration-700"
            style={{ transform: `translateY(${(1 - clamp(t / 0.5)) * -60}px)` }}
          >
            <p className="text-4xl">📄</p>
            <p className="mt-2 font-medium">biology-chapter-6.pdf</p>
            <p className="text-sm text-stone-500">{done ? 'Added to notebook' : 'Drop to upload'}</p>
          </div>
        </div>
      )}
      {s === 1 && (
        <p className="border-b-2 border-amber-500 pb-4 font-serif text-2xl sm:text-4xl">
          {typed(QUESTION, t)}
          <span className="text-amber-500">|</span>
        </p>
      )}
      {s === 2 && (
        <>
          <p className="mb-4 text-sm text-stone-500">{QUESTION}</p>
          <p className="text-lg leading-relaxed sm:text-2xl">{typed(ANSWER, t)}</p>
          <p className={`mt-6 border-l-2 border-amber-500 pl-3 text-sm text-stone-600 transition-opacity ${t > 0.7 ? 'opacity-100' : 'opacity-0'}`}>
            [1] [2] from biology-chapter-6.pdf
          </p>
        </>
      )}
      {s === 3 && (
        <>
          <p className="mb-4 font-serif text-xl sm:text-2xl">Which gas is released when water is split?</p>
          {['Carbon dioxide', 'Oxygen', 'Nitrogen'].map((option) => (
            <p
              key={option}
              className={`mt-2 rounded-lg border px-4 py-3 transition-colors ${
                done && option === 'Oxygen' ? 'border-amber-500 bg-amber-100 font-semibold' : 'border-stone-200'
              }`}
            >
              {option}
              {done && option === 'Oxygen' && ' ✓'}
            </p>
          ))}
        </>
      )}
      {s === 4 && (
        <div className="text-center">
          <div
            className="grid h-40 place-items-center rounded-xl border border-stone-200 bg-white px-4 font-serif text-2xl shadow-lg transition-transform duration-500"
            style={{ transform: `perspective(900px) rotateY(${t > 0.3 ? 0 : -90}deg)` }}
          >
            {t > 0.3 ? 'ATP and NADPH' : 'What powers the Calvin cycle?'}
          </div>
          <p
            className="mt-8 inline-block rounded-full bg-amber-500 px-5 py-2 font-semibold transition-transform duration-500"
            style={{ transform: `scale(${clamp((t - 0.5) / 0.15)})` }}
          >
            🔥 Streak kept
          </p>
        </div>
      )}
    </div>
  );
}

function Caption({ scene }: { scene: number }) {
  // Guard: if scene is out of range, default to 0
  const s = SCENES[scene] ?? SCENES[0];
  return (
    <div>
      <h2 className="text-balance font-serif text-4xl leading-[1.05] sm:text-5xl lg:text-7xl">
        {s.title}
      </h2>
      <p className="mt-5 max-w-md text-lg text-stone-400">{s.sub}</p>
    </div>
  );
}

function Story() {
  const [scene, setScene] = useState(0);
  const [t, setT] = useState(0);
  const [paused, setPaused] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Gate auto-play on mount so SSR and hydration agree (no hydration bailout)
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || paused) return;
    const DURATION = 3500;
    const TICK = 50;
    let elapsed = 0;

    const id = setInterval(() => {
      elapsed += TICK;
      const progress = elapsed / DURATION;
      setT(progress);
      if (progress >= 1) {
        elapsed = 0;
        setT(0);
        setScene((s) => (s + 1) % SCENES.length);
      }
    }, TICK);

    return () => clearInterval(id);
  }, [mounted, paused, scene]);

  return (
    <section
      id="story"
      aria-label="How PadhAI works, with an illustrative example"
      className="scroll-mt-20"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-6 py-20 sm:gap-12 md:grid-cols-2 md:gap-12 md:px-8 md:py-28">
        <div key={`cap-${scene}`} className="animate-fadeIn">
          <Caption scene={scene} />
        </div>
        <div key={`scr-${scene}`} className="animate-fadeIn">
          <Screen scene={scene} t={t} />
        </div>
      </div>

      <div className="flex justify-center gap-2 pb-12">
        {SCENES.map((_, i) => (
          <button
            key={i}
            onClick={() => {
              setScene(i);
              setT(0);
            }}
            aria-label={`Scene ${i + 1}`}
            className={`h-1.5 rounded-full transition-all ${
              i === scene ? 'w-8 bg-amber-500' : 'w-1.5 bg-stone-700 hover:bg-stone-500'
            }`}
          />
        ))}
      </div>
    </section>
  );
}

export default function LandingPage() {
  const button =
    'inline-block rounded-full bg-amber-500 px-8 py-4 font-semibold text-stone-950 transition hover:bg-amber-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-500';

  return (
    <MotionConfig reducedMotion="user">
      <main className="landing min-h-screen bg-stone-950 text-stone-50">
        <style>{`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(12px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fadeIn { animation: fadeIn 0.5s ease-out both; }
          @media (prefers-reduced-motion: reduce) {
            .landing * { animation: none !important; transition: none !important; }
          }
        `}</style>

        <header className="sticky top-0 z-50 flex h-16 items-center justify-between bg-stone-950/90 px-4 backdrop-blur sm:px-8">
          <div className="[&_span]:!text-stone-50">
            <Logo size={28} />
          </div>
          <nav className="flex items-center gap-6 text-sm">
            <a href={REPO} {...EXT} className="text-stone-400 hover:text-stone-50">GitHub</a>
            <Link href="/auth/sign-in" className="rounded-full border border-stone-700 px-5 py-2 hover:border-amber-500">
              Sign in
            </Link>
          </nav>
        </header>

        {/* Hero */}
        <section className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center px-6 py-20 text-center">
          <h1 className="max-w-5xl font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold leading-[1.05] tracking-tight text-stone-50 mb-8">
            Turn any document into a{' '}
            <span className="italic bg-gradient-to-r from-amber-400 via-orange-400 to-amber-300 bg-clip-text text-transparent">
              study workspace
            </span>
            .
          </h1>
          <p className="mt-8 max-w-xl text-lg text-stone-400 sm:text-xl">
            Study from your own sources, with answers that cite them.
          </p>
          <Link href="/auth/sign-in" className={`mt-10 ${button}`}>Get started for free</Link>
          <a href="#story" className="mt-6 text-sm text-stone-400 underline underline-offset-4 hover:text-stone-50">
            See how it works
          </a>
        </section>

        <Story />

        {/* Light section — features */}
        <div className="bg-stone-100 text-stone-900">
          <section className="mx-auto max-w-6xl px-6 py-28">
            <h2 className="mb-16 max-w-3xl font-serif text-5xl leading-none sm:text-7xl">
              One notebook. Many ways to learn it.
            </h2>
            <ul className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(([title, desc]) => (
                <li key={title} className="border-t border-stone-300 py-6">
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-1 text-sm text-stone-600">{desc}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="mx-auto max-w-6xl border-t border-stone-900 px-6 py-28">
            <div className="flex flex-col gap-10 md:flex-row md:items-end">
              <Image
                src="/aditya.jpg"
                alt="Aditya Choudhary"
                width={256}
                height={256}
                className="h-48 w-48 rounded-2xl object-cover sm:h-64 sm:w-64"
              />
              <div>
                <p className="text-stone-600">Built by</p>
                <h2 className="font-serif text-5xl leading-none sm:text-7xl">Aditya Choudhary</h2>
                <p className="mt-5 max-w-xl text-lg text-stone-700">
                  A 13-year-old developer from India. PadhAI is my fifth project. Earlier work spans
                  systems programming, language design, and machine learning.
                </p>
                <p className="mt-5 flex flex-wrap gap-6 font-medium underline underline-offset-4">
                  <a href={GITHUB} {...EXT}>GitHub profile</a>
                  <a href={REPO} {...EXT}>View PadhAI source</a>
                </p>
              </div>
            </div>
            <div className="mt-16 grid gap-x-10 sm:grid-cols-2">
              {PROJECTS.map((p) => (
                <a key={p.name} href={p.url} {...EXT} className="border-t border-stone-300 py-6 hover:border-amber-500">
                  <h3 className="font-semibold">{p.emoji} {p.name}</h3>
                  <p className="mt-1 text-sm text-stone-600">{p.desc}</p>
                </a>
              ))}
            </div>
          </section>
        </div>

        {/* Final CTA */}
        <section className="px-4 py-16 sm:px-8">
          <div className="rounded-3xl bg-stone-900 px-6 py-28 text-center sm:py-40">
            <h2 className="font-serif text-6xl leading-none sm:text-8xl lg:text-9xl">
              Your sources, cited.
            </h2>
            <p className="mx-auto mb-10 mt-8 max-w-md text-stone-400">
              Sign in with Google, upload your first document and ask your first question.
            </p>
            <Link href="/auth/sign-in" className={button}>Get started for free</Link>
          </div>
        </section>

        <footer className="px-6 pb-10 text-center text-sm text-stone-500">
          PadhAI is open source under the MIT license. Built by{' '}
          <a href={GITHUB} {...EXT} className="underline hover:text-stone-50">Aditya Choudhary</a>.
        </footer>
      </main>
    </MotionConfig>
  );
}