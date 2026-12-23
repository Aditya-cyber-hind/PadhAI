import { NextRequest } from 'next/server';

export const maxDuration = 60;

// Map markdown fence languages → OnlineCompiler.io compiler ids
const COMPILER_MAP: Record<string, string> = {
  python: 'python-3.14',
  py: 'python-3.14',
  javascript: 'nodejs-24',
  js: 'nodejs-24',
  typescript: 'typescript-deno',
  ts: 'typescript-deno',
  c: 'gcc-15',
  cpp: 'g++-15',
  'c++': 'g++-15',
  java: 'openjdk-25',
  csharp: 'dotnet-csharp-10',
  cs: 'dotnet-csharp-10',
  go: 'go-1.26',
  rust: 'rust-1.93',
  rs: 'rust-1.93',
  ruby: 'ruby-4.0',
  rb: 'ruby-4.0',
  php: 'php-8.5',
  kotlin: 'kotlin-2.4',
  kt: 'kotlin-2.4',
  lua: 'lua-5.5',
  bash: 'bash-5.2',
  sh: 'bash-5.2',
  sql: 'sqlite-3',
  sqlite: 'sqlite-3',
  r: 'r-4.6',
  swift: 'swift-6.4',
  dart: 'dart-3.13',
  scala: 'scala-3.10',
  perl: 'perl-5.44',
  julia: 'julia-1.13',
  haskell: 'haskell-9.12',
  elixir: 'elixir-1.20',
  erlang: 'erlang-29',
  clojure: 'clojure-1.12',
  groovy: 'groovy-6.0',
  zig: 'zig-0.17',
  nim: 'nim-2.2',
  crystal: 'crystal-1.22',
  ocaml: 'ocaml-5.4',
  racket: 'racket-9.3',
  powershell: 'powershell-7.6',
  octave: 'octave-11',
  fortran: 'gfortran-15',
};

export async function POST(req: NextRequest) {
  const key = process.env.ONLINECOMPILER_API_KEY;
  if (!key) {
    return Response.json({ error: 'ONLINECOMPILER_API_KEY not configured' }, { status: 500 });
  }

  let body: { code?: string; language?: string; input?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { code, language, input } = body;
  if (!code || typeof code !== 'string') {
    return Response.json({ error: 'code is required' }, { status: 400 });
  }

  const langKey = (language || '').toLowerCase();
  const compiler = COMPILER_MAP[langKey];
  if (!compiler) {
    return Response.json(
      { error: `Unsupported language: ${language}. Try python, js, java, c, cpp, go, rust...` },
      { status: 400 }
    );
  }

  try {
    const res = await fetch('https://api.onlinecompiler.io/api/run-code-sync/', {
      method: 'POST',
      headers: {
        Authorization: key,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        compiler,
        code,
        input: input || '',
      }),
    });

    if (res.status === 429) {
      return Response.json(
        { error: 'Rate limit reached. Try again in a minute.' },
        { status: 429 }
      );
    }

    const data = await res.json();
    return Response.json({
      output: data.output || '',
      error: data.error || '',
      exitCode: data.exit_code ?? 0,
      status: data.status || 'success',
      time: data.time || '0',
      memory: data.memory || '0',
    });
  } catch (err) {
    console.error('[run] failed:', err);
    return Response.json({ error: 'Code execution failed' }, { status: 502 });
  }
}