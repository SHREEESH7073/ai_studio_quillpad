import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { PageView } from '../views/PageView';
import { WorkspaceHomeView } from '../views/WorkspaceHomeView';
import { NotFoundView } from '../views/NotFoundView';
import { SearchModal } from '../modals/SearchModal';
import { SettingsModal } from '../modals/SettingsModal';
import { ShareModal } from '../modals/ShareModal';
import { Toast } from '../ui/Toast';
import { useWorkspace } from '../../context/WorkspaceContext';

export const AppLayout: React.FC = () => {
  const { activePageId, activePage, setActivePageId, toastMessage, showToast } = useWorkspace();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Global Keyboard Shortcuts (Cmd+K)
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSelectPage = (id: string | null) => {
    setActivePageId(id);
    setIsMobileSidebarOpen(false);
  };

  return (
    <div className="flex h-screen w-screen bg-[#0f141b] text-[#bfc7d6] overflow-hidden">
      {/* Desktop Persistent Sidebar */}
      <div className="hidden md:flex flex-shrink-0 h-full">
        <Sidebar
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onSelectPage={handleSelectPage}
        />
      </div>

      {/* Mobile Drawer Sidebar */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
          <div className="relative z-10 w-72 h-full bg-[#0b0f15] shadow-2xl">
            <Sidebar
              onOpenSearch={() => {
                setIsMobileSidebarOpen(false);
                setIsSearchOpen(true);
              }}
              onOpenSettings={() => {
                setIsMobileSidebarOpen(false);
                setIsSettingsOpen(true);
              }}
              onSelectPage={handleSelectPage}
            />
          </div>
        </div>
      )}

      {/* Main Workspace Viewport */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <Header
          onToggleSidebarMobile={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          onOpenSearch={() => setIsSearchOpen(true)}
          onSelectPage={handleSelectPage}
        />

        <main className="flex-1 flex min-w-0 overflow-hidden relative">
          {activePageId === null ? (
            <WorkspaceHomeView onSelectPage={handleSelectPage} />
          ) : activePage ? (
            <PageView page={activePage} onBack={() => handleSelectPage(null)} />
          ) : (
            <NotFoundView onBackToHome={() => handleSelectPage(null)} />
          )}
        </main>
      </div>

      {/* Shared Modals & Notifications */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectPage={handleSelectPage}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

      <ShareModal />

      <Toast message={toastMessage} />
    </div>
  );
};
