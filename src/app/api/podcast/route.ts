import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth/server';
import { generateText } from 'ai';
import { groq, PADHAI_MODEL } from '@/lib/llm';
import { retrieveChunks } from '@/lib/rag/retrieve';

export const maxDuration = 60;

// ElevenLabs Roger voice (free-tier default)
const VOICE_ID = 'CwhRBWXzGAHq8TQ4Fs17';

export async function POST(req: NextRequest) {
  const { data: session } = await auth.getSession();
  const userId = session?.user?.id;
  if (!userId) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { notebookId } = await req.json();
    if (!notebookId) return Response.json({ error: 'notebookId required' }, { status: 400 });

    // 1. Retrieve the most relevant chunks from the notebook
    const chunks = await retrieveChunks(
      'most important concepts and key ideas for a short study summary',
      notebookId,
      [],
      15
    );
    const contextText = chunks.map((c) => c.content).join('\n\n---\n\n');

    if (!contextText || contextText.length < 200) {
      return Response.json(
        { error: 'Not enough source content to generate a podcast. Upload more material first.' },
        { status: 400 }
      );
    }

    // 2. Generate a short, natural podcast script (NO host labels, ≤90 seconds)
    const scriptPrompt = `Write a natural, conversational podcast-style explanation of the study material below.

STRICT RULES:
- Length: MAXIMUM 220 words. This is a hard limit. Aim for 180-200 words.
- Style: One voice speaking naturally, as if explaining the concepts to a friend.
- Do NOT use speaker labels like "Host A:", "Host B:", "Speaker 1:", or "Narrator:". Just write flowing prose.
- Do NOT include stage directions, brackets, or audio cues.
- Do NOT include a title, intro greeting, or outro signoff.
- Start directly with the substance.
- Use short, punchy sentences. Vary sentence length for rhythm.
- Sound like a smart tutor explaining the material, not like a formal essay.

Material:
${contextText.slice(0, 5000)}`;

    const { text: script } = await generateText({
      model: groq(PADHAI_MODEL),
      prompt: scriptPrompt,
      maxRetries: 1,
    });

    // Hard cap: if the model somehow overshoots, truncate to last full sentence under ~1,400 chars
    let finalScript = script.trim();
    if (finalScript.length > 1400) {
      const cut = finalScript.slice(0, 1400);
      const lastPeriod = Math.max(cut.lastIndexOf('.'), cut.lastIndexOf('!'), cut.lastIndexOf('?'));
      finalScript = lastPeriod > 1000 ? cut.slice(0, lastPeriod + 1) : cut + '…';
    }

    // 3. Convert script to audio via ElevenLabs
    const elevenKey = process.env.ELEVEN_LABS_API_KEY;
    if (!elevenKey) {
      return Response.json({ error: 'ELEVEN_LABS_API_KEY missing from environment' }, { status: 500 });
    }

    const ttsRes = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
      method: 'POST',
      headers: {
        'xi-api-key': elevenKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: finalScript,
        model_id: 'eleven_turbo_v2_5', // Fast, cheap, and available on free tier
      }),
    });

    if (!ttsRes.ok) {
      const err = await ttsRes.text();
      throw new Error(`ElevenLabs failed: ${err}`);
    }

    const audioBuffer = await ttsRes.arrayBuffer();
    const audioBase64 = Buffer.from(audioBuffer).toString('base64');
    const audioUrl = `data:audio/mpeg;base64,${audioBase64}`;

    return Response.json({
      script: finalScript,
      audioUrl,
    });
  } catch (err: any) {
    console.error('[podcast]', err);
    return Response.json({ error: err.message || 'Failed' }, { status: 500 });
  }
}