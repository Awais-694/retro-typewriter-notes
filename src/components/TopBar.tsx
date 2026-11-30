import { ArrowLeft, Share } from 'lucide-react';
import { MAX_CHARS, type PaperThemeConfig } from '../types/note';

interface TopBarProps {
  theme: PaperThemeConfig;
  charCount: number;
  dateLabel: string;
  isSaving: boolean;
  onOpenDrawer: () => void;
  onExportShare: () => void;
}

export function TopBar({
  theme,
  charCount,
  dateLabel,
  isSaving,
  onOpenDrawer,
  onExportShare,
}: TopBarProps) {
  const formattedCount = `${charCount.toLocaleString()} / ${MAX_CHARS.toLocaleString()}`;
  const isNearLimit = charCount >= MAX_CHARS - 150;

  return (
    <header className="relative z-20 flex items-center justify-between px-5 pt-5 pb-3">
      {/* Top-left: Back arrow to open saved notes drawer + subtle date stamp */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenDrawer}
          aria-label="Open saved daily notes"
          title="All Daily Notes"
          className="group flex items-center justify-center w-9 h-9 rounded-full transition-colors duration-200 hover:bg-black/8 active:scale-95 cursor-pointer"
          style={{ color: theme.ink }}
        >
          <ArrowLeft
            className="w-5 h-5 transition-transform duration-200 group-hover:-translate-x-0.5"
            strokeWidth={1.65}
          />
        </button>

        <div className="flex items-center gap-1.5">
          <span
            className="text-[11px] uppercase tracking-[0.16em] font-medium opacity-75"
            style={{ color: theme.ink }}
          >
            {dateLabel}
          </span>
          <span
            title={isSaving ? 'Saving...' : 'Saved locally'}
            className={`w-1.5 h-1.5 rounded-full transition-opacity duration-300 ${
              isSaving ? 'opacity-90 animate-pulse' : 'opacity-30'
            }`}
            style={{ backgroundColor: theme.ink }}
          />
        </div>
      </div>

      {/* Top-right: Live character counter + minimal share/export icon */}
      <div className="flex items-center gap-2.5">
        <span
          className="text-xs tabular-nums tracking-wide transition-colors duration-200"
          style={{
            color: isNearLimit ? '#B91C1C' : theme.mutedInk,
          }}
        >
          {formattedCount}
        </span>

        <button
          type="button"
          onClick={onExportShare}
          aria-label="Share or export note"
          title="Share / Export Note"
          className="flex items-center justify-center w-9 h-9 rounded-full transition-colors duration-200 hover:bg-black/8 active:scale-95 cursor-pointer"
          style={{ color: theme.ink }}
        >
          <Share className="w-[18px] h-[18px]" strokeWidth={1.65} />
        </button>
      </div>
    </header>
  );
}
