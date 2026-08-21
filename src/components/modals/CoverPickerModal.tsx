import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Image as ImageIcon, Link as LinkIcon, Trash2, Sparkles } from 'lucide-react';

interface CoverPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCover: (url: string | undefined) => void;
  currentCover?: string;
}

const PRESET_COVERS = [
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&auto=format&fit=crop&q=80',
];

export const CoverPickerModal: React.FC<CoverPickerModalProps> = ({
  isOpen,
  onClose,
  onSelectCover,
  currentCover,
}) => {
  const [customUrl, setCustomUrl] = useState('');

  if (!isOpen) return null;

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (customUrl.trim()) {
      onSelectCover(customUrl.trim());
      onClose();
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.15 }}
          className="w-full max-w-xl bg-[#141b24] border border-[#232e3d] rounded-2xl shadow-2xl overflow-hidden text-[#bfc7d6]"
        >
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#232e3d]">
            <div className="flex items-center gap-2 text-white font-semibold text-sm">
              <ImageIcon className="w-4 h-4 text-[#a1ced6]" />
              <span>Change Cover Image</span>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-[#8b98a5] hover:text-white hover:bg-[#1e2736]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Presets Gallery */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#8b98a5] mb-3 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#a1ced6]" />
                Curated Presets
              </label>
              <div className="grid grid-cols-4 gap-3">
                {PRESET_COVERS.map((url, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      onSelectCover(url);
                      onClose();
                    }}
                    className={`h-20 rounded-xl overflow-hidden border-2 transition-all hover:scale-105 ${
                      currentCover === url ? 'border-[#a1ced6] shadow-md' : 'border-transparent hover:border-[#3b4859]'
                    }`}
                  >
                    <img src={url} alt={`Preset ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Custom URL */}
            <form onSubmit={handleApplyCustom} className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#8b98a5]">
                Custom Image Link
              </label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <LinkIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#5d6778]" />
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={customUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-[#0f141b] border border-[#2d3848] rounded-xl text-sm text-white placeholder-[#5d6778] focus:outline-none focus:border-[#a1ced6]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#1a2332] hover:bg-[#232e3d] border border-[#2d3848] text-xs font-medium text-white rounded-xl transition-colors"
                >
                  Apply
                </button>
              </div>
            </form>

            {/* Remove Cover */}
            {currentCover && (
              <div className="pt-2 border-t border-[#232e3d] flex justify-end">
                <button
                  onClick={() => {
                    onSelectCover(undefined);
                    onClose();
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#f87171] hover:bg-[#f87171]/10 rounded-lg transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove Cover</span>
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
