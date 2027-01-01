'use client';

import { TextGenerateEffect } from '@/components/ui/text-generate-effect';
import AmberHighlight from '@/components/AmberHighlight';

export default function HeroHeadline({ dark = false }: { dark?: boolean }) {
  return (
    <h1
      className={`font-display text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.1] mb-6 ${
        dark ? 'text-stone-50' : 'text-stone-900'
      }`}
    >
      <span className={dark ? 'text-stone-50' : 'text-stone-900'}>
        <TextGenerateEffect
          words="Turn any document into a"
          className={`inline font-display text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.1] !mt-0 ${
            dark ? 'text-stone-50' : 'text-stone-900'
          }`}
          duration={0.4}
          filter={true}
        />
      </span>{' '}
      <AmberHighlight>study workspace</AmberHighlight>.
    </h1>
  );
}