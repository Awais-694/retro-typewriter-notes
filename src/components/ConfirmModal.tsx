import { AnimatePresence, motion } from 'framer-motion';
import type { PaperThemeConfig } from '../types/note';

interface ConfirmModalProps {
  isOpen: boolean;
  theme: PaperThemeConfig;
  title: string;
  description: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmModal({
  isOpen,
  theme,
  title,
  description,
  confirmLabel,
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-6 rounded-[32px]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="absolute inset-0 bg-black/50 backdrop-blur-[2px] rounded-[32px]"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-modal-title"
            initial={{ opacity: 0, scale: 0.94, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className="relative z-10 w-full max-w-[300px] rounded-2xl p-5 border shadow-2xl"
            style={{
              backgroundColor: theme.isDark ? '#202022' : '#FCF9F4',
              borderColor: theme.divider,
              color: theme.ink,
            }}
          >
            <h3 id="confirm-modal-title" className="text-base font-semibold">
              {title}
            </h3>
            <p
              className="text-xs leading-relaxed mt-1.5"
              style={{ color: theme.mutedInk }}
            >
              {description}
            </p>

            <div className="flex items-center justify-end gap-2 mt-5">
              <button
                type="button"
                onClick={onCancel}
                className="px-3.5 py-2 rounded-xl text-xs font-medium hover:bg-black/8 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className="px-3.5 py-2 rounded-xl text-xs font-medium bg-red-600 text-white hover:bg-red-700 transition-colors cursor-pointer"
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
