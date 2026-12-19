'use client';

import { useState } from 'react';

export default function PodcastPanel({ notebookId }: { notebookId: string }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ script: string; audioUrl: string } | null>(null);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch('/api/podcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notebookId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 max-w-2xl mx-auto space-y-4">
      <div>
        <h1 className="font-display text-xl font-bold mb-1">🎙️ AI Podcast</h1>
        <p className="text-sm text-stone-500">
          Turn this notebook into a 2-minute podcast discussing your sources.
        </p>
      </div>

      <button
        onClick={handleGenerate}
        disabled={loading}
        className="px-4 py-2 bg-accent-500 text-white rounded-lg disabled:opacity-40 font-medium"
      >
        {loading ? 'Generating podcast...' : 'Generate Podcast'}
      </button>

      {error && <p className="text-red-600 text-sm">{error}</p>}

      {result && (
        <div className="space-y-4">
          <div>
            <h2 className="font-semibold mb-2">🎧 Listen</h2>
            <audio controls src={result.audioUrl} className="w-full" />
          </div>
          <div>
            <h2 className="font-semibold mb-2">📜 Script</h2>
            <pre className="bg-stone-100 p-3 rounded text-xs whitespace-pre-wrap">{result.script}</pre>
          </div>
        </div>
      )}
    </div>
  );
}