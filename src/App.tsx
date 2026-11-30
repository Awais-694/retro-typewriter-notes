import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CarriageBar } from './components/CarriageBar';
import { ConfirmModal } from './components/ConfirmModal';
import { FloatingToolbar } from './components/FloatingToolbar';
import { NotesDrawer } from './components/NotesDrawer';
import { TopBar } from './components/TopBar';
import { TypewriterCanvas } from './components/TypewriterCanvas';
import { useTypewriterNotes } from './hooks/useTypewriterNotes';
import { THEMES } from './types/note';
import { soundEngine } from './utils/soundEngine';

function formatShortDate(dateStr: string): string {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function App() {
  const {
    notes,
    activeNote,
    isSaving,
    updateActiveContent,
    cycleTheme,
    cycleFont,
    createNewNote,
    selectNote,
    saveNow,
    deleteNote,
  } = useTypewriterNotes();

  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [keystrokeTick, setKeystrokeTick] = useState<number>(0);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState<boolean>(false);
  const [justSaved, setJustSaved] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [viewportHeight, setViewportHeight] = useState<number | null>(() =>
    typeof window !== 'undefined' ? (window.visualViewport?.height ?? window.innerHeight) : null
  );

  // Keep layout locked to visualViewport height so mobile keyboard never hides TopBar or paper top
  useEffect(() => {
    const vv = window.visualViewport;
    const syncHeight = () => {
      const nextHeight = vv ? vv.height : window.innerHeight;
      setViewportHeight(nextHeight);
      if (window.scrollY !== 0 || window.scrollX !== 0) {
        window.scrollTo(0, 0);
      }
    };

    syncHeight();
    vv?.addEventListener('resize', syncHeight);
    vv?.addEventListener('scroll', syncHeight);
    window.addEventListener('resize', syncHeight);
    return () => {
      vv?.removeEventListener('resize', syncHeight);
      vv?.removeEventListener('scroll', syncHeight);
      window.removeEventListener('resize', syncHeight);
    };
  }, []);

  const theme = THEMES[activeNote.theme] ?? THEMES['pastel-pink'];

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2200);
  }, []);

  // Compute carriage horizontal progress from current last line length (0..1)
  const lineProgress = useMemo(() => {
    const lines = activeNote.content.split('\n');
    const currentLine = lines[lines.length - 1] ?? '';
    return Math.min(currentLine.length / 42, 1);
  }, [activeNote.content]);

  const handleKeystroke = useCallback(
    (kind: 'char' | 'space' | 'backspace' | 'enter') => {
      setKeystrokeTick((t) => t + 1);
      if (!soundEnabled) return;
      if (kind === 'enter') {
        soundEngine.playCarriageReturn();
      } else {
        soundEngine.playKeystroke(kind);
      }
    },
    [soundEnabled]
  );

  const handleCycleTheme = useCallback(() => {
    const next = cycleTheme();
    if (soundEnabled) soundEngine.playPaperFeed();
    showToast(`Paper: ${THEMES[next].label}`);
  }, [cycleTheme, showToast, soundEnabled]);

  const handleCycleFont = useCallback(() => {
    cycleFont();
    if (soundEnabled) soundEngine.playKeystroke('char');
  }, [cycleFont, soundEnabled]);

  const handleNewNote = useCallback(() => {
    createNewNote();
    if (soundEnabled) soundEngine.playPaperFeed();
    showToast("Fresh page loaded");
  }, [createNewNote, showToast, soundEnabled]);

  const handleSaveNow = useCallback(() => {
    const saved = saveNow();
    if (!saved) {
      showToast('Page is empty');
      return;
    }
    if (soundEnabled) soundEngine.playCarriageReturn();
    setJustSaved(true);
    const nowLabel = new Date().toLocaleString(undefined, {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    });
    showToast(`Saved · ${nowLabel}`);
    window.setTimeout(() => setJustSaved(false), 1400);
  }, [saveNow, showToast, soundEnabled]);

  const handleConfirmDelete = useCallback(() => {
    deleteNote(activeNote.id);
    setDeleteModalOpen(false);
    if (soundEnabled) soundEngine.playPaperFeed();
    showToast('Page cleared');
  }, [activeNote.id, deleteNote, showToast, soundEnabled]);

  const handleExportShare = useCallback(async () => {
    const text = activeNote.content.trim();
    if (!text) {
      showToast('Nothing to export yet');
      return;
    }

    if (navigator.share) {
      try {
        await navigator.share({
          title: activeNote.title || `Note ${activeNote.date}`,
          text,
        });
        return;
      } catch {
        // Fallback to download/clipboard if user cancelled or share failed
      }
    }

    try {
      await navigator.clipboard.writeText(text);
      showToast('Copied note to clipboard');
    } catch {
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `typewriter-${activeNote.date}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Downloaded .txt note');
    }
  }, [activeNote.content, activeNote.date, activeNote.title, showToast]);

  return (
    <div
      className="fixed inset-x-0 top-0 w-full bg-[#0D0D0D] flex items-center justify-center p-0 sm:p-4 overflow-hidden"
      style={{ height: viewportHeight ? `${viewportHeight}px` : '100dvh' }}
    >
      {/* Mobile-first centered container */}
      <main className="relative w-full max-w-md h-full sm:h-[min(860px,94%)] flex flex-col overflow-hidden">
        {/* Top Bar sits in the dark frame above the rolled paper (like reference) */}
        <TopBar
          charCount={activeNote.content.length}
          dateLabel={formatShortDate(activeNote.date)}
          isSaving={isSaving}
          onOpenDrawer={() => setDrawerOpen(true)}
          onExportShare={handleExportShare}
        />

        {/* Skeuomorphic Hanging / Rolled Paper Card */}
        <div
          className="relative flex-1 min-h-0 flex flex-col overflow-hidden mt-4 sm:mt-8 mx-2.5 sm:mx-1.5 rounded-tl-[76px_200px] rounded-tr-[76px_200px] rounded-b-[28px] sm:rounded-b-[32px] transition-colors duration-300"
          style={{
            backgroundColor: theme.bg,
            boxShadow: theme.isDark
              ? 'inset 0 12px 28px rgba(0,0,0,0.58), inset 0 -18px 36px rgba(0,0,0,0.55), 0 -8px 28px rgba(0,0,0,0.65), 0 24px 60px rgba(0,0,0,0.85)'
              : 'inset 0 12px 24px rgba(0,0,0,0.18), inset 0 -14px 30px rgba(0,0,0,0.12), 0 -6px 24px rgba(0,0,0,0.42), 0 24px 60px rgba(0,0,0,0.75)',
          }}
        >
          {/* Top paper-scroll curl highlight & shadow */}
          <div
            aria-hidden="true"
            className="paper-scroll-top pointer-events-none absolute inset-x-0 top-0 h-20 z-20"
          />

          {/* Paper grain texture overlay */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-10 ${
              theme.isDark ? 'paper-grain-dark' : 'paper-grain'
            }`}
          />

          {/* Typewriter Writing Area (scrolls upward above carriage bar) */}
          <TypewriterCanvas
            content={activeNote.content}
            theme={theme}
            fontId={activeNote.font}
            onChange={updateActiveContent}
            onKeystroke={handleKeystroke}
          />

          {/* Signature Metallic Carriage Bar */}
          <CarriageBar
            theme={theme}
            keystrokeTick={keystrokeTick}
            lineProgress={lineProgress}
          />

          {/* Bottom Paper Margin & Floating Toolbar */}
          <div
            className="relative z-20 pt-2"
            style={{
              background: theme.isDark
                ? 'linear-gradient(180deg, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0.28) 100%)'
                : 'linear-gradient(180deg, rgba(0,0,0,0.03) 0%, rgba(0,0,0,0.08) 100%)',
            }}
          >
            <FloatingToolbar
              theme={theme}
              fontId={activeNote.font}
              soundEnabled={soundEnabled}
              justSaved={justSaved}
              onCycleTheme={handleCycleTheme}
              onCycleFont={handleCycleFont}
              onToggleSound={() => setSoundEnabled((s) => !s)}
              onSaveNow={handleSaveNow}
              onNewNote={handleNewNote}
              onRequestDelete={() => setDeleteModalOpen(true)}
            />
          </div>

          {/* Subtle Toast */}
          <AnimatePresence>
            {toastMessage && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="pointer-events-none absolute bottom-24 left-1/2 -translate-x-1/2 z-50 px-3.5 py-1.5 rounded-full text-[11px] font-medium tracking-wide bg-black/80 text-white shadow-lg backdrop-blur-sm whitespace-nowrap"
              >
                {toastMessage}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Slide-over Daily Notes Archive Drawer (outside curved paper so never clipped) */}
        <NotesDrawer
          isOpen={drawerOpen}
          notes={notes}
          activeNoteId={activeNote.id}
          theme={theme}
          onClose={() => setDrawerOpen(false)}
          onSelectNote={selectNote}
          onNewNote={handleNewNote}
          onDeleteNote={deleteNote}
        />

        {/* Delete / Clear Confirmation Modal */}
        <ConfirmModal
          isOpen={deleteModalOpen}
          theme={theme}
          title={notes.length > 1 ? 'Delete this page?' : 'Clear this page?'}
          description={
            notes.length > 1
              ? 'This daily page will be permanently removed from local storage.'
              : 'All text on this page will be cleared.'
          }
          confirmLabel={notes.length > 1 ? 'Delete Page' : 'Clear Page'}
          onCancel={() => setDeleteModalOpen(false)}
          onConfirm={handleConfirmDelete}
        />
      </main>
    </div>
  );
}

export default App;
