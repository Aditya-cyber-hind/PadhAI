import { NextRequest } from 'next/server';
import { generateObject } from 'ai';
import { z } from 'zod';
import { auth } from '@/lib/auth/server';
import { groq, PADHAI_FALLBACK_MODEL, truncateSources } from '@/lib/groq';
import { retrieveChunks } from '@/lib/rag/retrieve';
import { checkAndGetUsage, logUsage } from '@/lib/usage/db';
import {
  getSlideshow,
  replaceSlideshow,
  clearSlideshow,
} from '@/lib/slideshow/db';
import { DEFAULT_THEME, THEMES, type ThemeId } from '@/lib/slideshow/themes';

export const maxDuration = 60;

const SlideSchema = z.object({
  type: z.enum(['section', 'bullets', 'statement', 'takeaway', 'hero_metric', 'cards', 'split_visual', 'table']),
  layout: z.enum([
    'list', 'two-column', 'icon-grid', 'flow',
    'number-hero', 'split', 'badge',
    'hero', 'left', 'underlined',
    'numbered', 'checklist', 'icons',
    'metric', 'card-grid', 'visual-split', 'data-table',
  ]).describe('Pick the layout that fits the content.'),
  heading: z.string().describe('Short heading — 2-6 words'),
  bullets: z.array(z.string()).min(0).max(6).describe('For "bullets" type: 2-6 points. Empty array for other types.'),
  statement: z.string().describe('For "statement" type: one sentence. Empty string for other types.'),
  sectionNumber: z.string().describe('For "section" type: a number or short word like "01". Empty string for other types.'),
  sectionLabel: z.string().describe('For "section" type: the section name. Empty string for other types.'),
  takeaways: z.array(z.string()).min(0).max(4).describe('For "takeaway" type: 2-4 short lines. Empty array for other types.'),
  math: z.string().describe('Optional $...$ formula. Use empty string "" if none.'),
  notes: z.string().describe('1-2 sentences of speaker notes.'),
  metric: z.string().optional().describe('For "hero_metric": big number or short phrase'),
  metricLabel: z.string().optional().describe('For "hero_metric": short label under metric'),
  cards: z.array(z.object({
    icon: z.string(),
    title: z.string(),
    subtitle: z.string(),
    text: z.string(),
  })).optional().describe('For "cards": array of 2-4 objects'),
  steps: z.array(z.string()).optional().describe('For "split_visual": 2-4 steps for the right side'),
  tableHeaders: z.array(z.string()).length(2).optional().describe('For "table": 2 column headers'),
  tableRows: z.array(z.array(z.string()).length(2)).optional().describe('For "table": rows'),
});

const SlideshowSchema = z.object({
  title: z.string().describe('Deck title — 3-8 words'),
  subtitle: z.string().describe('One-line subtitle'),
  slides: z.array(SlideSchema).min(4).max(20),
});

const COUNT_MAP: Record<string, number> = {
  brief: 6,
  standard: 10,
  detailed: 15,
  full: 20,
};

