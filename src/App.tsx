import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { WorkspaceProvider } from './context/WorkspaceContext';
import { CollabProvider } from './context/CollabContext';
import { AppLayout } from './components/layout/AppLayout';
import { AuthView } from './components/views/AuthView';
import { Loader2 } from 'lucide-react';

const RootContent: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="h-screen w-screen bg-[#0f141b] flex flex-col items-center justify-center space-y-4 text-[#bfc7d6]">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#a1ced6] to-[#4f7f89] text-[#0f141b] flex items-center justify-center font-bold text-2xl shadow-xl animate-pulse">
          Q
        </div>
        <div className="flex items-center gap-2 text-xs text-[#8b98a5]">
          <Loader2 className="w-4 h-4 animate-spin text-[#a1ced6]" />
          <span>Opening Quillpad Workspace…</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthView />;
  }

  return (
    <WorkspaceProvider>
      <CollabProvider>
        <AppLayout />
      </CollabProvider>
    </WorkspaceProvider>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <RootContent />
    </AuthProvider>
  );
}
