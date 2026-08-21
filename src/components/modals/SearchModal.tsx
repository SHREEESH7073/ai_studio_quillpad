import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, FileText, ArrowRight, CornerDownLeft, X } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { api } from '../../lib/api';
import { Block, Page } from '../../types';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPage: (pageId: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose, onSelectPage }) => {
  const { pages, expandAllAncestors } = useWorkspace();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ pages: Page[]; matchBlocks: { pageId: string; block: Block }[] }>({
    pages: [],
    matchBlocks: [],
  });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setResults({ pages: pages.slice(0, 5), matchBlocks: [] });
      setSelectedIndex(0);
    }
  }, [isOpen, pages]);

  useEffect(() => {
    if (!query.trim()) {
      setResults({ pages: pages.slice(0, 6), matchBlocks: [] });
      setSelectedIndex(0);
      return;
    }

    const timer = setTimeout(async () => {
      const res = await api.pages.search(query);
      if (res.success && res.data) {
        setResults(res.data);
        setSelectedIndex(0);
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [query, pages]);

  const totalItems = results.pages.length + results.matchBlocks.length;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, totalItems));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + totalItems) % Math.max(1, totalItems));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex < results.pages.length) {
        const page = results.pages[selectedIndex];
        if (page) {
          expandAllAncestors(page.id);
          onSelectPage(page.id);
          onClose();
        }
      } else {
        const match = results.matchBlocks[selectedIndex - results.pages.length];
        if (match) {
          expandAllAncestors(match.pageId);
          onSelectPage(match.pageId);
          onClose();
        }
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/75 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: -10 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          className="w-full max-w-2xl bg-[#141b24] border border-[#232e3d] rounded-2xl shadow-2xl overflow-hidden text-[#bfc7d6]"
          onKeyDown={handleKeyDown}
        >
          {/* Search Header Input */}
          <div className="flex items-center gap-3 px-5 py-4 border-b border-[#232e3d]">
            <Search className="w-5 h-5 text-[#8b98a5]" />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search all notes, pages, and blocks... (Cmd+K)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-transparent text-base text-white placeholder-[#5d6778] focus:outline-none"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="p-1 rounded-md text-[#5d6778] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono text-[#8b98a5] bg-[#0f141b] border border-[#232e3d] rounded">
              ESC
            </kbd>
          </div>

          {/* Search Results list */}
          <div className="max-h-96 overflow-y-auto p-2 space-y-1">
            {results.pages.length === 0 && results.matchBlocks.length === 0 && (
              <div className="py-12 text-center text-[#5d6778] text-sm">
                No matching pages or blocks found for "{query}"
              </div>
            )}

            {results.pages.length > 0 && (
              <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#5d6778]">
                Pages
              </div>
            )}

            {results.pages.map((p, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={p.id}
                  onClick={() => {
                    expandAllAncestors(p.id);
                    onSelectPage(p.id);
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-colors ${
                    isSelected ? 'bg-[#1e2736] text-white' : 'text-[#bfc7d6] hover:bg-[#1a2332]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-lg">{p.icon || '📄'}</span>
                    <div className="truncate">
                      <div className="text-sm font-medium truncate">{p.title}</div>
                      <div className="text-[11px] text-[#5d6778]">
                        Edited {new Date(p.updatedAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  {isSelected && (
                    <div className="flex items-center gap-1 text-xs text-[#a1ced6]">
                      <span>Jump</span>
                      <CornerDownLeft className="w-3.5 h-3.5" />
                    </div>
                  )}
                </button>
              );
            })}

            {results.matchBlocks.length > 0 && (
              <div className="px-3 pt-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#5d6778]">
                Matching Content Blocks
              </div>
            )}

            {results.matchBlocks.map((item, idx) => {
              const overallIdx = results.pages.length + idx;
              const isSelected = overallIdx === selectedIndex;
              const parentPage = pages.find((p) => p.id === item.pageId);
              const previewText =
                item.block.content?.text ||
                item.block.content?.title ||
                item.block.content?.code ||
                'Block content';

              return (
                <button
                  key={item.block.id}
                  onClick={() => {
                    expandAllAncestors(item.pageId);
                    onSelectPage(item.pageId);
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(overallIdx)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-colors ${
                    isSelected ? 'bg-[#1e2736] text-white' : 'text-[#bfc7d6] hover:bg-[#1a2332]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="w-4 h-4 text-[#8b98a5] flex-shrink-0" />
                    <div className="truncate">
                      <div className="text-xs text-[#8b98a5] flex items-center gap-1">
                        <span>{parentPage?.icon || '📄'}</span>
                        <span className="truncate">{parentPage?.title}</span>
                      </div>
                      <div className="text-sm font-medium text-white truncate">{previewText}</div>
                    </div>
                  </div>
                  {isSelected && (
                    <div className="flex items-center gap-1 text-xs text-[#a1ced6]">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Quick shortcuts footer */}
          <div className="flex items-center justify-between px-5 py-2.5 bg-[#0f141b] border-t border-[#232e3d] text-[11px] text-[#5d6778]">
            <div className="flex items-center gap-4">
              <span>↑↓ Navigate</span>
              <span>↵ Open</span>
              <span>ESC Close</span>
            </div>
            <div>Quillpad Search</div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
