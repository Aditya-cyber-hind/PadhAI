'use client';

export interface SourceItem {
  name: string;
  method?: string;
  charCount?: number;
}

interface Props {
  sources: SourceItem[];
  selected: string[];
  onChange: (selected: string[]) => void;
  disabled?: boolean;
}

const METHOD_ICON: Record<string, string> = {
  web: '🌐',
  youtube: '🎥',
  ocr: '🔍',
  audio: '🎙️',
  text: '📄',
  pdf: '📄',
};

export default function SourceSelector({
  sources,
  selected,
  onChange,
  disabled,
}: Props) {
  const allSelected = selected.length === 0;
  const noneSelected = selected.length === 1 && selected[0] === '__none__';

  const toggle = (name: string) => {
    if (selected.length === 0) {
      // Currently all selected → deselect this one
      onChange(sources.map((s) => s.name).filter((n) => n !== name));
      return;
    }
    if (selected.includes(name)) {
      onChange(selected.filter((n) => n !== name));
    } else {
      const next = [...selected, name];
      onChange(next);
    }
  };

  const selectAll = () => onChange([]);
  const deselectAll = () => onChange(['__none__']);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-stone-600">
          Sources to include
        </label>
        {sources.length > 1 && (
          <button
            type="button"
            onClick={allSelected ? deselectAll : selectAll}
            disabled={disabled}
            className="text-[11px] text-accent-600 hover:text-accent-700 font-medium disabled:opacity-40"
          >
            {allSelected ? 'Deselect all' : 'Select all'}
          </button>
        )}
      </div>

      <div className="max-h-32 overflow-y-auto space-y-1 bg-stone-50 border border-stone-200 rounded-lg p-2">
        {sources.map((src) => {
          const isSelected =
            selected.length === 0 || selected.includes(src.name);
          const icon = METHOD_ICON[src.method || 'text'] || '📄';
          return (
            <label
              key={src.name}
              className="flex items-center gap-2 py-1 px-1 rounded hover:bg-stone-100 cursor-pointer text-xs transition"
            >
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => toggle(src.name)}
                disabled={disabled}
                className="accent-accent-500 w-3.5 h-3.5 flex-shrink-0"
              />
              <span className="flex-shrink-0">{icon}</span>
              <span className="flex-1 truncate text-stone-700" title={src.name}>
                {src.name}
              </span>
              {src.charCount !== undefined && (
                <span className="text-[10px] text-stone-400 flex-shrink-0">
                  {src.charCount.toLocaleString()}c
                </span>
              )}
            </label>
          );
        })}
      </div>

      {noneSelected && selected.length > 0 && (
        <p className="text-[11px] text-amber-600">
          ⚠ No sources selected — will fall back to all
        </p>
      )}
    </div>
  );
}