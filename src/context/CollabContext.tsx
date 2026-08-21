import React, { createContext, useContext, useEffect, useState } from 'react';
import { CollaboratorCursor, User } from '../types';

interface CollabContextType {
  activeCollaborators: User[];
  cursors: CollaboratorCursor[];
  isShareModalOpen: boolean;
  openShareModal: () => void;
  closeShareModal: () => void;
  broadcastCursor: (blockId: string | undefined, x?: number, y?: number) => void;
}

const CollabContext = createContext<CollabContextType | undefined>(undefined);

const DEMO_COLLABORATORS: User[] = [
  {
    id: 'usr_demo_2',
    name: 'Elena Rostova',
    email: 'elena@quillpad.app',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    role: 'Staff Architect',
  },
  {
    id: 'usr_demo_3',
    name: 'Marcus Vance',
    email: 'marcus@quillpad.app',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    role: 'Design System Lead',
  },
];

const COLLAB_COLORS = ['#a1ced6', '#f472b6', '#38bdf8', '#fbbf24', '#34d399', '#c084fc'];

export const CollabProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeCollaborators] = useState<User[]>(DEMO_COLLABORATORS);
  const [cursors, setCursors] = useState<CollaboratorCursor[]>([]);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  // Initialize simulated live collaborators
  useEffect(() => {
    const initialCursors: CollaboratorCursor[] = [
      {
        id: 'usr_demo_2',
        name: 'Elena Rostova',
        email: 'elena@quillpad.app',
        avatar: DEMO_COLLABORATORS[0].avatar!,
        color: '#a1ced6',
        blockId: 'blk_105',
        lastActive: Date.now(),
      },
      {
        id: 'usr_demo_3',
        name: 'Marcus Vance',
        email: 'marcus@quillpad.app',
        avatar: DEMO_COLLABORATORS[1].avatar!,
        color: '#f472b6',
        blockId: 'blk_110',
        lastActive: Date.now(),
      },
    ];

    setCursors(initialCursors);

    // Periodically simulate subtle presence movement
    const interval = setInterval(() => {
      setCursors((prev) =>
        prev.map((c) => ({
          ...c,
          lastActive: Date.now(),
        }))
      );
    }, 12000);

    return () => clearInterval(interval);
  }, []);

  const openShareModal = () => setIsShareModalOpen(true);
  const closeShareModal = () => setIsShareModalOpen(false);

  const broadcastCursor = (blockId?: string, x?: number, y?: number) => {
    // Allows local user or synced peers to broadcast position
  };

  return (
    <CollabContext.Provider
      value={{
        activeCollaborators,
        cursors,
        isShareModalOpen,
        openShareModal,
        closeShareModal,
        broadcastCursor,
      }}
    >
      {children}
    </CollabContext.Provider>
  );
};

export const useCollab = () => {
  const context = useContext(CollabContext);
  if (!context) {
    throw new Error('useCollab must be used within a CollabProvider');
  }
  return context;
};
