import { motion } from 'framer-motion';
import type { PaperThemeConfig } from '../types/note';

interface CarriageBarProps {
  theme: PaperThemeConfig;
  keystrokeTick: number;
  lineProgress: number; // 0 to 1 based on current line length
}

export function CarriageBar({
  theme,
  keystrokeTick,
  lineProgress,
}: CarriageBarProps) {
  // Subtle horizontal carriage travel (-18px to +18px) + micro-vibration on keystroke
  const travelX = (lineProgress - 0.5) * 32;
  const jitterY = keystrokeTick % 2 === 0 ? 0.6 : -0.6;

  return (
    <div
      className="relative z-20 flex items-center justify-center py-3 select-none"
      aria-hidden="true"
    >
      {/* Left metallic end-cap */}
      <div className="metallic-endcap h-5 w-2.5 rounded-l-md border-r border-black/60 -mr-0.5 z-10" />

      {/* Horizontal dark metallic rod */}
      <div className="metallic-rod relative h-3 flex-1 rounded-sm flex items-center justify-center overflow-visible">
        {/* Subtle ruler ticks on the metallic bar */}
        <div
          className="absolute inset-x-4 top-0.5 h-1 opacity-25 pointer-events-none"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(255,255,255,0.65) 0px, rgba(255,255,255,0.65) 1px, transparent 1px, transparent 10px)',
          }}
        />

        {/* Center 3D pill-shaped carriage slider matching active paper theme */}
        <motion.div
          key={keystrokeTick}
          initial={{
            x: travelX + (keystrokeTick > 0 ? (keystrokeTick % 2 === 0 ? 1.5 : -1.5) : 0),
            y: keystrokeTick > 0 ? jitterY : 0,
            scale: keystrokeTick > 0 ? 1.02 : 1,
          }}
          animate={{
            x: travelX,
            y: 0,
            scale: 1,
          }}
          transition={{
            type: 'spring',
            stiffness: 650,
            damping: 26,
            mass: 0.45,
          }}
          className="relative flex items-center justify-center gap-2 px-5 h-7 rounded-full border transition-colors duration-300"
          style={{
            backgroundColor: theme.carriageBg,
            borderColor: theme.isDark
              ? 'rgba(255, 255, 255, 0.2)'
              : 'rgba(20, 20, 20, 0.25)',
            boxShadow: theme.isDark
              ? 'inset 0 1px 2px rgba(255,255,255,0.22), inset 0 -2px 4px rgba(0,0,0,0.6), 0 6px 14px rgba(0,0,0,0.65), 0 2px 4px rgba(0,0,0,0.45)'
              : 'inset 0 1.5px 2px rgba(255,255,255,0.65), inset 0 -2px 4px rgba(0,0,0,0.18), 0 6px 14px rgba(0,0,0,0.34), 0 2px 4px rgba(0,0,0,0.22)',
          }}
        >
          {/* Three small horizontal dots (• • •) */}
          {[0, 1, 2].map((dot) => (
            <span
              key={dot}
              className="w-1.5 h-1.5 rounded-full transition-colors duration-300"
              style={{
                backgroundColor: theme.carriageDot,
                boxShadow: theme.isDark
                  ? '0 1px 1px rgba(0,0,0,0.8)'
                  : '0 1px 0 rgba(255,255,255,0.45)',
              }}
            />
          ))}
        </motion.div>
      </div>

      {/* Right metallic end-cap */}
      <div className="metallic-endcap h-5 w-2.5 rounded-r-md border-l border-black/60 -ml-0.5 z-10" />
    </div>
  );
}
