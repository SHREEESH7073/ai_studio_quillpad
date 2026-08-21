import React, { useState } from 'react';
import {
  ChevronRight,
  ChevronDown,
  Plus,
  MoreHorizontal,
  Trash2,
  Copy,
  Star,
  Link as LinkIcon,
  GripVertical,
} from 'lucide-react';
import { Page } from '../../types';
import { useWorkspace } from '../../context/WorkspaceContext';

interface PageTreeItemProps {
  page: Page;
  depth?: number;
  onSelectPage: (id: string) => void;
}

export const PageTreeItem: React.FC<PageTreeItemProps> = ({
  page,
  depth = 0,
  onSelectPage,
}) => {
  const {
    activePageId,
    expandedPageIds,
    toggleExpandPage,
    createPage,
    deletePage,
    duplicatePage,
    toggleFavorite,
    reparentPage,
    showToast,
  } = useWorkspace();

  const [showMenu, setShowMenu] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const isActive = activePageId === page.id;
  const isExpanded = expandedPageIds.has(page.id);
  const hasChildren = page.childPages && page.childPages.length > 0;

  const handleAddChild = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const newChild = await createPage({
      title: 'Untitled',
      icon: '📄',
      parentPageId: page.id,
    });
    if (newChild) {
      onSelectPage(newChild.id);
    }
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', JSON.stringify({ pageId: page.id }));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    try {
      const dataStr = e.dataTransfer.getData('text/plain');
      if (!dataStr) return;
      const data = JSON.parse(dataStr);
      const draggedPageId = data.pageId;

      if (draggedPageId && draggedPageId !== page.id) {
        await reparentPage(draggedPageId, page.id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="relative select-none text-xs">
      <div
        draggable
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => onSelectPage(page.id)}
        style={{ paddingLeft: `${Math.max(12, depth * 14 + 10)}px` }}
        className={`group relative flex items-center justify-between py-1.5 pr-2 rounded-lg cursor-pointer transition-colors ${
          isActive
            ? 'bg-[#1e2736] text-white font-medium'
            : isDragOver
            ? 'bg-[#a1ced6]/20 text-white border border-[#a1ced6]'
            : 'text-[#bfc7d6] hover:bg-[#141b24] hover:text-white'
        }`}
      >
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          {/* Chevron expand/collapse button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleExpandPage(page.id);
            }}
            className={`p-0.5 rounded text-[#5d6778] hover:text-white transition-transform ${
              hasChildren ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}
          >
            {isExpanded ? (
              <ChevronDown className="w-3.5 h-3.5" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5" />
            )}
          </button>

          {/* Icon */}
          <span className="text-sm flex-shrink-0">{page.icon || '📄'}</span>

          {/* Title */}
          <span className="truncate flex-1">{page.title || 'Untitled'}</span>
        </div>

        {/* Hover Actions ("+", "⋮") */}
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            type="button"
            onClick={handleAddChild}
            className="p-1 rounded text-[#5d6778] hover:text-white hover:bg-[#232e3d]"
            title="Add a page inside"
          >
            <Plus className="w-3 h-3" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
              className="p-1 rounded text-[#5d6778] hover:text-white hover:bg-[#232e3d]"
              title="Page options"
            >
              <MoreHorizontal className="w-3 h-3" />
            </button>

            {/* Actions Menu */}
            {showMenu && (
              <div
                className="absolute right-0 top-6 z-50 w-44 bg-[#141b24] border border-[#232e3d] rounded-xl shadow-2xl p-1 text-xs text-[#bfc7d6]"
                onClick={(e) => e.stopPropagation()}
                onMouseLeave={() => setShowMenu(false)}
              >
                <button
                  onClick={() => {
                    toggleFavorite(page.id);
                    setShowMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-[#1e2736] text-left transition-colors"
                >
                  <Star className={`w-3.5 h-3.5 ${page.isFavorite ? 'text-[#fbbf24] fill-[#fbbf24]' : ''}`} />
                  <span>{page.isFavorite ? 'Remove Favorite' : 'Add to Favorites'}</span>
                </button>

                <button
                  onClick={() => {
                    duplicatePage(page.id);
                    setShowMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-[#1e2736] text-left transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Duplicate</span>
                </button>

                <button
                  onClick={() => {
                    const url = `${window.location.origin}/#page=${page.id}`;
                    navigator.clipboard.writeText(url);
                    showToast('Link copied');
                    setShowMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-[#1e2736] text-left transition-colors"
                >
                  <LinkIcon className="w-3.5 h-3.5" />
                  <span>Copy Link</span>
                </button>

                <div className="my-1 border-t border-[#232e3d]" />

                <button
                  onClick={() => {
                    deletePage(page.id);
                    setShowMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[#f87171] hover:bg-[#f87171]/10 text-left transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recursive Child Pages */}
      {isExpanded && hasChildren && (
        <div className="relative">
          {/* Subtle Indentation Guide Line */}
          <div
            className="absolute left-0 top-0 bottom-0 w-[1px] bg-[#1e2736]"
            style={{ left: `${Math.max(16, depth * 14 + 16)}px` }}
          />
          {page.childPages!.map((child) => (
            <PageTreeItem
              key={child.id}
              page={child}
              depth={depth + 1}
              onSelectPage={onSelectPage}
            />
          ))}
        </div>
      )}
    </div>
  );
};
