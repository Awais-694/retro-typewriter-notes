import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FONT_ORDER,
  MAX_CHARS,
  type Note,
  type PaperThemeId,
  type FontId,
  STORAGE_KEY,
  THEME_ORDER,
} from '../types/note';

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function deriveTitle(content: string): string {
  const firstLine = content
    .split('\n')
    .map((line) => line.trim())
    .find((line) => line.length > 0);
  if (!firstLine) return 'Untitled Page';
  return firstLine.length > 48 ? `${firstLine.slice(0, 48)}…` : firstLine;
}

function createBlankNote(
  theme: PaperThemeId = 'pastel-pink',
  font: FontId = 'courier-prime'
): Note {
  const now = new Date();
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    date: getTodayDateString(),
    title: 'Untitled Page',
    content: '',
    theme,
    font,
    updatedAt: now.toISOString(),
  };
}

function isValidTheme(val: unknown): val is PaperThemeId {
  return typeof val === 'string' && THEME_ORDER.includes(val as PaperThemeId);
}

function isValidFont(val: unknown): val is FontId {
  return typeof val === 'string' && FONT_ORDER.includes(val as FontId);
}

function loadStoredNotes(): Note[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Note => {
        if (!item || typeof item !== 'object') return false;
        const n = item as Record<string, unknown>;
        return (
          typeof n.id === 'string' &&
          typeof n.date === 'string' &&
          typeof n.content === 'string'
        );
      })
      .map((n) => ({
        id: n.id,
        date: n.date,
        title: typeof n.title === 'string' && n.title ? n.title : deriveTitle(n.content),
        content: n.content.slice(0, MAX_CHARS),
        theme: isValidTheme(n.theme) ? n.theme : 'pastel-pink',
        font: isValidFont(n.font) ? n.font : 'courier-prime',
        updatedAt: typeof n.updatedAt === 'string' ? n.updatedAt : new Date().toISOString(),
      }))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch {
    return [];
  }
}

export function useTypewriterNotes() {
  const [notes, setNotes] = useState<Note[]>(() => {
    const stored = loadStoredNotes();
    if (stored.length > 0) return stored;
    return [createBlankNote()];
  });

  const [activeId, setActiveId] = useState<string>(() => {
    const stored = loadStoredNotes();
    return stored.length > 0 ? stored[0].id : notes[0].id;
  });

  const [isSaving, setIsSaving] = useState(false);
  const saveTimerRef = useRef<number | null>(null);
  const latestNotesRef = useRef<Note[]>(notes);

  useEffect(() => {
    latestNotesRef.current = notes;
  }, [notes]);

  const persistNow = useCallback((notesToSave: Note[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notesToSave));
    } catch {
      // Ignore storage quota errors gracefully
    }
    setIsSaving(false);
  }, []);

  const scheduleSave = useCallback(
    (nextNotes: Note[]) => {
      setIsSaving(true);
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
      saveTimerRef.current = window.setTimeout(() => {
        persistNow(nextNotes);
        saveTimerRef.current = null;
      }, 400);
    },
    [persistNow]
  );

  // Flush pending save on page unload and clean up timer
  useEffect(() => {
    const handleUnload = () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
      persistNow(latestNotesRef.current);
    };
    window.addEventListener('beforeunload', handleUnload);
    return () => {
      window.removeEventListener('beforeunload', handleUnload);
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, [persistNow]);

  const activeNote = notes.find((n) => n.id === activeId) ?? notes[0];

  const updateActiveContent = useCallback(
    (rawContent: string) => {
      const clamped = rawContent.slice(0, MAX_CHARS);
      const nowIso = new Date().toISOString();
      setNotes((prev) => {
        const next = prev.map((note) =>
          note.id === activeNote.id
            ? {
                ...note,
                content: clamped,
                title: deriveTitle(clamped),
                updatedAt: nowIso,
              }
            : note
        );
        scheduleSave(next);
        return next;
      });
    },
    [activeNote.id, scheduleSave]
  );

  const cycleTheme = useCallback(() => {
    const currentIdx = THEME_ORDER.indexOf(activeNote.theme);
    const nextTheme = THEME_ORDER[(currentIdx + 1) % THEME_ORDER.length];
    const nowIso = new Date().toISOString();
    setNotes((prev) => {
      const next = prev.map((note) =>
        note.id === activeNote.id
          ? { ...note, theme: nextTheme, updatedAt: nowIso }
          : note
      );
      scheduleSave(next);
      return next;
    });
    return nextTheme;
  }, [activeNote.id, activeNote.theme, scheduleSave]);

  const cycleFont = useCallback(() => {
    const currentIdx = FONT_ORDER.indexOf(activeNote.font);
    const nextFont = FONT_ORDER[(currentIdx + 1) % FONT_ORDER.length];
    const nowIso = new Date().toISOString();
    setNotes((prev) => {
      const next = prev.map((note) =>
        note.id === activeNote.id
          ? { ...note, font: nextFont, updatedAt: nowIso }
          : note
      );
      scheduleSave(next);
      return next;
    });
    return nextFont;
  }, [activeNote.id, activeNote.font, scheduleSave]);

  const createNewNote = useCallback(() => {
    const fresh = createBlankNote(activeNote.theme, activeNote.font);
    setNotes((prev) => {
      const next = [fresh, ...prev];
      scheduleSave(next);
      return next;
    });
    setActiveId(fresh.id);
    return fresh;
  }, [activeNote.font, activeNote.theme, scheduleSave]);

  const selectNote = useCallback((id: string) => {
    setActiveId(id);
  }, []);

  const saveNow = useCallback(() => {
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }

    const currentNotes = latestNotesRef.current;
    const currentActive = currentNotes.find((n) => n.id === activeId) ?? currentNotes[0];

    if (!currentActive || currentActive.content.trim().length === 0) {
      persistNow(currentNotes);
      return false;
    }

    const fresh = createBlankNote(currentActive.theme, currentActive.font);
    const nextNotes = [fresh, ...currentNotes];
    setNotes(nextNotes);
    setActiveId(fresh.id);
    persistNow(nextNotes);
    return true;
  }, [activeId, persistNow]);

  const deleteNote = useCallback(
    (id: string) => {
      setNotes((prev) => {
        const remaining = prev.filter((n) => n.id !== id);
        if (remaining.length === 0) {
          const fresh = createBlankNote(activeNote.theme, activeNote.font);
          setActiveId(fresh.id);
          const next = [fresh];
          scheduleSave(next);
          return next;
        }
        if (id === activeId) {
          setActiveId(remaining[0].id);
        }
        scheduleSave(remaining);
        return remaining;
      });
    },
    [activeId, activeNote.font, activeNote.theme, scheduleSave]
  );

  return {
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
  };
}
