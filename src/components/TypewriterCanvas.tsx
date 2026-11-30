import { useEffect, useMemo, useRef } from 'react';
import { FONTS, type FontId, MAX_CHARS, type PaperThemeConfig } from '../types/note';
import { soundEngine } from '../utils/soundEngine';

interface TypewriterCanvasProps {
  content: string;
  theme: PaperThemeConfig;
  fontId: FontId;
  onChange: (value: string) => void;
  onKeystroke: (kind: 'char' | 'space' | 'backspace' | 'enter') => void;
}

const URDU_ARABIC_REGEX = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;

export function TypewriterCanvas({
  content,
  theme,
  fontId,
  onChange,
  onKeystroke,
}: TypewriterCanvasProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const handledInKeyDownRef = useRef<boolean>(false);

  const isUrdu = useMemo(() => URDU_ARABIC_REGEX.test(content), [content]);
  const fontClass = isUrdu ? 'font-urdu-nastaliq' : FONTS[fontId].className;

  // Auto-scroll paper upward smoothly as the user types
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: 'smooth',
    });
  }, [content]);

  // Keep textarea height synced with content so the blinking cursor sits right at the end
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = `${ta.scrollHeight}px`;
  }, [content, fontId, isUrdu]);

  const handlePaperClick = () => {
    soundEngine.unlock();
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Enter') {
      handledInKeyDownRef.current = true;
      onKeystroke('enter');
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
      handledInKeyDownRef.current = true;
      onKeystroke('backspace');
    } else if (e.key === ' ') {
      handledInKeyDownRef.current = true;
      onKeystroke('space');
    } else if (e.key.length === 1) {
      handledInKeyDownRef.current = true;
      onKeystroke('char');
    } else {
      // Mobile virtual keyboards often report e.key === 'Unidentified'; handle in onChange
      handledInKeyDownRef.current = false;
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const nextValue = e.target.value.slice(0, MAX_CHARS);
    const prevValue = content;

    if (!handledInKeyDownRef.current && nextValue !== prevValue) {
      if (nextValue.length < prevValue.length) {
        onKeystroke('backspace');
      } else if (nextValue.endsWith('\n')) {
        onKeystroke('enter');
      } else if (nextValue.endsWith(' ')) {
        onKeystroke('space');
      } else {
        onKeystroke('char');
      }
    }
    handledInKeyDownRef.current = false;
    onChange(nextValue);
  };

  const textStyleClass = isUrdu
    ? 'text-[19px] leading-[2.35] text-right'
    : 'text-[17px] leading-[1.75] tracking-[0.01em] text-left';

  return (
    <div
      ref={scrollContainerRef}
      onClick={handlePaperClick}
      onTouchStart={() => soundEngine.unlock()}
      className="relative flex-1 min-h-0 overflow-y-auto no-scrollbar px-6 pt-6 pb-4 flex flex-col justify-end cursor-text"
    >
      {/* Top spacer pushes initial text down near the carriage bar, then scrolls up */}
      <div className="min-h-[24px] flex-shrink-0" />

      <div className={`relative w-full ${fontClass}`} dir={isUrdu ? 'rtl' : 'ltr'}>
        {/* Visual mirror with blinking underscore cursor (_) and no placeholder */}
        <div
          aria-hidden="true"
          className={`whitespace-pre-wrap break-words pointer-events-none select-none min-h-[2.2em] ${textStyleClass}`}
          style={{ color: theme.ink }}
        >
          {content.length === 0 ? (
            <span style={{ color: theme.mutedInk }}>Start typing...</span>
          ) : (
            <span>{content}</span>
          )}
          <span
            className="cursor-blink inline-block font-bold mx-[1px]"
            style={{ color: theme.ink }}
          >
            _
          </span>
        </div>

        {/* Transparent interactive textarea overlaid for native keyboard & visible | caret */}
        <textarea
          ref={textareaRef}
          value={content}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            soundEngine.unlock();
            window.scrollTo(0, 0);
          }}
          dir={isUrdu ? 'rtl' : 'ltr'}
          maxLength={MAX_CHARS}
          spellCheck={false}
          aria-label="Daily typewriter note"
          style={{ caretColor: theme.ink }}
          className={`absolute inset-0 w-full h-full resize-none overflow-hidden bg-transparent text-transparent focus:outline-none selection:bg-black/15 ${textStyleClass}`}
        />
      </div>
    </div>
  );
}
