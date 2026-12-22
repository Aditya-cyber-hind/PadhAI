'use client';

import { useState, useEffect, useRef } from 'react';
import { WebContainer } from '@webcontainer/api';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface CodeRunnerProps {
  initialCode: string;
}

let containerPromise: Promise<WebContainer> | null = null;

function getContainer(): Promise<WebContainer> {
  if (!containerPromise) {
    containerPromise = WebContainer.boot().catch((err) => {
      console.error('[CodeRunner] boot failed:', err);
      containerPromise = null;
      throw err;
    });
  }
  return containerPromise;
}

export default function CodeRunner({ initialCode }: CodeRunnerProps) {
  const [code, setCode] = useState(initialCode);
  const [output, setOutput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [isBooting, setIsBooting] = useState(true);
  const [bootError, setBootError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    const t = setTimeout(() => {
      if (mountedRef.current && isBooting) {
        setBootError('Boot timed out.');
        setIsBooting(false);
      }
    }, 15000);

    getContainer()
      .then(() => {
        if (mountedRef.current) {
          setIsBooting(false);
          clearTimeout(t);
        }
      })
      .catch((err) => {
        if (mountedRef.current) {
          setIsBooting(false);
          setBootError(String(err?.message || err));
          clearTimeout(t);
        }
      });

    return () => {
      mountedRef.current = false;
      clearTimeout(t);
    };
  }, []);

  const handleRun = async () => {
    if (isRunning || isBooting || bootError) return;
    setIsRunning(true);
    setOutput('');

    try {
      const container = await getContainer();
      await container.fs.writeFile('index.js', code);
      const process = await container.spawn('node', ['index.js']);

      process.output.pipeTo(
        new WritableStream({
          write(data) {
            if (mountedRef.current) {
              // Strip ANSI codes
              const clean = data.replace(/\x1b\[[0-9;]*m/g, '');
              setOutput((prev) => prev + clean);
            }
          },
        })
      );

      const exitCode = await process.exit;
      if (mountedRef.current) {
        setOutput((prev) => prev + `\n[Process exited with code ${exitCode}]`);
      }
    } catch (err: any) {
      if (mountedRef.current) {
        setOutput((prev) => prev + `Error: ${err?.message || err}`);
      }
    } finally {
      if (mountedRef.current) setIsRunning(false);
    }
  };

  return (
    <div className="my-4 border border-stone-200 rounded-xl overflow-hidden bg-stone-900 shadow-sm not-prose">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 bg-stone-800 border-b border-stone-700">
        <span className="text-xs font-semibold text-stone-300">JavaScript / Node.js</span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsEditing((v) => !v)}
            className="px-2 py-1 text-[11px] text-stone-400 hover:text-white transition"
          >
            {isEditing ? 'Done' : 'Edit'}
          </button>
          {bootError ? (
            <span className="text-[11px] text-red-400">⚠ Sandbox unavailable</span>
          ) : (
            <button
              onClick={handleRun}
              disabled={isRunning || isBooting}
              className="px-3 py-1 bg-accent-500 text-white text-xs font-medium rounded hover:bg-accent-600 disabled:opacity-50 transition"
            >
              {isBooting ? 'Booting...' : isRunning ? 'Running...' : '▶ Run'}
            </button>
          )}
        </div>
      </div>

      {/* Code display - syntax highlighted */}
      {isEditing ? (
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="w-full p-4 font-mono text-sm bg-stone-950 text-stone-100 focus:outline-none resize-none h-48 leading-relaxed"
          spellCheck={false}
        />
      ) : (
        <SyntaxHighlighter
          language="javascript"
          style={vscDarkPlus}
          customStyle={{ margin: 0, padding: '1rem', background: '#0C0A09', fontSize: '0.875rem' }}
        >
          {code}
        </SyntaxHighlighter>
      )}

      {/* Matrix terminal output */}
      {output && (
        <div className="p-4 bg-black border-t border-stone-700 font-mono text-sm text-emerald-400 whitespace-pre-wrap max-h-56 overflow-y-auto leading-relaxed">
          <div className="text-emerald-500 mb-1 text-xs">$ node index.js</div>
          {output}
        </div>
      )}

      {bootError && (
        <div className="px-3 py-2 bg-red-950 border-t border-red-800 text-xs text-red-400">
          ⚠ {bootError}
        </div>
      )}
    </div>
  );
}