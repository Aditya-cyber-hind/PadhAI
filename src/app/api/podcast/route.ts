import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth/server';
import { generateText } from 'ai';
import { groq, PADHAI_MODEL } from '@/lib/llm';
import { retrieveChunks } from '@/lib/rag/retrieve';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const { data: session } = await auth.getSession();
  const userId = session?.user?.id;
  if (!userId) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { notebookId } = await req.json();
    if (!notebookId) return Response.json({ error: 'notebookId required' }, { status: 400 });

    // 1. Retrieve the most relevant chunks from the notebook
    const chunks = await retrieveChunks(
      'most important concepts and key ideas for a podcast summary',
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

    // 2. Generate a two-host podcast script
    const scriptPrompt = `You are a podcast producer. Write a 2-minute, two-host podcast script discussing the following study material.

Rules:
- Host A is a curious student asking questions.
- Host B is an expert explaining the concepts clearly.
- Keep it conversational and educational.
- Use natural language, no stage directions.
- Format strictly as:
  Host A: [line]
  Host B: [line]

Material:
${contextText.slice(0, 6000)}`;

    const { text: script } = await generateText({
      model: groq(PADHAI_MODEL),
      prompt: scriptPrompt,
      maxRetries: 1,
    });

    // 3. Convert script to audio via ElevenLabs
    const elevenKey = process.env.ELEVEN_LABS_API_KEY;
    if (!elevenKey) {
      return Response.json({ error: 'ELEVEN_LABS_API_KEY missing from environment' }, { status: 500 });
    }

    // Single voice for now. We will split for two voices in the next iteration.
    const voiceId = 'CwhRBWXzGAHq8TQ4Fs17'; // Roger (free-tier default voice)

    const ttsRes = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: 'POST',
      headers: {
        'xi-api-key': elevenKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text: script }),
    });

    if (!ttsRes.ok) {
      const err = await ttsRes.text();
      throw new Error(`ElevenLabs failed: ${err}`);
    }

    const audioBuffer = await ttsRes.arrayBuffer();
    const audioBase64 = Buffer.from(audioBuffer).toString('base64');
    const audioUrl = `data:audio/mpeg;base64,${audioBase64}`;

    return Response.json({ script, audioUrl });
  } catch (err: any) {
    console.error('[podcast]', err);
    return Response.json({ error: err.message || 'Failed' }, { status: 500 });
  }
}