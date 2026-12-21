'use client';

import { useState, useEffect, useRef } from 'react';
import { WebContainer } from '@webcontainer/api';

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
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    const t = setTimeout(() => {
      if (mountedRef.current && isBooting) {
        setBootError('Boot timed out. Your browser may not support WebContainers.');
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRun = async () => {
    if (isRunning || isBooting || bootError) return;
    setIsRunning(true);
    setOutput('Running...\n');

    try {
      const container = await getContainer();
      await container.fs.writeFile('index.js', code);
      const process = await container.spawn('node', ['index.js']);

      process.output.pipeTo(
        new WritableStream({
          write(data) {
            if (mountedRef.current) {
              setOutput((prev) => prev + data);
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
        setOutput((prev) => prev + `\nError: ${err?.message || err}`);
      }
    } finally {
      if (mountedRef.current) setIsRunning(false);
    }
  };

  return (
    <div className="my-4 border border-stone-200 rounded-xl overflow-hidden bg-white shadow-sm not-prose">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 bg-stone-50 border-b border-stone-200">
        <span className="text-xs font-semibold text-stone-600">JavaScript / Node.js</span>
        {bootError ? (
          <span className="text-[11px] text-red-600">⚠ Sandbox unavailable</span>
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

      {/* Code editor */}
      <textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        className="w-full p-4 font-mono text-sm bg-stone-950 text-emerald-300 focus:outline-none resize-none h-48 leading-relaxed"
        spellCheck={false}
      />

      {/* Boot error */}
      {bootError && (
        <div className="px-3 py-2 bg-red-50 border-t border-red-200 text-xs text-red-700">
          ⚠ {bootError}
        </div>
      )}

      {/* Output */}
      {output && (
        <div className="p-3 bg-black text-emerald-400 font-mono text-xs whitespace-pre-wrap max-h-40 overflow-y-auto border-t border-stone-700">
          {output}
        </div>
      )}
    </div>
  );
}