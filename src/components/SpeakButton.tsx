'use client';

import { useState, useEffect } from 'react';

interface Props {
  text: string;
}

export default function SpeakButton({ text }: Props) {
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    if (typeof window !== 'undefined' && !('speechSynthesis' in window)) {
      setSupported(false);
    }
  }, []);

  const handleSpeak = () => {
    if (!supported) return;

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    // Strip markdown syntax and citations for cleaner speech
    const cleanText = text
      .replace(/\[(\d+)\]/g, '') // remove citation markers
      .replace(/\*\*(.+?)\*\*/g, '$1') // bold
      .replace(/\*(.+?)\*/g, '$1') // italic
      .replace(/`(.+?)`/g, '$1') // inline code
      .replace(/```[\s\S]*?```/g, ' code block omitted ') // fenced code blocks
      .replace(/^#{1,6}\s+/gm, '') // headings
      .replace(/^\s*[-*+]\s+/gm, '') // list markers
      .replace(/^\s*\d+\.\s+/gm, '') // numbered list markers
      .replace(/\n\n+/g, '. ') // paragraph breaks to pauses
      .replace(/\n/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.lang = 'en-US';

    utterance.onend = () => {
      setSpeaking(false);
    };

    utterance.onerror = (err) => {
      console.error('[speak] error:', err);
      setSpeaking(false);
    };

    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
  };

  if (!supported) return null;

  return (
    <button
      onClick={handleSpeak}
      className="inline-flex items-center gap-1 text-[10px] font-medium text-stone-400 hover:text-accent-600 transition-colors px-1.5 py-0.5 rounded hover:bg-stone-50"
      title={speaking ? 'Stop speaking' : 'Read aloud'}
    >
      <span>{speaking ? '⏹' : '🔊'}</span>
      <span>{speaking ? 'Stop' : 'Speak'}</span>
    </button>
  );
}