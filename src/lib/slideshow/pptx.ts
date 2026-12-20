import pptxgen from 'pptxgenjs';
import type { ThemeId } from './themes';

// Shape of a slide as produced by our /api/slideshow endpoint
interface SlideInput {
  type:
    | 'section'
    | 'bullets'
    | 'statement'
    | 'takeaway'
    | 'hero_metric'
    | 'cards'
    | 'split_visual'
    | 'table';
  layout?: string;
  heading?: string;
  bullets?: string[];
  statement?: string;
  sectionNumber?: string;
  sectionLabel?: string;
  takeaways?: string[];
  math?: string;
  notes?: string;
  metric?: string;
  metricLabel?: string;
  cards?: Array<{ icon: string; title: string; subtitle: string; text: string }>;
  steps?: string[];
  tableHeaders?: string[];
  tableRows?: string[][];
}

interface DeckInput {
  title: string;
  subtitle: string;
  theme: string;
  slides: SlideInput[];
}

// ─── Theme tokens ────────────────────────────────────────────

interface ThemeTokens {
  bg: string;          // slide background (hex, no #)
  text: string;        // primary text
  muted: string;       // secondary text
  accent: string;      // accent color (numbers, dots)
  cardBg: string;      // card fill
  cardBorder: string;  // card border
  tableHeaderBg: string;
  tableBorder: string;
}

function tokensFor(themeId: ThemeId): ThemeTokens {
  if (themeId === 'bold') {
    return {
      bg: '0C0A09',
      text: 'FFFFFF',
      muted: 'A8A29E',
      accent: 'F59E0B',
      cardBg: '1C1917',
      cardBorder: '292524',
      tableHeaderBg: '1C1917',
      tableBorder: '292524',
    };
  }
  if (themeId === 'editorial') {
    return {
      bg: 'FBF8F1',
      text: '1C1917',
      muted: '57534E',
      accent: 'D97706',
      cardBg: 'F5F0E3',
      cardBorder: 'E7E5E4',
      tableHeaderBg: 'EFE9DA',
      tableBorder: 'D6D3D1',
    };
  }
  // notion
  return {
    bg: 'FFFFFF',
    text: '1C1917',
    muted: '57534E',
    accent: 'D97706',
    cardBg: 'FAFAF9',
    cardBorder: 'E7E5E4',
    tableHeaderBg: 'F5F5F4',
    tableBorder: 'D6D3D1',
  };
}

// Slide dimensions: 16:9 widescreen = 13.333in × 7.5in
const W = 13.333;
const H = 7.5;
const PAD = 0.8;
const CONTENT_W = W - PAD * 2;

// ─── Main exporter ───────────────────────────────────────────

