import { useCallback, useState } from 'react';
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
          typeof n.content === 'string' &&
          n.content.trim().length > 0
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

function persistNotes(notesToSave: Note[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notesToSave));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function useTypewriterNotes() {
  const [notes, setNotes] = useState<Note[]>(() => loadStoredNotes());
  const [draft, setDraft] = useState<Note>(() => {
    const stored = loadStoredNotes();
    const lastTheme = stored[0]?.theme ?? 'pastel-pink';
    const lastFont = stored[0]?.font ?? 'courier-prime';
    return createBlankNote(lastTheme, lastFont);
  });

  const updateActiveContent = useCallback((rawContent: string) => {
    const clamped = rawContent.slice(0, MAX_CHARS);
    const nowIso = new Date().toISOString();
    setDraft((prev) => ({
      ...prev,
      content: clamped,
      title: deriveTitle(clamped),
      updatedAt: nowIso,
    }));
  }, []);

  const cycleTheme = useCallback(() => {
    const currentIdx = THEME_ORDER.indexOf(draft.theme);
    const nextTheme = THEME_ORDER[(currentIdx + 1) % THEME_ORDER.length];
    setDraft((prev) => ({
      ...prev,
      theme: nextTheme,
      updatedAt: new Date().toISOString(),
    }));
    return nextTheme;
  }, [draft.theme]);

  const cycleFont = useCallback(() => {
    const currentIdx = FONT_ORDER.indexOf(draft.font);
    const nextFont = FONT_ORDER[(currentIdx + 1) % FONT_ORDER.length];
    setDraft((prev) => ({
      ...prev,
      font: nextFont,
      updatedAt: new Date().toISOString(),
    }));
    return nextFont;
  }, [draft.font]);

  const createNewNote = useCallback(() => {
    const fresh = createBlankNote(draft.theme, draft.font);
    setDraft(fresh);
    return fresh;
  }, [draft.font, draft.theme]);

  const selectNote = useCallback(
    (id: string) => {
      const found = notes.find((n) => n.id === id);
      if (found) {
        setDraft(found);
      }
    },
    [notes]
  );

  // Save only happens when the user explicitly clicks the Save button
  const saveNow = useCallback(() => {
    if (draft.content.trim().length === 0) {
      return false;
    }

    const nowIso = new Date().toISOString();
    const noteToSave: Note = {
      ...draft,
      title: deriveTitle(draft.content),
      updatedAt: nowIso,
    };

    setNotes((prev) => {
      const exists = prev.some((n) => n.id === noteToSave.id);
      const next = exists
        ? prev
            .map((n) => (n.id === noteToSave.id ? noteToSave : n))
            .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        : [noteToSave, ...prev];
      persistNotes(next);
      return next;
    });

    // Clear canvas to a fresh page after saving
    setDraft(createBlankNote(draft.theme, draft.font));
    return true;
  }, [draft]);

  const deleteNote = useCallback(
    (id: string) => {
      if (id === draft.id) {
        setDraft(createBlankNote(draft.theme, draft.font));
      }
      setNotes((prev) => {
        const next = prev.filter((n) => n.id !== id);
        if (next.length !== prev.length) {
          persistNotes(next);
        }
        return next;
      });
    },
    [draft.font, draft.id, draft.theme]
  );

  const hasUnsavedChanges = draft.content.trim().length > 0;

  return {
    notes,
    activeNote: draft,
    isSaving: hasUnsavedChanges,
    updateActiveContent,
    cycleTheme,
    cycleFont,
    createNewNote,
    selectNote,
    saveNow,
    deleteNote,
  };
}
