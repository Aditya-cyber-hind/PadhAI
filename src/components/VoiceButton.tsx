'use client';

import { useState, useEffect, useRef } from 'react';

interface Props {
  onTranscript: (text: string) => void;
  disabled?: boolean;
}

export default function VoiceButton({ onTranscript, disabled }: Props) {
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(true);
  const [error, setError] = useState('');
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      if (finalTranscript.trim()) {
        onTranscript(finalTranscript.trim());
      }
    };

    recognition.onerror = (event: any) => {
      console.error('[voice] recognition error:', event.error);
      if (event.error === 'not-allowed') {
        setError('Microphone permission denied');
      } else if (event.error === 'no-speech') {
        setError('No speech detected — try again');
      } else {
        setError(`Error: ${event.error}`);
      }
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.stop();
      } catch {}
    };
  }, [onTranscript]);

  const toggleListening = () => {
    if (!supported || disabled) return;
    const recognition = recognitionRef.current;
    if (!recognition) return;

    setError('');

    if (listening) {
      try {
        recognition.stop();
      } catch {}
      setListening(false);
    } else {
      try {
        recognition.start();
        setListening(true);
      } catch (err) {
        console.error('[voice] start failed:', err);
        setError('Could not start microphone');
      }
    }
  };

  if (!supported) {
    return (
      <div
        className="flex-shrink-0 w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg border border-stone-200 bg-stone-50 text-stone-300 cursor-not-allowed mb-0.5"
        title="Voice input not supported in this browser (try Chrome)"
      >
        🎤
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggleListening}
        disabled={disabled}
        className={`flex-shrink-0 w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg border text-base transition mb-0.5 ${
          listening
            ? 'bg-red-500 border-red-500 text-white animate-pulse'
            : 'bg-white border-stone-300 hover:border-accent-300'
        } disabled:opacity-40`}
        title={listening ? 'Stop listening' : 'Voice input'}
      >
        {listening ? '⏹' : '🎤'}
      </button>
      {error && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 rounded bg-stone-900 text-white text-[10px] whitespace-nowrap z-10">
          {error}
        </div>
      )}
    </div>
  );
}