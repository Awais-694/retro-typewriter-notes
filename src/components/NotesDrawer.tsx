import { AnimatePresence, motion } from 'framer-motion';
import { FilePlus2, Trash2, X } from 'lucide-react';
import { type Note, type PaperThemeConfig, THEMES } from '../types/note';

interface NotesDrawerProps {
  isOpen: boolean;
  notes: Note[];
  activeNoteId: string;
  theme: PaperThemeConfig;
  onClose: () => void;
  onSelectNote: (id: string) => void;
  onNewNote: () => void;
  onDeleteNote: (id: string) => void;
}

function formatDateHeading(dateStr: string): string {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function NotesDrawer({
  isOpen,
  notes,
  activeNoteId,
  theme,
  onClose,
  onSelectNote,
  onNewNote,
  onDeleteNote,
}: NotesDrawerProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="absolute inset-0 z-40 flex overflow-hidden rounded-[32px]">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
          />

          {/* Slide-over drawer */}
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="relative z-10 w-[84%] max-w-[320px] h-full flex flex-col border-r shadow-2xl"
            style={{
              backgroundColor: theme.isDark ? '#1B1B1D' : '#FAF6F0',
              borderColor: theme.divider,
              color: theme.ink,
            }}
            aria-label="Saved daily notes"
          >
            {/* Drawer header */}
            <div
              className="flex items-center justify-between px-5 pt-6 pb-4 border-b"
              style={{ borderColor: theme.divider }}
            >
              <div>
                <h2 className="text-sm font-semibold tracking-wider uppercase">
                  Daily Pages
                </h2>
                <p
                  className="text-[11px] mt-0.5"
                  style={{ color: theme.mutedInk }}
                >
                  {notes.length} {notes.length === 1 ? 'page' : 'pages'} saved locally
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close notes drawer"
                className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-black/8 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>

            {/* New page action */}
            <div className="px-4 pt-3 pb-2">
              <button
                type="button"
                onClick={() => {
                  onNewNote();
                  onClose();
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-medium tracking-wide border transition-all active:scale-[0.98] cursor-pointer"
                style={{
                  borderColor: theme.divider,
                  backgroundColor: theme.isDark
                    ? 'rgba(255,255,255,0.06)'
                    : 'rgba(0,0,0,0.04)',
                }}
              >
                <FilePlus2 className="w-4 h-4" strokeWidth={1.65} />
                New Today&apos;s Page
              </button>
            </div>

            {/* Notes list */}
            <div className="flex-1 overflow-y-auto no-scrollbar px-3 py-2 space-y-2">
              {notes.map((note) => {
                const isActive = note.id === activeNoteId;
                const noteTheme = THEMES[note.theme] ?? THEMES['pastel-pink'];
                const words = note.content.trim()
                  ? note.content.trim().split(/\s+/).length
                  : 0;

                return (
                  <div
                    key={note.id}
                    className={`group relative flex items-start gap-3 p-3 rounded-2xl border transition-all cursor-pointer ${
                      isActive ? 'shadow-sm' : 'hover:bg-black/5'
                    }`}
                    style={{
                      borderColor: isActive ? theme.ink : theme.divider,
                      backgroundColor: isActive
                        ? theme.isDark
                          ? 'rgba(255,255,255,0.08)'
                          : 'rgba(0,0,0,0.05)'
                        : 'transparent',
                    }}
                    onClick={() => {
                      onSelectNote(note.id);
                      onClose();
                    }}
                  >
                    {/* Theme swatch dot */}
                    <span
                      className="mt-1.5 w-2.5 h-2.5 rounded-full flex-shrink-0 border border-black/20"
                      style={{ backgroundColor: noteTheme.bg }}
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="text-[10px] uppercase tracking-[0.12em]"
                          style={{ color: theme.mutedInk }}
                        >
                          {formatDateHeading(note.date)}
                        </span>
                      </div>
                      <p
                        dir="auto"
                        className={`text-sm font-medium truncate mt-0.5 ${
                          /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/.test(
                            note.title || ''
                          )
                            ? 'font-urdu-nastaliq leading-loose'
                            : ''
                        }`}
                      >
                        {note.title || 'Untitled Page'}
                      </p>
                      <p
                        className="text-[11px] mt-1"
                        style={{ color: theme.mutedInk }}
                      >
                        {note.content.length.toLocaleString()} chars · {words}{' '}
                        {words === 1 ? 'word' : 'words'}
                      </p>
                    </div>

                    {notes.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Delete note ${note.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteNote(note.id);
                        }}
                        className="opacity-60 hover:opacity-100 p-1.5 rounded-full hover:bg-red-500/15 hover:text-red-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.65} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
