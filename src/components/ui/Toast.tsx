import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

interface ToastProps {
  message: string | null;
  type?: 'success' | 'error' | 'info';
  onClose?: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, type = 'info', onClose }) => {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 bg-[#18202c] border border-[#2d3848] text-[#e2e8f0] text-sm rounded-xl shadow-2xl backdrop-blur-md"
        >
          {type === 'success' && <CheckCircle2 className="w-4 h-4 text-[#a1ced6]" />}
          {type === 'error' && <AlertCircle className="w-4 h-4 text-[#f87171]" />}
          {type === 'info' && <Info className="w-4 h-4 text-[#a1ced6]" />}
          <span>{message}</span>
          {onClose && (
            <button
              onClick={onClose}
              className="ml-2 text-[#8b98a5] hover:text-[#bfc7d6] text-xs font-semibold"
            >
              ✕
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
