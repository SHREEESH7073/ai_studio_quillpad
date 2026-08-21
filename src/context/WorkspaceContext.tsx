import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { api } from '../lib/api';
import { Block, Page } from '../types';

interface WorkspaceContextType {
  pages: Page[];
  pageTree: Page[];
  activePageId: string | null;
  activePage: Page | null;
  ancestors: Page[];
  isLoadingPages: boolean;
  expandedPageIds: Set<string>;
  saveStatus: 'saved' | 'saving' | 'error';
  toastMessage: string | null;
  toggleExpandPage: (pageId: string) => void;
  expandAllAncestors: (pageId: string) => void;
  setActivePageId: (id: string | null) => void;
  fetchPages: () => Promise<void>;
  createPage: (options?: { title?: string; icon?: string; parentPageId?: string | null; coverImage?: string }) => Promise<Page | null>;
  updatePage: (id: string, updates: Partial<Page>) => Promise<boolean>;
  deletePage: (id: string) => Promise<boolean>;
  reorderPages: (parentPageId: string | null, orderedIds: string[]) => Promise<boolean>;
  reparentPage: (pageId: string, targetParentId: string | null, targetIndex?: number) => Promise<{ success: boolean; error?: string }>;
  toggleFavorite: (id: string) => Promise<void>;
  duplicatePage: (id: string) => Promise<Page | null>;
  isDescendantOf: (pageId: string, targetAncestorId: string) => boolean;
  showToast: (msg: string) => void;
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export const WorkspaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [pages, setPages] = useState<Page[]>([]);
  const [activePageId, setActivePageId] = useState<string | null>(null);
  const [isLoadingPages, setIsLoadingPages] = useState<boolean>(true);
  const [expandedPageIds, setExpandedPageIds] = useState<Set<string>>(new Set(['page_roadmap', 'page_engineering_kb']));
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3500);
  }, []);

  const fetchPages = useCallback(async () => {
    setIsLoadingPages(true);
    try {
      const res = await api.pages.list();
      if (res.success && res.data?.pages) {
        setPages(res.data.pages);
      }
    } catch (err) {
      console.error('Failed to load workspace pages:', err);
      showToast('Failed to load pages.');
    } finally {
      setIsLoadingPages(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchPages();
  }, [fetchPages]);

  // Compute active page
  const activePage = useMemo(() => {
    if (!activePageId) return null;
    return pages.find((p) => p.id === activePageId) || null;
  }, [pages, activePageId]);

  // Compute ancestors for active page
  const ancestors = useMemo(() => {
    if (!activePageId) return [];
    const chain: Page[] = [];
    let current = pages.find((p) => p.id === activePageId);
    const visited = new Set<string>();

    while (current && current.parentPageId && !visited.has(current.id)) {
      visited.add(current.id);
      const parent = pages.find((p) => p.id === current?.parentPageId);
      if (parent) {
        chain.unshift(parent);
        current = parent;
      } else {
        break;
      }
    }
    return chain;
  }, [pages, activePageId]);

  // Check if childId is a descendant of ancestorId (Cycle Detection)
  const isDescendantOf = useCallback((childId: string, potentialAncestorId: string): boolean => {
    if (childId === potentialAncestorId) return true;
    let current = pages.find((p) => p.id === childId);
    const visited = new Set<string>();

    while (current && current.parentPageId && !visited.has(current.id)) {
      visited.add(current.id);
      if (current.parentPageId === potentialAncestorId) return true;
      current = pages.find((p) => p.id === current?.parentPageId);
    }
    return false;
  }, [pages]);

  // Build recursive page tree
  const pageTree = useMemo(() => {
    const map = new Map<string, Page & { childPages: Page[] }>();
    pages.forEach((page) => {
      map.set(page.id, { ...page, childPages: [] });
    });

    const rootPages: Page[] = [];

    pages.forEach((page) => {
      const node = map.get(page.id)!;
      if (page.parentPageId && map.has(page.parentPageId)) {
        map.get(page.parentPageId)!.childPages.push(node);
      } else {
        rootPages.push(node);
      }
    });

    // Sort by order property recursively
    const sortNodes = (nodes: Page[]) => {
      nodes.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      nodes.forEach((n) => {
        if (n.childPages && n.childPages.length > 0) {
          sortNodes(n.childPages);
        }
      });
    };

    sortNodes(rootPages);
    return rootPages;
  }, [pages]);

  const toggleExpandPage = useCallback((pageId: string) => {
    setExpandedPageIds((prev) => {
      const next = new Set(prev);
      if (next.has(pageId)) {
        next.delete(pageId);
      } else {
        next.add(pageId);
      }
      return next;
    });
  }, []);

  const expandAllAncestors = useCallback((pageId: string) => {
    setExpandedPageIds((prev) => {
      const next = new Set(prev);
      let current = pages.find((p) => p.id === pageId);
      while (current && current.parentPageId) {
        next.add(current.parentPageId);
        current = pages.find((p) => p.id === current?.parentPageId);
      }
      return next;
    });
  }, [pages]);

  const createPage = async (options?: {
    title?: string;
    icon?: string;
    parentPageId?: string | null;
    coverImage?: string;
  }): Promise<Page | null> => {
    setSaveStatus('saving');
    try {
      const res = await api.pages.create({
        title: options?.title || 'Untitled',
        icon: options?.icon || '📄',
        parentPageId: options?.parentPageId || null,
        coverImage: options?.coverImage,
      });

      if (res.success && res.data?.page) {
        const newP = res.data.page;
        setPages((prev) => [...prev, newP]);
        if (newP.parentPageId) {
          setExpandedPageIds((prev) => new Set([...prev, newP.parentPageId!]));
        }
        setSaveStatus('saved');
        showToast(`Created page "${newP.title}"`);
        return newP;
      }
      setSaveStatus('error');
      showToast('Failed to create page.');
      return null;
    } catch (err) {
      console.error(err);
      setSaveStatus('error');
      showToast('Failed to create page.');
      return null;
    }
  };

  const updatePage = async (id: string, updates: Partial<Page>): Promise<boolean> => {
    // Optimistic update
    const prevPages = [...pages];
    setPages((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p))
    );
    setSaveStatus('saving');

    try {
      const res = await api.pages.update(id, updates);
      if (res.success && res.data?.page) {
        setPages((prev) => prev.map((p) => (p.id === id ? res.data!.page : p)));
        setSaveStatus('saved');
        return true;
      }
      // Rollback
      setPages(prevPages);
      setSaveStatus('error');
      showToast('Failed to save page updates.');
      return false;
    } catch (err) {
      setPages(prevPages);
      setSaveStatus('error');
      showToast('Failed to save page updates.');
      return false;
    }
  };

  const deletePage = async (id: string): Promise<boolean> => {
    const target = pages.find((p) => p.id === id);
    const prevPages = [...pages];

    // Optimistic remove
    setPages((prev) => prev.filter((p) => p.id !== id));
    if (activePageId === id) {
      setActivePageId(null);
    }

    try {
      const res = await api.pages.delete(id);
      if (res.success) {
        showToast(`Deleted page "${target?.title || 'Page'}"`);
        return true;
      }
      setPages(prevPages);
      showToast('Failed to delete page.');
      return false;
    } catch (err) {
      setPages(prevPages);
      showToast('Failed to delete page.');
      return false;
    }
  };

  const reorderPages = async (parentPageId: string | null, orderedIds: string[]): Promise<boolean> => {
    // Optimistically update order
    setPages((prev) =>
      prev.map((p) => {
        if (p.parentPageId === parentPageId) {
          const newIdx = orderedIds.indexOf(p.id);
          if (newIdx !== -1) {
            return { ...p, order: newIdx };
          }
        }
        return p;
      })
    );

    try {
      const res = await api.pages.reorder(parentPageId, orderedIds);
      return !!res.success;
    } catch (err) {
      console.error('Failed to persist page order:', err);
      return false;
    }
  };

  const reparentPage = async (
    pageId: string,
    targetParentId: string | null,
    targetIndex?: number
  ): Promise<{ success: boolean; error?: string }> => {
    // Cycle check: targetParentId cannot be a descendant of pageId or pageId itself
    if (targetParentId && (targetParentId === pageId || isDescendantOf(targetParentId, pageId))) {
      showToast('Cannot nest a page inside itself or one of its child pages.');
      return { success: false, error: 'Cycle detected' };
    }

    const prevPages = [...pages];

    // Optimistic update
    setPages((prev) =>
      prev.map((p) => {
        if (p.id === pageId) {
          return {
            ...p,
            parentPageId: targetParentId,
            order: typeof targetIndex === 'number' ? targetIndex : 999,
          };
        }
        return p;
      })
    );

    if (targetParentId) {
      setExpandedPageIds((prev) => new Set([...prev, targetParentId]));
    }

    try {
      const res = await api.pages.reparent(pageId, targetParentId, targetIndex);
      if (res.success && res.data?.page) {
        showToast('Page moved successfully');
        return { success: true };
      }
      setPages(prevPages);
      showToast(res.message || 'Failed to move page');
      return { success: false, error: res.message };
    } catch (err: any) {
      setPages(prevPages);
      showToast('Failed to reparent page');
      return { success: false, error: err?.message };
    }
  };

  const toggleFavorite = async (id: string) => {
    const page = pages.find((p) => p.id === id);
    if (!page) return;

    // Optimistic
    const newFav = !page.isFavorite;
    setPages((prev) => prev.map((p) => (p.id === id ? { ...p, isFavorite: newFav } : p)));

    try {
      await api.pages.toggleFavorite(id);
      showToast(newFav ? `Added to favorites` : `Removed from favorites`);
    } catch (err) {
      setPages((prev) => prev.map((p) => (p.id === id ? { ...p, isFavorite: !newFav } : p)));
    }
  };

  const duplicatePage = async (id: string): Promise<Page | null> => {
    try {
      const res = await api.pages.duplicate(id);
      if (res.success && res.data?.page) {
        const dup = res.data.page;
        setPages((prev) => [...prev, dup]);
        showToast(`Duplicated "${dup.title}"`);
        return dup;
      }
      showToast('Failed to duplicate page');
      return null;
    } catch (err) {
      showToast('Failed to duplicate page');
      return null;
    }
  };

  return (
    <WorkspaceContext.Provider
      value={{
        pages,
        pageTree,
        activePageId,
        activePage,
        ancestors,
        isLoadingPages,
        expandedPageIds,
        saveStatus,
        toastMessage,
        toggleExpandPage,
        expandAllAncestors,
        setActivePageId,
        fetchPages,
        createPage,
        updatePage,
        deletePage,
        reorderPages,
        reparentPage,
        toggleFavorite,
        duplicatePage,
        isDescendantOf,
        showToast,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useWorkspace = () => {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
};
