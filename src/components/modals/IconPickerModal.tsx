import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Smile, Shuffle, Trash2 } from 'lucide-react';

interface IconPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectIcon: (icon: string | undefined) => void;
  currentIcon?: string;
}

const EMOJI_CATEGORIES: { category: string; emojis: string[] }[] = [
  {
    category: 'Work & Planning',
    emojis: ['🚀', '⚡', '📚', '🏗️', '🎨', '✅', '💡', '📊', '💼', '📌', '🗓️', '🎯', '🧩', '📈', '🔬', '📝'],
  },
  {
    category: 'Objects & Tech',
    emojis: ['💻', '📱', '⌨️', '🖥️', '🔒', '🔑', '🛠️', '⚙️', '📦', '🏷️', '📬', '🧭', '🔮', '🛰️', '📡', '🕹️'],
  },
  {
    category: 'Nature & Places',
    emojis: ['🌲', '🌿', '🌊', '🏔️', '🌋', '⛺', '🏝️', '🌌', '☀️', '🌙', '⭐', '🌈', '🌸', '🍂', '🍁', '🪐'],
  },
  {
    category: 'Symbols & Accents',
    emojis: ['✨', '🔥', '💎', '🟢', '🔵', '🟣', '🟠', '🔴', '🟡', '🔔', '💬', '❤️', '🏆', '🎉', '🎁', '🚀'],
  },
];

export const IconPickerModal: React.FC<IconPickerModalProps> = ({
  isOpen,
  onClose,
  onSelectIcon,
  currentIcon,
}) => {
  const [activeCategory, setActiveCategory] = useState(0);

  if (!isOpen) return null;

  const handleRandom = () => {
    const all = EMOJI_CATEGORIES.flatMap((c) => c.emojis);
    const randomEmoji = all[Math.floor(Math.random() * all.length)];
    onSelectIcon(randomEmoji);
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.15 }}
          className="w-full max-w-md bg-[#141b24] border border-[#232e3d] rounded-2xl shadow-2xl overflow-hidden text-[#bfc7d6]"
        >
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#232e3d]">
            <div className="flex items-center gap-2 text-white font-semibold text-sm">
              <Smile className="w-4 h-4 text-[#a1ced6]" />
              <span>Choose Icon</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleRandom}
                className="flex items-center gap-1 px-2.5 py-1 text-xs bg-[#1a2332] hover:bg-[#232e3d] text-[#bfc7d6] rounded-lg border border-[#2d3848]"
                title="Pick random icon"
              >
                <Shuffle className="w-3 h-3" />
                <span>Random</span>
              </button>
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-[#8b98a5] hover:text-white hover:bg-[#1e2736]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center px-4 pt-3 gap-2 overflow-x-auto border-b border-[#232e3d] pb-2">
            {EMOJI_CATEGORIES.map((cat, idx) => (
              <button
                key={cat.category}
                onClick={() => setActiveCategory(idx)}
                className={`px-3 py-1 text-xs rounded-lg whitespace-nowrap transition-colors ${
                  activeCategory === idx
                    ? 'bg-[#a1ced6]/15 text-[#a1ced6] font-medium'
                    : 'text-[#8b98a5] hover:text-[#bfc7d6] hover:bg-[#1a2332]'
                }`}
              >
                {cat.category}
              </button>
            ))}
          </div>

          {/* Emoji Grid */}
          <div className="p-5">
            <div className="grid grid-cols-8 gap-2 max-h-60 overflow-y-auto pr-1">
              {EMOJI_CATEGORIES[activeCategory].emojis.map((emoji, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    onSelectIcon(emoji);
                    onClose();
                  }}
                  className={`w-10 h-10 flex items-center justify-center text-xl rounded-xl transition-transform hover:scale-125 hover:bg-[#1e2736] ${
                    currentIcon === emoji ? 'bg-[#a1ced6]/20 border border-[#a1ced6]' : ''
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>

            {/* Remove Icon */}
            {currentIcon && (
              <div className="pt-4 mt-4 border-t border-[#232e3d] flex justify-end">
                <button
                  onClick={() => {
                    onSelectIcon(undefined);
                    onClose();
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#f87171] hover:bg-[#f87171]/10 rounded-lg transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove Icon</span>
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
