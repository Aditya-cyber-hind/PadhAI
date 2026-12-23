'use client';

import { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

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
  const [isEditing, setIsEditing] = useState(false);
  const [editedCode, setEditedCode] = useState(code);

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
        body: JSON.stringify({ code: editedCode, language: langKey }),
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
    <div className="my-4 border border-stone-200 rounded-xl overflow-hidden bg-stone-900 shadow-sm not-prose">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 bg-stone-800 border-b border-stone-700">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-mono text-stone-300 truncate">{displayName}</span>
          <span className="text-[10px] text-stone-500">· {displayLang}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsEditing((v) => !v)}
            className="px-2 py-1 text-[11px] text-stone-400 hover:text-white transition"
          >
            {isEditing ? 'Done' : 'Edit'}
          </button>
          <button
            onClick={handleRun}
            disabled={isRunning}
            className="px-3 py-1 bg-accent-500 text-white text-xs font-medium rounded hover:bg-accent-600 disabled:opacity-50 transition"
          >
            {isRunning ? 'Running...' : '▶ Run'}
          </button>
        </div>
      </div>

      {/* Code */}
      {isEditing ? (
        <textarea
          value={editedCode}
          onChange={(e) => setEditedCode(e.target.value)}
          className="w-full p-4 font-mono text-sm bg-stone-950 text-stone-100 focus:outline-none resize-none h-48 leading-relaxed"
          spellCheck={false}
        />
      ) : (
        <SyntaxHighlighter
          language={langKey}
          style={oneDark}
          customStyle={{ margin: 0, padding: '1rem', background: '#0C0A09', fontSize: '0.875rem' }}
        >
          {editedCode}
        </SyntaxHighlighter>
      )}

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