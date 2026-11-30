import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Clock, FilePlus2, Search, Trash2, X } from 'lucide-react';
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

const URDU_ARABIC_REGEX = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;

function formatDateMeta(note: Note): {
  dateLabel: string;
  timeLabel: string;
  searchable: string;
} {
  const parts = note.date.split('-').map(Number);
  const dateObj =
    parts.length === 3 && !parts.some(Number.isNaN)
      ? new Date(parts[0], parts[1] - 1, parts[2])
      : new Date(note.updatedAt);

  const dateLabel = dateObj.toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const fullMonth = dateObj.toLocaleDateString(undefined, { month: 'long' });
  const updated = new Date(note.updatedAt);
  const timeLabel = Number.isNaN(updated.getTime())
    ? ''
    : updated.toLocaleTimeString(undefined, {
        hour: 'numeric',
        minute: '2-digit',
      });

  const searchable = `${note.date} ${dateLabel} ${fullMonth} ${timeLabel}`.toLowerCase();
  return { dateLabel, timeLabel, searchable };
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
  const [query, setQuery] = useState('');

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter((note) => {
      const meta = formatDateMeta(note);
      return (
        note.title.toLowerCase().includes(q) ||
        note.content.toLowerCase().includes(q) ||
        meta.searchable.includes(q)
      );
    });
  }, [notes, query]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="absolute inset-0 z-50 flex overflow-hidden sm:rounded-[32px]">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
          />

          {/* Slide-over drawer (unclipped, full height) */}
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="relative z-10 w-[86%] max-w-[330px] h-full flex flex-col border-r shadow-2xl"
            style={{
              backgroundColor: theme.isDark ? '#1B1B1D' : '#FAF6F0',
              borderColor: theme.divider,
              color: theme.ink,
            }}
            aria-label="Saved daily notes"
          >
            {/* Drawer header */}
            <div
              className="flex items-center justify-between px-5 pt-5 pb-3.5 border-b"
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

            {/* Search bar (by text, day, month, or time) */}
            <div className="px-4 pt-3 pb-1">
              <div
                className="flex items-center gap-2 px-3 py-2 rounded-xl border"
                style={{
                  borderColor: theme.divider,
                  backgroundColor: theme.isDark
                    ? 'rgba(255,255,255,0.05)'
                    : 'rgba(0,0,0,0.035)',
                }}
              >
                <Search
                  className="w-3.5 h-3.5 flex-shrink-0 opacity-60"
                  strokeWidth={1.75}
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search text, date, month, time..."
                  aria-label="Search saved notes by text, date, month, or time"
                  className="w-full bg-transparent text-xs focus:outline-none placeholder:opacity-55"
                  style={{ color: theme.ink }}
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="p-0.5 rounded-full hover:bg-black/10 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5 opacity-60" />
                  </button>
                )}
              </div>
            </div>

            {/* New page action */}
            <div className="px-4 pt-2 pb-2">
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
              {notes.length === 0 ? (
                <div
                  className="text-center py-10 px-4 text-xs leading-relaxed"
                  style={{ color: theme.mutedInk }}
                >
                  No saved pages yet. Type something and tap the Save button to store it here.
                </div>
              ) : filteredNotes.length === 0 ? (
                <div
                  className="text-center py-10 px-4 text-xs"
                  style={{ color: theme.mutedInk }}
                >
                  No pages match &ldquo;{query}&rdquo;
                </div>
              ) : (
                filteredNotes.map((note) => {
                  const isActive = note.id === activeNoteId;
                  const noteTheme = THEMES[note.theme] ?? THEMES['pastel-pink'];
                  const words = note.content.trim()
                    ? note.content.trim().split(/\s+/).length
                    : 0;
                  const isUrduTitle = URDU_ARABIC_REGEX.test(note.title || '');
                  const { dateLabel, timeLabel } = formatDateMeta(note);

                  return (
                    <div
                      key={note.id}
                      className={`group relative flex items-start gap-2.5 p-3 rounded-2xl border transition-all cursor-pointer ${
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
                        {/* Highlighted Date, Month & Time badge */}
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold tracking-wide"
                            style={{
                              backgroundColor: noteTheme.bg,
                              color: noteTheme.ink,
                            }}
                          >
                            <Calendar className="w-2.5 h-2.5" strokeWidth={2} />
                            {dateLabel}
                          </span>
                          {timeLabel && (
                            <span
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-medium"
                              style={{
                                backgroundColor: theme.isDark
                                  ? 'rgba(255,255,255,0.08)'
                                  : 'rgba(0,0,0,0.06)',
                                color: theme.ink,
                              }}
                            >
                              <Clock className="w-2.5 h-2.5 opacity-70" strokeWidth={2} />
                              {timeLabel}
                            </span>
                          )}
                        </div>

                        <p
                          dir="auto"
                          className={`text-sm font-medium truncate mt-1.5 ${
                            isUrduTitle ? 'font-urdu-nastaliq leading-loose' : ''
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
                    </div>
                  );
                })
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
