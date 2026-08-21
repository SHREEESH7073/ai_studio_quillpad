import React, { useState } from 'react';
import {
  Search,
  LayoutGrid,
  Star,
  Settings,
  Plus,
  ChevronRight,
  BookOpen,
  Sparkles,
  FolderPlus,
  Sliders,
} from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useAuth } from '../../context/AuthContext';
import { PageTreeItem } from './PageTreeItem';
import { SidebarTreeSkeleton } from '../ui/Skeleton';

interface SidebarProps {
  onOpenSearch: () => void;
  onOpenSettings: () => void;
  onSelectPage: (id: string | null) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  onOpenSearch,
  onOpenSettings,
  onSelectPage,
}) => {
  const {
    pageTree,
    pages,
    activePageId,
    isLoadingPages,
    createPage,
    reparentPage,
  } = useWorkspace();
  const { user } = useAuth();
  const [showFavorites, setShowFavorites] = useState(true);

  const favoritePages = pages.filter((p) => p.isFavorite);

  const handleCreateRootPage = async () => {
    const newPage = await createPage({
      title: 'Untitled',
      icon: '📄',
      parentPageId: null,
    });
    if (newPage) {
      onSelectPage(newPage.id);
    }
  };

  const handleDropOnRoot = async (e: React.DragEvent) => {
    e.preventDefault();
    try {
      const dataStr = e.dataTransfer.getData('text/plain');
      if (!dataStr) return;
      const data = JSON.parse(dataStr);
      if (data.pageId) {
        await reparentPage(data.pageId, null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <aside className="w-64 h-full bg-[#0b0f15] border-r border-[#1e2736] flex flex-col justify-between select-none overflow-hidden">
      {/* Workspace Brand / Header */}
      <div className="p-3 border-b border-[#1e2736]/60">
        <div
          onClick={onOpenSettings}
          className="flex items-center justify-between p-2 rounded-xl hover:bg-[#141b24] cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#a1ced6] to-[#4f7f89] text-[#0f141b] flex items-center justify-center font-bold text-sm shadow-sm flex-shrink-0">
              Q
            </div>
            <div className="truncate">
              <div className="text-xs font-semibold text-white truncate">Quillpad Workspace</div>
              <div className="text-[10px] text-[#5d6778] truncate">{user?.email || 'alex@quillpad.app'}</div>
            </div>
          </div>
          <Sliders className="w-3.5 h-3.5 text-[#5d6778]" />
        </div>
      </div>

      {/* Main Navigation Items */}
      <div className="flex-1 overflow-y-auto p-2 space-y-4">
        {/* Quick Actions */}
        <div className="space-y-0.5">
          <button
            onClick={onOpenSearch}
            className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs text-[#8b98a5] hover:text-white hover:bg-[#141b24] transition-colors"
          >
            <div className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-[#8b98a5]" />
              <span>Search</span>
            </div>
            <kbd className="text-[10px] font-mono bg-[#141b24] px-1.5 py-0.5 rounded border border-[#232e3d]">
              ⌘K
            </kbd>
          </button>

          <button
            onClick={() => onSelectPage(null)}
            className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
              activePageId === null
                ? 'bg-[#1e2736] text-white font-medium'
                : 'text-[#8b98a5] hover:text-white hover:bg-[#141b24]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5 text-[#a1ced6]" />
            <span>All Notes & Dashboard</span>
          </button>

          <button
            onClick={onOpenSettings}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-[#8b98a5] hover:text-white hover:bg-[#141b24] transition-colors"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Settings</span>
          </button>
        </div>

        {/* Favorites Shelf */}
        {favoritePages.length > 0 && (
          <div className="space-y-1">
            <button
              onClick={() => setShowFavorites(!showFavorites)}
              className="w-full flex items-center justify-between px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#5d6778] hover:text-[#bfc7d6]"
            >
              <div className="flex items-center gap-1.5">
                <Star className="w-3 h-3 text-[#fbbf24] fill-[#fbbf24]" />
                <span>Favorites</span>
              </div>
              <ChevronRight
                className={`w-3 h-3 transition-transform ${showFavorites ? 'rotate-90' : ''}`}
              />
            </button>

            {showFavorites &&
              favoritePages.map((page) => (
                <div
                  key={page.id}
                  onClick={() => onSelectPage(page.id)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs cursor-pointer transition-colors ${
                    activePageId === page.id
                      ? 'bg-[#1e2736] text-white font-medium'
                      : 'text-[#bfc7d6] hover:bg-[#141b24] hover:text-white'
                  }`}
                >
                  <span className="text-sm">{page.icon || '📄'}</span>
                  <span className="truncate">{page.title}</span>
                </div>
              ))}
          </div>
        )}

        {/* Recursive Page Tree */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDropOnRoot}
          className="space-y-1"
        >
          <div className="flex items-center justify-between px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#5d6778]">
            <span>Workspace Pages</span>
            <button
              onClick={handleCreateRootPage}
              className="p-1 rounded text-[#5d6778] hover:text-white hover:bg-[#1e2736]"
              title="Add root page"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          {isLoadingPages ? (
            <SidebarTreeSkeleton />
          ) : pageTree.length === 0 ? (
            <div className="px-3 py-4 text-center text-xs text-[#5d6778]">
              No pages yet. Click "+" below to create one.
            </div>
          ) : (
            <div className="space-y-0.5">
              {pageTree.map((page) => (
                <PageTreeItem
                  key={page.id}
                  page={page}
                  depth={0}
                  onSelectPage={onSelectPage}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer Add Page Button */}
      <div className="p-2 border-t border-[#1e2736]/60">
        <button
          onClick={handleCreateRootPage}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-[#8b98a5] hover:text-white hover:bg-[#141b24] transition-colors border border-dashed border-[#232e3d]"
        >
          <Plus className="w-4 h-4 text-[#a1ced6]" />
          <span>New Page</span>
        </button>
      </div>
    </aside>
  );
};
