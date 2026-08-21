import React from 'react';
import {
  Menu,
  ChevronRight,
  Share2,
  Search,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Star,
  MoreHorizontal,
} from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useCollab } from '../../context/CollabContext';

interface HeaderProps {
  onToggleSidebarMobile: () => void;
  onOpenSearch: () => void;
  onSelectPage: (id: string | null) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onToggleSidebarMobile,
  onOpenSearch,
  onSelectPage,
}) => {
  const { activePage, ancestors, saveStatus, toggleFavorite } = useWorkspace();
  const { activeCollaborators, openShareModal } = useCollab();

  return (
    <header className="h-12 border-b border-[#1e2736] bg-[#0f141b]/95 backdrop-blur-md px-4 flex items-center justify-between text-xs text-[#bfc7d6] z-30 sticky top-0">
      {/* Left: Hamburger + Breadcrumbs */}
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <button
          onClick={onToggleSidebarMobile}
          className="p-1.5 rounded-lg text-[#8b98a5] hover:text-white hover:bg-[#141b24] md:hidden"
        >
          <Menu className="w-4 h-4" />
        </button>

        {/* Ancestor Breadcrumb Chain */}
        <div className="flex items-center gap-1.5 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">
          <button
            onClick={() => onSelectPage(null)}
            className="text-[#8b98a5] hover:text-white transition-colors truncate"
          >
            Quillpad
          </button>

          {ancestors.map((ancestor) => (
            <React.Fragment key={ancestor.id}>
              <ChevronRight className="w-3 h-3 text-[#5d6778] flex-shrink-0" />
              <button
                onClick={() => onSelectPage(ancestor.id)}
                className="text-[#8b98a5] hover:text-white transition-colors truncate max-w-[120px]"
              >
                {ancestor.icon} {ancestor.title}
              </button>
            </React.Fragment>
          ))}

          {activePage && (
            <>
              <ChevronRight className="w-3 h-3 text-[#5d6778] flex-shrink-0" />
              <span className="font-semibold text-white truncate max-w-[200px]">
                {activePage.icon} {activePage.title}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Right: Autosave Status, Collaborators, Share Button */}
      <div className="flex items-center gap-3">
        {/* Autosave indicator */}
        {activePage && (
          <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-[#5d6778]">
            {saveStatus === 'saving' && (
              <>
                <Loader2 className="w-3 h-3 animate-spin text-[#a1ced6]" />
                <span className="text-[#a1ced6]">Saving…</span>
              </>
            )}
            {saveStatus === 'saved' && (
              <>
                <CheckCircle2 className="w-3 h-3 text-[#5d6778]" />
                <span>Saved</span>
              </>
            )}
            {saveStatus === 'error' && (
              <>
                <AlertCircle className="w-3 h-3 text-[#f87171]" />
                <span className="text-[#f87171]">Failed to save</span>
              </>
            )}
          </div>
        )}

        {/* Favorite toggle for active page */}
        {activePage && (
          <button
            onClick={() => toggleFavorite(activePage.id)}
            className="p-1.5 rounded-lg text-[#8b98a5] hover:text-white hover:bg-[#141b24] transition-colors"
            title={activePage.isFavorite ? 'Starred' : 'Star page'}
          >
            <Star
              className={`w-3.5 h-3.5 ${
                activePage.isFavorite ? 'text-[#fbbf24] fill-[#fbbf24]' : ''
              }`}
            />
          </button>
        )}

        {/* Active Collaborator Avatar Stack */}
        <div className="flex items-center -space-x-1.5">
          {activeCollaborators.map((collab) => (
            <div
              key={collab.id}
              className="relative group cursor-pointer"
              title={`${collab.name} (Active now)`}
            >
              <img
                src={collab.avatar}
                alt={collab.name}
                className="w-6 h-6 rounded-full ring-2 ring-[#0f141b] object-cover"
              />
              <div className="absolute bottom-0 right-0 w-1.5 h-1.5 bg-[#34d399] rounded-full ring-1 ring-[#0f141b]" />
            </div>
          ))}
        </div>

        {/* Share Button */}
        {activePage && (
          <button
            onClick={openShareModal}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#141b24] hover:bg-[#1e2736] border border-[#232e3d] text-white rounded-lg transition-colors font-medium text-xs shadow-sm"
          >
            <Share2 className="w-3.5 h-3.5 text-[#a1ced6]" />
            <span>Share</span>
          </button>
        )}

        {/* Search button shortcut */}
        <button
          onClick={onOpenSearch}
          className="p-1.5 rounded-lg text-[#8b98a5] hover:text-white hover:bg-[#141b24] transition-colors"
          title="Search notes (Cmd+K)"
        >
          <Search className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
