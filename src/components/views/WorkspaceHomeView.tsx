import React, { useState, useMemo } from 'react';
import {
  LayoutGrid,
  List as ListIcon,
  Search,
  Plus,
  ArrowUpDown,
  Star,
  Clock,
  FileText,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useAuth } from '../../context/AuthContext';
import { Page } from '../../types';

interface WorkspaceHomeViewProps {
  onSelectPage: (id: string) => void;
}

export const WorkspaceHomeView: React.FC<WorkspaceHomeViewProps> = ({ onSelectPage }) => {
  const { pages, createPage } = useWorkspace();
  const { user } = useAuth();

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<'updatedAt' | 'title' | 'createdAt'>('updatedAt');

  // Filter and sort pages
  const filteredPages = useMemo(() => {
    return pages
      .filter((p) => !p.isArchived && p.title.toLowerCase().includes(searchQuery.toLowerCase()))
      .sort((a, b) => {
        if (sortOption === 'title') {
          return a.title.localeCompare(b.title);
        } else if (sortOption === 'createdAt') {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        } else {
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        }
      });
  }, [pages, searchQuery, sortOption]);

  const favoritePages = useMemo(() => pages.filter((p) => p.isFavorite), [pages]);

  const handleCreateNew = async () => {
    const newPage = await createPage({
      title: 'Untitled Note',
      icon: '📝',
      parentPageId: null,
    });
    if (newPage) {
      onSelectPage(newPage.id);
    }
  };

  return (
    <div className="w-full flex-1 overflow-y-auto bg-[#0f141b] p-6 sm:p-10 space-y-8">
      {/* Top Banner & Greetings */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#1e2736]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>Welcome back, {user?.name?.split(' ')[0] || 'Alex'}</span>
            <Sparkles className="w-5 h-5 text-[#a1ced6]" />
          </h1>
          <p className="text-xs sm:text-sm text-[#8b98a5] mt-1">
            Collaborate, organize, and capture technical knowledge in your Quillpad workspace.
          </p>
        </div>

        <button
          onClick={handleCreateNew}
          className="flex items-center gap-2 px-4 py-2 bg-[#a1ced6] hover:bg-[#b8e1e8] text-[#0f141b] text-sm font-semibold rounded-xl transition-all shadow-md active:scale-95 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Page</span>
        </button>
      </div>

      {/* Favorites Section if present */}
      {favoritePages.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8b98a5]">
            <Star className="w-3.5 h-3.5 text-[#fbbf24] fill-[#fbbf24]" />
            <span>Pinned & Favorites</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {favoritePages.map((page) => (
              <div
                key={page.id}
                onClick={() => onSelectPage(page.id)}
                className="group p-4 bg-[#141b24] hover:bg-[#1a2332] border border-[#232e3d] hover:border-[#a1ced6]/40 rounded-2xl cursor-pointer transition-all duration-150 shadow-sm hover:shadow-md flex flex-col justify-between h-28"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-2xl group-hover:scale-110 transition-transform">
                    {page.icon || '📄'}
                  </span>
                  <div className="truncate">
                    <h4 className="text-sm font-semibold text-white truncate">{page.title}</h4>
                    <p className="text-[11px] text-[#5d6778]">
                      Updated {new Date(page.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#8b98a5] pt-2 border-t border-[#1e2736]/60">
                  <span>Favorite document</span>
                  <Star className="w-3.5 h-3.5 text-[#fbbf24] fill-[#fbbf24]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Notes Shelf with Filter Controls */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <BookOpen className="w-4 h-4 text-[#a1ced6]" />
            <span>All Workspace Notes ({filteredPages.length})</span>
          </div>

          {/* Controls: Search, Sort, Grid/List */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#5d6778]" />
              <input
                type="text"
                placeholder="Filter pages..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 bg-[#141b24] border border-[#232e3d] rounded-xl text-xs text-white placeholder-[#5d6778] focus:outline-none focus:border-[#a1ced6] w-40 sm:w-48"
              />
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-1 bg-[#141b24] border border-[#232e3d] rounded-xl px-2 py-1 text-xs text-[#bfc7d6]">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#5d6778]" />
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value as any)}
                className="bg-transparent focus:outline-none text-xs text-white cursor-pointer"
              >
                <option value="updatedAt" className="bg-[#141b24]">Last Edited</option>
                <option value="title" className="bg-[#141b24]">Title (A-Z)</option>
                <option value="createdAt" className="bg-[#141b24]">Created Date</option>
              </select>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center bg-[#141b24] border border-[#232e3d] rounded-xl p-0.5 text-[#8b98a5]">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1 rounded-lg transition-colors ${
                  viewMode === 'grid' ? 'bg-[#1e2736] text-[#a1ced6]' : 'hover:text-white'
                }`}
                title="Grid view"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1 rounded-lg transition-colors ${
                  viewMode === 'list' ? 'bg-[#1e2736] text-[#a1ced6]' : 'hover:text-white'
                }`}
                title="List view"
              >
                <ListIcon className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Empty State */}
        {filteredPages.length === 0 && (
          <div className="py-16 flex flex-col items-center justify-center text-center space-y-4 bg-[#141b24]/40 border border-dashed border-[#232e3d] rounded-2xl p-8">
            <div className="w-14 h-14 rounded-2xl bg-[#a1ced6]/10 flex items-center justify-center text-[#a1ced6]">
              <FileText className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-white">No documents found</h3>
              <p className="text-xs text-[#8b98a5] max-w-sm">
                {searchQuery
                  ? `No matching pages found for "${searchQuery}". Try a different search term.`
                  : 'Your workspace is empty. Create your first page to get started.'}
              </p>
            </div>
            <button
              onClick={handleCreateNew}
              className="flex items-center gap-2 px-4 py-2 bg-[#a1ced6] hover:bg-[#b8e1e8] text-[#0f141b] text-xs font-semibold rounded-xl transition-all shadow"
            >
              <Plus className="w-4 h-4" />
              <span>Create your first page</span>
            </button>
          </div>
        )}

        {/* Grid View */}
        {viewMode === 'grid' && filteredPages.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {filteredPages.map((page) => (
              <div
                key={page.id}
                onClick={() => onSelectPage(page.id)}
                className="group relative bg-[#141b24] hover:bg-[#1a2332] border border-[#232e3d] hover:border-[#a1ced6]/40 rounded-2xl overflow-hidden cursor-pointer transition-all duration-150 flex flex-col justify-between shadow-sm hover:shadow-md"
              >
                {/* Optional Cover Mini Banner */}
                {page.coverImage ? (
                  <div className="h-20 w-full overflow-hidden bg-[#0f141b]">
                    <img
                      src={page.coverImage}
                      alt=""
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                ) : (
                  <div className="h-4 bg-[#1e2736]/40" />
                )}

                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl select-none flex-shrink-0">
                      {page.icon || '📄'}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-semibold text-white truncate group-hover:text-[#a1ced6] transition-colors">
                        {page.title}
                      </h4>
                      <p className="text-[11px] text-[#5d6778] line-clamp-1 mt-0.5">
                        Created by {page.createdBy?.name || 'You'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-[#5d6778] pt-2 border-t border-[#1e2736]">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3 h-3" />
                      <span>{new Date(page.updatedAt).toLocaleDateString()}</span>
                    </div>

                    <img
                      src={page.lastEditedBy?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${page.lastEditedBy?.name || 'User'}`}
                      alt=""
                      className="w-5 h-5 rounded-full object-cover"
                      title={`Last edited by ${page.lastEditedBy?.name || 'Alex'}`}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* List View */}
        {viewMode === 'list' && filteredPages.length > 0 && (
          <div className="bg-[#141b24] border border-[#232e3d] rounded-2xl overflow-hidden divide-y divide-[#1e2736]">
            {filteredPages.map((page) => (
              <div
                key={page.id}
                onClick={() => onSelectPage(page.id)}
                className="flex items-center justify-between p-3.5 hover:bg-[#1a2332] cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span className="text-lg">{page.icon || '📄'}</span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white truncate">{page.title}</div>
                    <div className="text-[11px] text-[#5d6778]">
                      Created by {page.createdBy?.name || 'You'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6 text-xs text-[#8b98a5]">
                  <div className="hidden sm:block text-[11px] text-[#5d6778]">
                    Last updated {new Date(page.updatedAt).toLocaleDateString()}
                  </div>
                  <img
                    src={page.lastEditedBy?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=User`}
                    alt=""
                    className="w-6 h-6 rounded-full object-cover"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
