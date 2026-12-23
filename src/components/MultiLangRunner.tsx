'use client';

import { useState } from 'react';

interface Props {
  code: string;
  language: string;
  filename?: string | null;
}

const LANG_DISPLAY: Record<string, string> = {
  python: 'Python',
  py: 'Python',
  java: 'Java',
  c: 'C',
  cpp: 'C++',
  'c++': 'C++',
  go: 'Go',
  rust: 'Rust',
  ruby: 'Ruby',
  php: 'PHP',
  kotlin: 'Kotlin',
  lua: 'Lua',
  bash: 'Bash',
  sh: 'Bash',
  sql: 'SQL',
  r: 'R',
  swift: 'Swift',
  dart: 'Dart',
};

export default function MultiLangRunner({ code, language, filename }: Props) {
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [isRunning, setIsRunning] = useState(false);

  const langKey = language.toLowerCase();
  const displayLang = LANG_DISPLAY[langKey] || language;
  const displayName = filename || `main.${langKey}`;

  const handleRun = async () => {
    if (isRunning) return;
    setIsRunning(true);
    setOutput('');
    setError('');

    try {
      const res = await fetch('/api/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, language: langKey }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Execution failed');
        return;
      }
      setOutput(data.output || '');
      if (data.error) setError(data.error);
      if (data.output === '' && !data.error) {
        setOutput(`[Process exited with code ${data.exitCode}]`);
      }
    } catch {
      setError('Network error — could not reach the runner.');
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="border border-stone-200 rounded-xl overflow-hidden bg-stone-900 shadow-sm not-prose">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 bg-stone-800 border-b border-stone-700">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-mono text-stone-300 truncate">{displayName}</span>
          <span className="text-[10px] text-stone-500">· {displayLang}</span>
        </div>
        <button
          onClick={handleRun}
          disabled={isRunning}
          className="px-3 py-1 bg-accent-500 text-white text-xs font-medium rounded hover:bg-accent-600 disabled:opacity-50 transition"
        >
          {isRunning ? 'Running...' : '▶ Run'}
        </button>
      </div>

      {/* Output */}
      {(output || error) && (
        <div className="p-4 bg-black border-t border-stone-700 font-mono text-sm whitespace-pre-wrap max-h-56 overflow-y-auto leading-relaxed">
          <div className="text-emerald-500 mb-1 text-xs">
            $ run {displayName}
          </div>
          {output && <span className="text-emerald-400">{output}</span>}
          {error && <span className="text-red-400">{error}</span>}
        </div>
      )}
    </div>
  );
}