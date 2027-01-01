import Link from 'next/link';
import Image from 'next/image';
import Logo from '@/components/Logo';
import { MotionSection } from '@/components/MotionSection';
import HeroHeadline from '@/components/HeroHeadline';

export const metadata = {
  title: 'PadhAI — Your AI Study Workspace',
  description:
    'Upload PDFs, articles, YouTube videos, and notes. Chat with citations, generate quizzes, build flashcards with spaced repetition, explore concept maps, play games, keep a daily streak, and export polished PDFs. Built by a student, for students.',
};

const PROJECTS = [
  {
    emoji: '🗄️',
    name: 'HeavenDB',
    desc: 'SQL database engine in pure C',
    url: 'https://github.com/Aditya-cyber-hind/HeavenDB',
  },
  {
    emoji: '🔧',
    name: 'Dapine',
    desc: 'Data pipeline programming language',
    url: 'https://github.com/Aditya-cyber-hind/dapine',
  },
];

const BENTO = [
  {
    id: 'chat',
    size: 'large',
    emoji: '💬',
    title: 'Chat with citations',
    desc: 'Ask anything. Every answer comes only from your sources — with clickable superscript citations that open the exact passage.',
    accent: 'from-amber-400/20 via-orange-400/10 to-transparent',
  },
  {
    id: 'slideshow',
    size: 'medium',
    emoji: '📊',
    title: 'Slideshow + PPTX',
    desc: 'Eight slide layouts across three themes. Present fullscreen or download as an editable PowerPoint.',
    accent: 'from-violet-400/20 via-purple-400/10 to-transparent',
  },
  {
    id: 'podcast',
    size: 'medium',
    emoji: '🎙️',
    title: 'AI Podcast',
    desc: 'A 90-second narrated explanation of any notebook — generated from your sources.',
    accent: 'from-rose-400/20 via-pink-400/10 to-transparent',
  },
  {
    id: 'games',
    size: 'medium',
    emoji: '🎮',
    title: 'Games',
    desc: 'Rapid Fire, Flashcard Match, and Shoot the Answer — built from your quiz questions.',
    accent: 'from-emerald-400/20 via-teal-400/10 to-transparent',
  },
  {
    id: 'voice',
    size: 'small',
    emoji: '🗣️',
    title: 'Voice Mode',
    desc: 'Speak questions. Hear answers.',
  },
  {
    id: 'sources',
    size: 'small',
    emoji: '🎨',
    title: 'Source Selection',
    desc: 'Pick which sources feed each generation.',
  },
  {
    id: 'streak',
    size: 'small',
    emoji: '🔥',
    title: 'Daily Streak',
    desc: 'Freeze tokens, milestones, celebrations.',
  },
  {
    id: 'drag',
    size: 'small',
    emoji: '🎯',
    title: 'Drag-and-Drop',
    desc: 'Organize notebooks into folders.',
  },
  {
    id: 'code',
    size: 'small',
    emoji: '💻',
    title: 'Code Execution',
    desc: 'JS in-browser · 46 languages.',
  },
];

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-stone-50 overflow-x-hidden">
      {/* ────────── GLOBAL STYLES for mesh + animations ────────── */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @keyframes blob1 {
              0%, 100% { transform: translate(0, 0) scale(1); }
              50% { transform: translate(10%, -15%) scale(1.1); }
            }
            @keyframes blob2 {
              0%, 100% { transform: translate(0, 0) scale(1); }
              50% { transform: translate(-12%, 8%) scale(0.9); }
            }
            @keyframes blob3 {
              0%, 100% { transform: translate(0, 0) scale(1); }
              50% { transform: translate(8%, 12%) scale(1.05); }
            }
            @keyframes blob4 {
              0%, 100% { transform: translate(0, 0) scale(1); }
              50% { transform: translate(-6%, -10%) scale(0.95); }
            }
            @keyframes float {
              0%, 100% { transform: translateY(0); }
              50% { transform: translateY(-8px); }
            }
            @keyframes pulse-glow {
              0%, 100% { opacity: 0.4; }
              50% { opacity: 0.7; }
            }
            .mesh-blob {
              position: absolute;
              border-radius: 50%;
              filter: blur(80px);
              opacity: 0.55;
              pointer-events: none;
            }
            .animate-blob1 { animation: blob1 18s ease-in-out infinite; }
            .animate-blob2 { animation: blob2 22s ease-in-out infinite; }
            .animate-blob3 { animation: blob3 26s ease-in-out infinite; }
            .animate-blob4 { animation: blob4 30s ease-in-out infinite; }
            .animate-float { animation: float 4s ease-in-out infinite; }
            @media (prefers-reduced-motion: reduce) {
              .animate-blob1, .animate-blob2, .animate-blob3, .animate-blob4,
              .animate-float { animation: none !important; }
            }
          `,
        }}
      />

      {/* ────────── STICKY GLASS HEADER ────────── */}
      <header className="h-16 border-b border-stone-200/60 bg-white/70 backdrop-blur-xl flex items-center justify-between px-4 sm:px-6 sticky top-0 z-50">
        <Logo size={28} />
        <div className="flex items-center gap-3">
          <Link
            href="https://github.com/Aditya-cyber-hind/PadhAI"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex px-4 py-2 text-sm text-stone-600 hover:text-stone-900 transition"
          >
            GitHub
          </Link>
          <Link
            href="/auth/sign-in"
            className="px-4 py-2 text-sm bg-stone-900 text-white rounded-lg hover:bg-stone-700 transition font-medium shadow-sm"
          >
            Sign in
          </Link>
        </div>
      </header>

      {/* ────────── HERO with mesh gradient ────────── */}
      <section className="relative px-6 pt-20 sm:pt-28 pb-20 sm:pb-28 overflow-hidden">
        {/* Mesh gradient blobs — background only */}
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="mesh-blob animate-blob1 w-[500px] h-[500px] -top-40 -left-32"
            style={{ background: 'radial-gradient(circle, rgba(251, 146, 60, 0.6), transparent 70%)' }}
          />
          <div
            className="mesh-blob animate-blob2 w-[600px] h-[600px] -top-32 -right-40"
            style={{ background: 'radial-gradient(circle, rgba(244, 114, 182, 0.45), transparent 70%)' }}
          />
          <div
            className="mesh-blob animate-blob3 w-[450px] h-[450px] top-40 -left-20"
            style={{ background: 'radial-gradient(circle, rgba(167, 139, 250, 0.5), transparent 70%)' }}
          />
          <div
            className="mesh-blob animate-blob4 w-[550px] h-[550px] top-20 right-0"
            style={{ background: 'radial-gradient(circle, rgba(52, 211, 153, 0.4), transparent 70%)' }}
          />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 backdrop-blur-sm border border-stone-200/60 text-xs text-stone-700 mb-6 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Free · Open source · No installation
          </div>

          <HeroHeadline />

          <p className="text-base sm:text-lg text-stone-700 max-w-2xl mx-auto mb-10 leading-relaxed">
            Upload a PDF, drop in a YouTube video, paste a web article, or write
            your own notes. Ask questions with citations. Generate quizzes.
            Build flashcards with spaced repetition. Listen to a podcast. Play
            games from your sources. Keep a daily streak. Every answer is
            grounded in <em className="font-medium text-stone-900">your</em>{' '}
            sources.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
            <Link
              href="/auth/sign-in"
              className="group px-7 py-3.5 bg-stone-900 text-white rounded-xl hover:bg-stone-800 transition font-medium shadow-lg hover:shadow-xl hover:-translate-y-0.5 transform inline-flex items-center gap-2"
            >
              Get started — it&apos;s free
              <span className="group-hover:translate-x-1 transition-transform">→</span>
            </Link>
            <Link
              href="#features"
              className="px-7 py-3.5 border border-stone-300 rounded-xl text-stone-700 hover:bg-white/80 transition bg-white/60 backdrop-blur-sm font-medium"
            >
              See what it does
            </Link>
          </div>

          <p className="text-xs text-stone-500 mt-6">
            Built by a 13-year-old · 11 hackathon features · MIT licensed
          </p>
        </div>
      </section>

      {/* ────────── BENTO GRID for features ────────── */}
      <MotionSection id="features" className="max-w-6xl mx-auto px-4 sm:px-6 pb-24">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-stone-900 mb-3 leading-tight">
            Everything you need to study smarter
          </h2>
          <p className="text-stone-600 max-w-2xl mx-auto text-base sm:text-lg">
            Eleven features shipped during a hackathon. One workspace. Built
            from scratch by a 13-year-old who was tired of re-reading the same
            chapter five times.
          </p>
        </div>

        <div
          className="grid gap-3 sm:gap-4"
          style={{
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gridTemplateAreas: `
              "chat chat chat slideshow"
              "chat chat chat slideshow"
              "podcast podcast games games"
              "voice sources streak drag"
              "code code streak drag"
            `,
          }}
        >
          {BENTO.map((tile) => {
            const area = tile.id;
            const isLarge = tile.size === 'large';
            const isMedium = tile.size === 'medium';
            return (
              <div
                key={tile.id}
                style={{ gridArea: area }}
                className={`group relative overflow-hidden rounded-2xl border border-stone-200 bg-white hover:border-stone-300 hover:shadow-lg transition-all duration-300 ${
                  isLarge
                    ? 'p-6 sm:p-8 min-h-[280px] sm:min-h-[320px]'
                    : isMedium
                    ? 'p-5 sm:p-6 min-h-[200px]'
                    : 'p-4 sm:p-5 min-h-[140px]'
                }`}
              >
                {/* Gradient wash */}
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${tile.accent} opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none`}
                />
                <div className="relative h-full flex flex-col">
                  <div
                    className={`${
                      isLarge ? 'text-5xl mb-4' : isMedium ? 'text-4xl mb-3' : 'text-2xl mb-2'
                    }`}
                  >
                    {tile.emoji}
                  </div>
                  <h3
                    className={`font-display font-bold text-stone-900 mb-1.5 ${
                      isLarge ? 'text-2xl sm:text-3xl' : isMedium ? 'text-lg' : 'text-sm'
                    }`}
                  >
                    {tile.title}
                  </h3>
                  <p
                    className={`text-stone-600 leading-relaxed ${
                      isLarge ? 'text-base' : isMedium ? 'text-sm' : 'text-xs'
                    }`}
                  >
                    {tile.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Mobile fallback: stacked layout */}
        <style
          dangerouslySetInnerHTML={{
            __html: `
              @media (max-width: 768px) {
                #features [style*="grid-template-areas"] {
                  display: flex !important;
                  flex-direction: column !important;
                }
              }
            `,
          }}
        />
      </MotionSection>

      {/* ────────── SCROLL-DRIVEN PRODUCT STORY ────────── */}
      <MotionSection className="bg-gradient-to-b from-white to-stone-50 border-t border-stone-200 py-24">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-xs uppercase tracking-widest text-accent-600 font-semibold mb-2">
              The flow
            </p>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-stone-900 mb-3 leading-tight">
              From PDF to quiz in 60 seconds
            </h2>
            <p className="text-stone-600 max-w-2xl mx-auto">
              You don&apos;t configure anything. You drop a file in and the workspace does the rest.
            </p>
          </div>

          <div className="space-y-6 sm:space-y-8">
            {[
              {
                step: '01',
                emoji: '📄',
                title: 'Drop a source',
                desc: 'PDF, web article, YouTube video, or pasted text. OCR handles scans. The text is chunked and embedded in a per-notebook vector namespace.',
                accent: 'from-amber-400 to-orange-500',
              },
              {
                step: '02',
                emoji: '💬',
                title: 'Ask anything',
                desc: 'Answers stream in with inline [1] [2] citation markers. Click any marker to see the exact source passage.',
                accent: 'from-rose-400 to-pink-500',
              },
              {
                step: '03',
                emoji: '📝',
                title: 'Generate a quiz',
                desc: 'Pick difficulty and length. Questions are saved so you can retake them. Weak-topic analysis shows what to review.',
                accent: 'from-violet-400 to-purple-500',
              },
              {
                step: '04',
                emoji: '🃏',
                title: 'Master flashcards',
                desc: 'SM-2 spaced repetition. Rate each card — Again, Hard, Good, Easy — and the schedule adapts to you.',
                accent: 'from-emerald-400 to-teal-500',
              },
              {
                step: '05',
                emoji: '🔥',
                title: 'Keep the streak',
                desc: 'Daily check-in, freeze tokens, and milestone celebrations. The habit that makes everything else stick.',
                accent: 'from-orange-400 to-red-500',
              },
            ].map((s, i) => (
              <div
                key={s.step}
                className="group relative flex flex-col sm:flex-row gap-5 sm:gap-8 items-start p-5 sm:p-7 rounded-2xl bg-white border border-stone-200 hover:shadow-lg transition-all"
              >
                <div className="flex items-center gap-4 flex-shrink-0">
                  <div
                    className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${s.accent} flex items-center justify-center text-2xl shadow-md`}
                  >
                    {s.emoji}
                  </div>
                  <div className="sm:hidden">
                    <p className="text-xs font-mono text-stone-400">{s.step}</p>
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-3 mb-1">
                    <span className="hidden sm:inline text-xs font-mono text-stone-400">
                      {s.step}
                    </span>
                    <h3 className="font-display text-xl font-bold text-stone-900">
                      {s.title}
                    </h3>
                  </div>
                  <p className="text-sm text-stone-600 leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </MotionSection>

      {/* ────────── MORE FEATURES (text-only grid) ────────── */}
      <MotionSection className="max-w-5xl mx-auto px-6 py-20">
        <div className="text-center mb-10">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-900 mb-2">
            And all the rest
          </h2>
          <p className="text-stone-600 text-sm">
            The supporting cast — every one of these shipped too.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {[
            { emoji: '🌐', label: 'Web articles' },
            { emoji: '🎥', label: 'YouTube transcripts' },
            { emoji: '🔍', label: 'OCR for scans' },
            { emoji: '🗺️', label: 'Brain Map graph' },
            { emoji: '📄', label: 'Report writer' },
            { emoji: '📤', label: 'PDF export' },
            { emoji: '🃏', label: 'Anki CSV export' },
            { emoji: '📝', label: 'Markdown export' },
            { emoji: '🎨', label: 'Six themes' },
            { emoji: '🔤', label: 'Four reading fonts' },
            { emoji: '🧠', label: 'Custom instructions' },
            { emoji: '🔗', label: 'Shareable links' },
            { emoji: '📚', label: 'Up to 15 notebooks' },
            { emoji: '⚡', label: 'Multi-model fallback' },
            { emoji: '📊', label: 'Charts in chat' },
            { emoji: '🖥️', label: 'Installable PWA' },
          ].map((f) => (
            <div
              key={f.label}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-white border border-stone-200 hover:border-accent-300 hover:bg-accent-50/40 transition-colors text-sm"
            >
              <span className="text-base flex-shrink-0">{f.emoji}</span>
              <span className="text-stone-700 font-medium truncate">{f.label}</span>
            </div>
          ))}
        </div>
      </MotionSection>

      {/* ────────── DEVELOPER SHOWCASE ────────── */}
      <section className="max-w-4xl mx-auto px-6 py-20">
        <div className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-10 shadow-sm">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-8 mb-8">
            <div className="flex-shrink-0">
              <Image
                src="/aditya.jpg"
                alt="Aditya Choudhary"
                width={140}
                height={140}
                className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover border border-stone-200 shadow-md"
                priority
              />
            </div>

            <div className="flex-1 text-center sm:text-left">
              <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">
                Built by
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-stone-900 mb-2 leading-tight">
                Aditya Choudhary
              </h2>
              <p className="text-sm text-stone-600 mb-3">
                13-year-old developer from India
              </p>
              <p className="text-sm text-stone-700 leading-relaxed max-w-lg mx-auto sm:mx-0">
                PadhAI is my fifth project. Earlier work spans systems
                programming, language design, and machine learning.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-8">
            {PROJECTS.map((p) => (
              <a
                key={p.name}
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group bg-stone-50 border border-stone-200 rounded-xl p-4 hover:border-accent-300 hover:bg-accent-50/30 hover:-translate-y-0.5 hover:shadow-sm transition-all"
              >
                <div className="flex items-start gap-3">
                  <div className="text-2xl leading-none mt-0.5">{p.emoji}</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-stone-900 text-sm mb-0.5 group-hover:text-accent-700 transition-colors">
                      {p.name}
                    </h3>
                    <p className="text-xs text-stone-600 leading-snug">
                      {p.desc}
                    </p>
                  </div>
                </div>
              </a>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 justify-center sm:justify-start pt-4 border-t border-stone-100">
            <a
              href="https://github.com/Aditya-cyber-hind"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-accent-500 text-white rounded-lg hover:bg-accent-600 transition"
            >
              GitHub →
            </a>
            <a
              href="https://github.com/Aditya-cyber-hind/PadhAI"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-stone-300 rounded-lg text-stone-700 hover:bg-stone-100 transition"
            >
              View PadhAI source
            </a>
          </div>
        </div>
      </section>

      {/* ────────── FINAL CTA ────────── */}
      <MotionSection className="max-w-3xl mx-auto px-6 pb-24 text-center">
        <div className="relative rounded-3xl p-10 sm:p-14 bg-gradient-to-br from-stone-900 via-stone-800 to-stone-900 text-white overflow-hidden shadow-2xl">
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-accent-500/30 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-orange-500/30 blur-3xl pointer-events-none" />
          <div className="relative">
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold mb-4 leading-tight">
              Ready to try it?
            </h2>
            <p className="text-stone-300 mb-8 max-w-lg mx-auto text-base">
              Sign in with Google. Upload your first document. Ask your first
              question. It takes less than a minute.
            </p>
            <Link
              href="/auth/sign-in"
              className="inline-flex items-center gap-2 px-8 py-4 bg-white text-stone-900 rounded-xl hover:bg-stone-100 transition font-semibold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transform"
            >
              Get started — it&apos;s free
              <span>→</span>
            </Link>
          </div>
        </div>
      </MotionSection>

      {/* ────────── FOOTER ────────── */}
      <footer className="border-t border-stone-200 bg-white">
        <div className="max-w-4xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-stone-500">
          <p>🧠 PadhAI — study workspace for the next generation.</p>
          <p>
            Built by{' '}
            <a
              href="https://github.com/Aditya-cyber-hind"
              className="text-stone-700 hover:text-accent-600 underline transition"
              target="_blank"
              rel="noopener noreferrer"
            >
              Aditya Choudhary
            </a>
            {' · '}
            <a
              href="https://github.com/Aditya-cyber-hind/PadhAI"
              className="text-stone-700 hover:text-accent-600 underline transition"
              target="_blank"
              rel="noopener noreferrer"
            >
              Open source
            </a>
          </p>
        </div>
      </footer>
    </main>
  );
}