import {
  Check,
  FilePlus2,
  Palette,
  Save,
  Trash2,
  Type,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { FONTS, type FontId, type PaperThemeConfig } from '../types/note';

interface FloatingToolbarProps {
  theme: PaperThemeConfig;
  fontId: FontId;
  soundEnabled: boolean;
  justSaved: boolean;
  onCycleTheme: () => void;
  onCycleFont: () => void;
  onToggleSound: () => void;
  onSaveNow: () => void;
  onNewNote: () => void;
  onRequestDelete: () => void;
}

export function FloatingToolbar({
  theme,
  fontId,
  soundEnabled,
  justSaved,
  onCycleTheme,
  onCycleFont,
  onToggleSound,
  onSaveNow,
  onNewNote,
  onRequestDelete,
}: FloatingToolbarProps) {
  const fontLabel = FONTS[fontId].label;

  return (
    <div className="relative z-20 flex flex-col items-center pb-5 pt-2 px-4">
      {/* Subtle active font & theme indicator */}
      <div
        className="mb-2 text-[10px] uppercase tracking-[0.18em] opacity-55 select-none"
        style={{ color: theme.ink }}
      >
        {theme.label} · {fontLabel}
      </div>

      {/* Sleek pill-shaped translucent toolbar */}
      <nav
        aria-label="Typewriter controls"
        className="flex items-center gap-1.5 px-3 py-2 rounded-full backdrop-blur-md border transition-colors duration-300"
        style={{
          backgroundColor: theme.toolbarBg,
          borderColor: theme.toolbarBorder,
          boxShadow: theme.isDark
            ? '0 10px 28px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.08)'
            : '0 10px 28px rgba(0, 0, 0, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.65)',
        }}
      >
        {/* 1. Paper Theme Switcher */}
        <button
          type="button"
          onClick={onCycleTheme}
          title={`Paper theme: ${theme.label} (tap to switch)`}
          aria-label={`Switch paper theme, current ${theme.label}`}
          className="relative flex items-center justify-center w-10 h-10 rounded-full transition-all duration-150 hover:bg-black/8 active:scale-90 cursor-pointer"
          style={{ color: theme.ink }}
        >
          <Palette className="w-[18px] h-[18px]" strokeWidth={1.6} />
          <span
            className="absolute bottom-1.5 right-1.5 w-2 h-2 rounded-full border"
            style={{
              backgroundColor: theme.bg,
              borderColor: theme.ink,
            }}
          />
        </button>

        {/* 2. Font Switcher */}
        <button
          type="button"
          onClick={onCycleFont}
          title={`Font: ${fontLabel} (tap to switch)`}
          aria-label={`Switch font, current ${fontLabel}`}
          className="flex items-center justify-center w-10 h-10 rounded-full transition-all duration-150 hover:bg-black/8 active:scale-90 cursor-pointer"
          style={{ color: theme.ink }}
        >
          <Type className="w-[18px] h-[18px]" strokeWidth={1.6} />
        </button>

        {/* 3. Typewriter Sound Toggle */}
        <button
          type="button"
          onClick={onToggleSound}
          title={soundEnabled ? 'Typewriter sound: On' : 'Typewriter sound: Off'}
          aria-label={soundEnabled ? 'Mute typewriter sound' : 'Enable typewriter sound'}
          className="flex items-center justify-center w-10 h-10 rounded-full transition-all duration-150 hover:bg-black/8 active:scale-90 cursor-pointer"
          style={{ color: theme.ink }}
        >
          {soundEnabled ? (
            <Volume2 className="w-[18px] h-[18px]" strokeWidth={1.6} />
          ) : (
            <VolumeX className="w-[18px] h-[18px] opacity-55" strokeWidth={1.6} />
          )}
        </button>

        <div
          className="w-px h-5 mx-0.5"
          style={{ backgroundColor: theme.divider }}
        />

        {/* 4. Save Note Now */}
        <button
          type="button"
          onClick={onSaveNow}
          title="Save Note"
          aria-label="Save current note"
          className="flex items-center justify-center w-10 h-10 rounded-full transition-all duration-150 hover:bg-black/8 active:scale-90 cursor-pointer"
          style={{ color: justSaved ? '#15803D' : theme.ink }}
        >
          {justSaved ? (
            <Check className="w-[18px] h-[18px]" strokeWidth={2} />
          ) : (
            <Save className="w-[18px] h-[18px]" strokeWidth={1.6} />
          )}
        </button>

        {/* 5. New Note / Today's Page */}
        <button
          type="button"
          onClick={onNewNote}
          title="New Note / Today's Page"
          aria-label="Create new note for today"
          className="flex items-center justify-center w-10 h-10 rounded-full transition-all duration-150 hover:bg-black/8 active:scale-90 cursor-pointer"
          style={{ color: theme.ink }}
        >
          <FilePlus2 className="w-[18px] h-[18px]" strokeWidth={1.6} />
        </button>

        {/* 6. Delete / Clear Page */}
        <button
          type="button"
          onClick={onRequestDelete}
          title="Delete / Clear Page"
          aria-label="Delete or clear current page"
          className="flex items-center justify-center w-10 h-10 rounded-full transition-all duration-150 hover:bg-red-500/12 hover:text-red-700 active:scale-90 cursor-pointer"
          style={{ color: theme.ink }}
        >
          <Trash2 className="w-[18px] h-[18px]" strokeWidth={1.6} />
        </button>
      </nav>
    </div>
  );
}
