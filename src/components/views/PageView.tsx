import React, { useState, useEffect, useRef } from 'react';
import { Smile, Image as ImageIcon, Sparkles, Trash2, ArrowLeft } from 'lucide-react';
import { Page } from '../../types';
import { useWorkspace } from '../../context/WorkspaceContext';
import { BlockList } from '../editor/BlockList';
import { FloatingFormatToolbar } from '../editor/FloatingFormatToolbar';
import { CoverPickerModal } from '../modals/CoverPickerModal';
import { IconPickerModal } from '../modals/IconPickerModal';

interface PageViewProps {
  page: Page;
  onBack?: () => void;
}

export const PageView: React.FC<PageViewProps> = ({ page, onBack }) => {
  const { updatePage } = useWorkspace();
  const [title, setTitle] = useState(page.title);
  const [isCoverPickerOpen, setIsCoverPickerOpen] = useState(false);
  const [isIconPickerOpen, setIsIconPickerOpen] = useState(false);
  const titleTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setTitle(page.title);
  }, [page.id, page.title]);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setTitle(val);

    if (titleTimeoutRef.current) clearTimeout(titleTimeoutRef.current);
    titleTimeoutRef.current = setTimeout(() => {
      updatePage(page.id, { title: val.trim() || 'Untitled' });
    }, 400);
  };

  const handleSelectCover = (coverUrl: string | undefined) => {
    updatePage(page.id, { coverImage: coverUrl });
  };

  const handleSelectIcon = (icon: string | undefined) => {
    updatePage(page.id, { icon });
  };

  return (
    <div className="w-full flex-1 overflow-y-auto bg-[#0f141b] flex flex-col items-center">
      {/* Cover Image Header */}
      {page.coverImage ? (
        <div className="relative w-full h-48 sm:h-64 group bg-[#0a0e14]">
          <img
            src={page.coverImage}
            alt="Page Cover"
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-3 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 bg-black/60 backdrop-blur-md p-1 rounded-xl">
            <button
              onClick={() => setIsCoverPickerOpen(true)}
              className="px-2.5 py-1 text-xs text-white hover:bg-white/20 rounded-lg transition-colors"
            >
              Change Cover
            </button>
            <button
              onClick={() => handleSelectCover(undefined)}
              className="px-2.5 py-1 text-xs text-[#f87171] hover:bg-[#f87171]/20 rounded-lg transition-colors"
            >
              Remove
            </button>
          </div>
        </div>
      ) : (
        <div className="w-full max-w-4xl px-8 pt-6 flex items-center gap-2 opacity-0 hover:opacity-100 transition-opacity">
          <button
            onClick={() => setIsIconPickerOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs text-[#5d6778] hover:text-[#bfc7d6] hover:bg-[#141b24] rounded-lg transition-colors"
          >
            <Smile className="w-3.5 h-3.5" />
            <span>Add icon</span>
          </button>
          <button
            onClick={() => setIsCoverPickerOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs text-[#5d6778] hover:text-[#bfc7d6] hover:bg-[#141b24] rounded-lg transition-colors"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Add cover</span>
          </button>
        </div>
      )}

      {/* Main Page Document Content */}
      <div className="w-full max-w-4xl px-6 sm:px-12 py-8 space-y-6">
        {/* Page Icon */}
        <div className="relative inline-block group">
          <button
            onClick={() => setIsIconPickerOpen(true)}
            className="text-4xl sm:text-5xl hover:scale-105 transition-transform cursor-pointer p-1 rounded-xl hover:bg-[#141b24]"
            title="Change icon"
          >
            {page.icon || '📄'}
          </button>
        </div>

        {/* Large Page Title Input */}
        <input
          type="text"
          value={title}
          onChange={handleTitleChange}
          placeholder="Untitled"
          className="w-full bg-transparent text-3xl sm:text-4xl font-bold text-white tracking-tight focus:outline-none placeholder-[#3b4859]"
        />

        {/* Polymorphic Blocks Editor */}
        <BlockList key={page.id} pageId={page.id} />
      </div>

      {/* Modals for cover and icon */}
      <CoverPickerModal
        isOpen={isCoverPickerOpen}
        onClose={() => setIsCoverPickerOpen(false)}
        onSelectCover={handleSelectCover}
        currentCover={page.coverImage}
      />

      <IconPickerModal
        isOpen={isIconPickerOpen}
        onClose={() => setIsIconPickerOpen(false)}
        onSelectIcon={handleSelectIcon}
        currentIcon={page.icon}
      />

      {/* Mobile fixed bottom formatting toolbar */}
      <FloatingFormatToolbar isMobile={true} />
    </div>
  );
};