export async function buildPptx(deck: DeckInput): Promise<Blob> {
  const pptx = new pptxgen();
  pptx.layout = 'LAYOUT_WIDE'; // 13.333 × 7.5
  pptx.author = 'PadhAI';
  pptx.title = deck.title;

  const theme = tokensFor(deck.theme as ThemeId);

  // ── Slide 1: Title slide ──
  {
    const s = pptx.addSlide();
    s.background = { color: theme.bg };

    s.addText(deck.title, {
      x: PAD,
      y: 2.4,
      w: CONTENT_W,
      h: 1.6,
      fontSize: 44,
      bold: true,
      color: theme.text,
      align: 'center',
      fontFace: 'Georgia',
    });

    if (deck.subtitle) {
      s.addText(deck.subtitle, {
        x: PAD,
        y: 4.1,
        w: CONTENT_W,
        h: 0.9,
        fontSize: 20,
        color: theme.muted,
        align: 'center',
        fontFace: 'Calibri',
      });
    }

    // Accent bar
    s.addShape(pptx.ShapeType.rect, {
      x: W / 2 - 1.2,
      y: 5.3,
      w: 2.4,
      h: 0.06,
      fill: { color: theme.accent },
      line: { color: theme.accent, width: 0 },
    });

    s.addText(`${deck.slides.length} slides`, {
      x: PAD,
      y: 6.5,
      w: CONTENT_W,
      h: 0.4,
      fontSize: 11,
      color: theme.muted,
      align: 'center',
    });
  }

  // ── Content slides ──
  for (const slide of deck.slides) {
    const s = pptx.addSlide();
    s.background = { color: theme.bg };

    // Speaker notes
    if (slide.notes) {
      s.addNotes(slide.notes);
    }

    // Heading (top-left) for most types
    if (
      slide.type !== 'statement' &&
      slide.type !== 'section' &&
      slide.heading
    ) {
      s.addText(slide.heading, {
        x: PAD,
        y: 0.5,
        w: CONTENT_W,
        h: 0.7,
        fontSize: 26,
        bold: true,
        color: theme.text,
        fontFace: 'Georgia',
      });
    }

    if (slide.type === 'hero_metric') {
      s.addText(slide.metric || '', {
        x: PAD,
        y: 2.3,
        w: CONTENT_W,
        h: 2.0,
        fontSize: 100,
        bold: true,
        color: theme.accent,
        fontFace: 'Georgia',
      });
      s.addText(slide.metricLabel || '', {
        x: PAD,
        y: 4.4,
        w: CONTENT_W,
        h: 0.7,
        fontSize: 22,
        bold: true,
        color: theme.text,
      });
      if (slide.bullets && slide.bullets.length > 0) {
        s.addText(slide.bullets.join(' '), {
          x: PAD,
          y: 5.3,
          w: CONTENT_W,
          h: 1.2,
          fontSize: 15,
          color: theme.muted,
        });
      }
    }

    else if (slide.type === 'cards' && slide.cards && slide.cards.length > 0) {
      const cards = slide.cards.slice(0, 4);
      const cols = cards.length > 2 ? 2 : cards.length;
      const rows = Math.ceil(cards.length / cols);
      const gapX = 0.3;
      const gapY = 0.3;
      const top = 1.5;
      const availH = H - top - PAD;
      const cardW = (CONTENT_W - gapX * (cols - 1)) / cols;
      const cardH = (availH - gapY * (rows - 1)) / rows;

      cards.forEach((c, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = PAD + col * (cardW + gapX);
        const y = top + row * (cardH + gapY);

        s.addShape(pptx.ShapeType.rect, {
          x, y, w: cardW, h: cardH,
          fill: { color: theme.cardBg },
          line: { color: theme.cardBorder, width: 1 },
          radius: 0.15,
        } as any);

        s.addText(c.icon || '•', {
          x: x + 0.25,
          y: y + 0.2,
          w: 0.8,
          h: 0.6,
          fontSize: 26,
        });

        s.addText(c.title, {
          x: x + 0.25,
          y: y + 0.9,
          w: cardW - 0.5,
          h: 0.45,
          fontSize: 16,
          bold: true,
          color: theme.text,
          fontFace: 'Georgia',
        });

        s.addText(c.subtitle, {
          x: x + 0.25,
          y: y + 1.35,
          w: cardW - 0.5,
          h: 0.35,
          fontSize: 11,
          bold: true,
          color: theme.accent,
        });

        s.addText(c.text, {
          x: x + 0.25,
          y: y + 1.75,
          w: cardW - 0.5,
          h: cardH - 1.95,
          fontSize: 12,
          color: theme.muted,
          valign: 'top',
        });
      });
    }

    else if (slide.type === 'split_visual' && slide.steps) {
      const leftW = CONTENT_W * 0.45;
      const rightX = PAD + leftW + 0.5;
      const rightW = CONTENT_W - leftW - 0.5;

      // Left text
      if (slide.bullets && slide.bullets.length > 0) {
        s.addText(slide.bullets[0], {
          x: PAD,
          y: 2.0,
          w: leftW,
          h: 4.0,
          fontSize: 16,
          color: theme.text,
          valign: 'middle',
        });
      }

      // Right numbered steps
      const steps = slide.steps.slice(0, 5);
      const stepH = Math.min(0.9, 4.5 / steps.length);
      const startY = 2.0;
      steps.forEach((step, i) => {
        const y = startY + i * stepH;
        s.addShape(pptx.ShapeType.ellipse, {
          x: rightX,
          y: y + 0.1,
          w: 0.5,
          h: 0.5,
          fill: { color: theme.accent },
          line: { color: theme.accent, width: 0 },
        });
        s.addText(String(i + 1), {
          x: rightX,
          y: y + 0.1,
          w: 0.5,
          h: 0.5,
          fontSize: 14,
          bold: true,
          color: 'FFFFFF',
          align: 'center',
          valign: 'middle',
        });
        s.addText(step, {
          x: rightX + 0.7,
          y: y + 0.1,
          w: rightW - 0.7,
          h: 0.6,
          fontSize: 14,
          color: theme.text,
          valign: 'middle',
        });
      });
    }

    else if (slide.type === 'table' && slide.tableHeaders && slide.tableRows) {
      const headers = slide.tableHeaders;
      const rows: pptxgen.TableRow[] = [
        headers.map((h) => ({
          text: h,
          options: {
            bold: true,
            color: theme.text,
            fill: { color: theme.tableHeaderBg },
            fontSize: 14,
          },
        })),
        ...slide.tableRows.map((row) =>
          row.map((cell) => ({
            text: cell,
            options: {
              color: theme.text,
              fontSize: 13,
            },
          }))
        ),
      ];
      s.addTable(rows, {
        x: PAD,
        y: 1.6,
        w: CONTENT_W,
        colW: [CONTENT_W / 2, CONTENT_W / 2],
        border: { type: 'solid', color: theme.tableBorder, pt: 1 },
        rowH: 0.6,
      });
    }

    else if (slide.type === 'section') {
      // big number + label centered
      s.addText(slide.sectionNumber || '01', {
        x: PAD,
        y: 2.2,
        w: CONTENT_W,
        h: 1.8,
        fontSize: 90,
        bold: true,
        color: theme.accent,
        align: 'center',
        fontFace: 'Georgia',
      });
      s.addText(slide.sectionLabel || slide.heading || '', {
        x: PAD,
        y: 4.3,
        w: CONTENT_W,
        h: 1.0,
        fontSize: 28,
        bold: true,
        color: theme.text,
        align: 'center',
        fontFace: 'Georgia',
      });
    }

    else if (slide.type === 'statement') {
      const stmt = slide.statement || slide.heading || '';
      s.addText(stmt, {
        x: PAD,
        y: 2.3,
        w: CONTENT_W,
        h: 3.0,
        fontSize: 40,
        bold: true,
        color: theme.text,
        align: 'center',
        valign: 'middle',
        fontFace: 'Georgia',
      });
    }

    else if (slide.type === 'takeaway') {
      const items = slide.takeaways || [];
      const stepH = Math.min(1.0, 5.0 / Math.max(items.length, 1));
      const startY = 1.8;
      items.forEach((item, i) => {
        const y = startY + i * stepH;
        s.addShape(pptx.ShapeType.ellipse, {
          x: PAD,
          y: y + 0.15,
          w: 0.5,
          h: 0.5,
          fill: { color: theme.accent },
          line: { color: theme.accent, width: 0 },
        });
        s.addText(String(i + 1), {
          x: PAD,
          y: y + 0.15,
          w: 0.5,
          h: 0.5,
          fontSize: 14,
          bold: true,
          color: 'FFFFFF',
          align: 'center',
          valign: 'middle',
        });
        s.addText(item, {
          x: PAD + 0.75,
          y: y + 0.15,
          w: CONTENT_W - 0.75,
          h: 0.6,
          fontSize: 16,
          color: theme.text,
          valign: 'middle',
        });
      });
    }

    else if (slide.type === 'bullets') {
      const bullets = (slide.bullets || []).map((b) => ({
        text: b,
        options: { bullet: true, fontSize: 16, color: theme.text },
      }));
      if (bullets.length > 0) {
        s.addText(bullets, {
          x: PAD,
          y: 1.5,
          w: CONTENT_W,
          h: 5.0,
          valign: 'top',
          paraSpaceAfter: 10,
        });
      }
    }
  }

  // Returns a Blob (browser downloads it via URL.createObjectURL)
  const blob = (await pptx.write({ outputType: 'blob' })) as Blob;
  return blob;
}