export async function GET(req: NextRequest) {
  try {
    const { data: session } = await auth.getSession();
    if (!session?.user?.id) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const notebookId = req.nextUrl.searchParams.get('notebookId');
    if (!notebookId) {
      return Response.json({ error: 'notebookId required' }, { status: 400 });
    }

    const deck = await getSlideshow(notebookId, session.user.id);
    return Response.json({ slideshow: deck });
  } catch (error) {
    console.error('[slideshow GET]', error);
    return Response.json({ error: 'Failed to load slideshow' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { data: session } = await auth.getSession();
    const userId = session?.user?.id;
    if (!userId) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const usage = await checkAndGetUsage(userId);
    if (!usage.ok) {
      return Response.json(
        { error: `Daily limit reached. Resets in 24 hours.`, usage },
        { status: 429 }
      );
    }

    const {
      sources,
      notebookId,
      count = 'standard',
      theme = DEFAULT_THEME,
    }: {
      sources?: string;
      notebookId?: string;
      count?: string;
      theme?: string;
    } = await req.json();

    if (!notebookId) {
      return Response.json({ error: 'notebookId required' }, { status: 400 });
    }

    const safeTheme: ThemeId = (THEMES.some((t) => t.id === theme)
      ? theme
      : DEFAULT_THEME) as ThemeId;

    const numSlides = COUNT_MAP[count] ?? COUNT_MAP.standard;

    let contextText = '';

    if (notebookId) {
      try {
        const chunks = await retrieveChunks(
          `main topics, sections, key ideas, and structure`,
          notebookId,
          [],
          15
        );
        const relevant = chunks.filter((c) => c.similarity > 0.2);
        if (relevant.length > 0) {
          contextText = relevant.map((c) => c.content).join('\n\n---\n\n');
          console.log(`[slideshow] retrieved ${relevant.length} chunks`);
        }
      } catch (err) {
        console.error('[slideshow] vector retrieval failed:', err);
      }
    }

    if (!contextText && sources) {
      contextText = truncateSources(sources, 5000);
    }

    if (!contextText || contextText.trim().length < 800) {
      return Response.json(
        {
          error:
            'Your sources are too short to build a slideshow. Add a longer document, upload another PDF, or paste more text — then try again.',
        },
        { status: 400 }
      );
    }

    const safeSources = truncateSources(contextText, 5000);

    console.log(`[slideshow] generating ${numSlides} slides (theme: ${safeTheme})`);

    const { object, usage: genUsage } = await generateObject({
      model: groq(PADHAI_FALLBACK_MODEL),
      schema: SlideshowSchema,
      maxOutputTokens: 3072,
      providerOptions: {
        groq: { reasoning_effort: 'low' },
      },
      prompt: `You are designing an infographic-style presentation deck with ${numSlides} slides from the source below.

**CRITICAL REQUIREMENT:** You MUST use **at least 3 DIFFERENT slide types** in the deck. Using only old types (bullets, section, statement, takeaway) is NOT acceptable. You MUST include:

- At least 1 slide of type "hero_metric" (if any number or short phrase appears in the source)
- At least 1 slide of type "cards" (if there are 2-4 related concepts)
- At least 1 slide of type "table" OR "split_visual"

**EXACT SHAPES FOR NEW TYPES (use these, verbatim structure):**

TYPE "hero_metric" — for statistics, dates, big concepts:
{
  "type": "hero_metric",
  "layout": "metric",
  "heading": "The Voter Base",
  "metric": "968 Million",
  "metricLabel": "Eligible Voters (2024)",
  "bullets": ["Largest democratic exercise in global history."],
  "statement": "",
  "sectionNumber": "",
  "sectionLabel": "",
  "takeaways": [],
  "math": "",
  "notes": "One sentence of speaker notes."
}

TYPE "cards" — for 2-4 related concepts in a grid:
{
  "type": "cards",
  "layout": "card-grid",
  "heading": "Four Factors of Production",
  "cards": [
    { "icon": "🌾", "title": "Land", "subtitle": "Reward: Rent", "text": "Free gifts of nature including fields and forests." },
    { "icon": "💪", "title": "Labor", "subtitle": "Reward: Wages", "text": "Physical and mental effort by humans." },
    { "icon": "🏭", "title": "Capital", "subtitle": "Reward: Interest", "text": "Man-made assets like machinery and tools." },
    { "icon": "💡", "title": "Entrepreneurship", "subtitle": "Reward: Profit", "text": "Innovators who organize other factors." }
  ],
  "bullets": [],
  "statement": "",
  "sectionNumber": "",
  "sectionLabel": "",
  "takeaways": [],
  "math": "",
  "notes": "One sentence of speaker notes."
}

TYPE "table" — for 2-column comparisons:
{
  "type": "table",
  "layout": "data-table",
  "heading": "Lok Sabha vs Rajya Sabha",
  "tableHeaders": ["Lok Sabha", "Rajya Sabha"],
  "tableRows": [
    ["543 elected members", "245 members"],
    ["5-year term", "Permanent body"],
    ["Speaker presides", "Vice President presides"]
  ],
  "bullets": [],
  "statement": "",
  "sectionNumber": "",
  "sectionLabel": "",
  "takeaways": [],
  "math": "",
  "notes": "One sentence of speaker notes."
}

TYPE "split_visual" — text on left, steps on right:
{
  "type": "split_visual",
  "layout": "visual-split",
  "heading": "How a Bill Becomes Law",
  "bullets": ["A bill must pass through both houses of Parliament before becoming law."],
  "steps": ["Introduction in Lok Sabha", "Committee review", "Both houses vote", "President's assent"],
  "statement": "",
  "sectionNumber": "",
  "sectionLabel": "",
  "takeaways": [],
  "math": "",
  "notes": "One sentence of speaker notes."
}

**OLD TYPES (you may still use 1-3 of these for variety):**

- "section": break deck into parts (layout: number-hero | split | badge)
- "bullets": text points (layout: list | two-column | icon-grid | flow)
- "statement": one big idea (layout: hero | left | underlined)
- "takeaway": closing summary, use ONCE as 2nd-to-last slide (layout: numbered | checklist | icons)

**A 10-slide deck MUST look like this:**
1. "statement" (opening)
2. "section" (introduce section 1)
3. "bullets" (explain)
4. "hero_metric" (big number from the source)
5. "section" (introduce section 2)
6. "cards" (2-4 concepts in a grid)
7. "table" (2-column comparison)
8. "split_visual" (process/flow)
9. "takeaway" (closing)
10. "bullets" (next steps)

**RULES:**
- Every slide has "heading" (2-6 words) and "notes" (1-2 sentences).
- For fields not used in a type, use "" for strings and [] for arrays. DO NOT omit them.
- ONLY use facts from the source.
- The "metric" field must contain ONLY a number or short phrase (e.g. "968 Million", "1966", "Article 326"). NOT a sentence.
- "cards" array must have 2-4 objects. Each object must have all 4 keys: icon, title, subtitle, text.
- "tableRows" must have 2-5 rows. Each row must have exactly 2 cells.
- "steps" array must have 2-4 items.

**SOURCE:**
${safeSources}
**END SOURCE**`,
    });

    try {
      await logUsage(
        userId,
        PADHAI_FALLBACK_MODEL,
        genUsage?.totalTokens ?? 1000,
        'slideshow'
      );
    } catch (err) {
      console.error('[slideshow] usage log failed:', err);
    }

    await replaceSlideshow(
      notebookId,
      userId,
      object.title,
      object.subtitle,
      object.slides,
      safeTheme
    );

    const deck = await getSlideshow(notebookId, userId);
    return Response.json({ slideshow: deck });
  } catch (error: any) {
    const status = error?.statusCode ?? error?.lastError?.statusCode;
    if (status === 429) {
      return Response.json(
        { error: 'Rate limit reached. Try again in a few minutes.' },
        { status: 429 }
      );
    }
    console.error('[slideshow POST] error:', error);
    return Response.json({ error: 'Failed to generate slideshow' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { data: session } = await auth.getSession();
    if (!session?.user?.id) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const notebookId = req.nextUrl.searchParams.get('notebookId');
    if (!notebookId) {
      return Response.json({ error: 'notebookId required' }, { status: 400 });
    }

    await clearSlideshow(notebookId, session.user.id);
    return Response.json({ success: true });
  } catch (error) {
    console.error('[slideshow DELETE]', error);
    return Response.json({ error: 'Failed to clear slideshow' }, { status: 500 });
  }
}