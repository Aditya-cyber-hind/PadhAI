'use client';

import { useState, useEffect, useRef } from 'react';
import { WebContainer } from '@webcontainer/api';

interface CodeRunnerProps {
  initialCode: string;
}

export default function CodeRunner({ initialCode }: CodeRunnerProps) {
  const [code, setCode] = useState(initialCode);
  const [output, setOutput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [isBooting, setIsBooting] = useState(true);
  const containerRef = useRef<WebContainer | null>(null);
  const terminalRef = useRef<any>(null);

  // Boot WebContainer once on mount
  useEffect(() => {
    let mounted = true;
    async function boot() {
      try {
        const container = await WebContainer.boot();
        if (!mounted) return;
        containerRef.current = container;
        setIsBooting(false);
      } catch (err) {
        console.error('Failed to boot WebContainer:', err);
        setOutput('Failed to initialize sandbox. Please refresh.');
      }
    }
    boot();
    return () => { mounted = false; };
  }, []);

  const handleRun = async () => {
    if (!containerRef.current || isRunning) return;
    setIsRunning(true);
    setOutput('Running...\n');

    try {
      // 1. Write the file
      await containerRef.current.fs.writeFile('index.js', code);

      // 2. Spawn the process
      const process = await containerRef.current.spawn('node', ['index.js']);

      // 3. Stream output
      process.output.pipeTo(new WritableStream({
        write(data) {
          setOutput((prev) => prev + data);
        },
      }));

      // 4. Wait for exit
      const exitCode = await process.exit;
      setOutput((prev) => prev + `\n[Process exited with code ${exitCode}]`);
    } catch (err) {
      setOutput((prev) => prev + `\nError: ${err}`);
    } finally {
      setIsRunning(false);
    }
  };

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