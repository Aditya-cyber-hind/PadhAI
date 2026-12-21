'use client';

import { useState, useEffect, useRef } from 'react';
import { WebContainer } from '@webcontainer/api';

interface CodeRunnerProps {
  initialCode: string;
}

// Module-level singleton — only ONE boot ever happens per page
let containerPromise: Promise<WebContainer> | null = null;

function getContainer(): Promise<WebContainer> {
  if (!containerPromise) {
    containerPromise = WebContainer.boot().catch((err) => {
      console.error('[CodeRunner] WebContainer boot failed:', err);
      containerPromise = null; // allow retry on next call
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
    getContainer()
      .then(() => {
        if (mountedRef.current) setIsBooting(false);
      })
      .catch((err) => {
        if (mountedRef.current) {
          setIsBooting(false);
          setBootError(String(err?.message || err));
        }
      });
    return () => {
      mountedRef.current = false;
    };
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

  if (bootError) {
    return (
      <div className="my-4 border border-stone-200 rounded-xl overflow-hidden bg-white shadow-sm not-prose">
        <div className="px-3 py-2 bg-stone-50 border-b border-stone-200">
          <span className="text-xs font-semibold text-stone-600">JavaScript / Node.js</span>
        </div>
        <div className="p-3 text-xs text-red-600 bg-red-50">
          ⚠ Code execution unavailable: {bootError}
        </div>
      </div>
    );
  }

  return (
    <div className="my-4 border border-stone-200 rounded-xl overflow-hidden bg-white shadow-sm not-prose">
      <div className="flex items-center justify-between px-3 py-2 bg-stone-50 border-b border-stone-200">
        <span className="text-xs font-semibold text-stone-600">JavaScript / Node.js</span>
        <button
          onClick={handleRun}
          disabled={isRunning || isBooting}
          className="px-3 py-1 bg-accent-500 text-white text-xs font-medium rounded hover:bg-accent-600 disabled:opacity-50 transition"
        >
          {isBooting ? 'Booting Sandbox...' : isRunning ? 'Running...' : '▶ Run Code'}
        </button>
      </div>

      <textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        className="w-full p-3 font-mono text-sm text-stone-800 bg-stone-900 text-stone-100 focus:outline-none resize-none h-40"
        spellCheck={false}
      />

      {output && (
        <div className="p-3 bg-black text-green-400 font-mono text-xs whitespace-pre-wrap max-h-40 overflow-y-auto border-t border-stone-700">
          {output}
        </div>
      )}
    </div>
  );
}