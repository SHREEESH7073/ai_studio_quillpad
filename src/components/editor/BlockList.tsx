import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Block, BlockType, CollaboratorCursor } from '../../types';
import { api } from '../../lib/api';
import { BlockRow } from './BlockRow';
import { SlashCommandMenu } from './SlashCommandMenu';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useCollab } from '../../context/CollabContext';
import { PageEditorSkeleton } from '../ui/Skeleton';

interface BlockListProps {
  pageId: string;
}

export const BlockList: React.FC<BlockListProps> = ({ pageId }) => {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [slashMenu, setSlashMenu] = useState<{
    isOpen: boolean;
    blockIndex: number;
    query: string;
    position?: { top: number; left: number };
  }>({
    isOpen: false,
    blockIndex: -1,
    query: '',
  });

  const { showToast } = useWorkspace();
  const { cursors } = useCollab();
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch blocks on page switch
  const fetchBlocks = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.blocks.getByPage(pageId);
      if (res.success && res.data?.blocks) {
        setBlocks(res.data.blocks);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [pageId]);

  useEffect(() => {
    fetchBlocks();
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [fetchBlocks]);

  // Debounced batch save to server
  const scheduleSave = (updatedBlocks: Block[]) => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(async () => {
      try {
        await api.blocks.batchUpdate(pageId, updatedBlocks);
      } catch (err) {
        console.error('Failed to sync blocks:', err);
      }
    }, 400);
  };

  const handleUpdateBlock = (blockId: string, content: any) => {
    setBlocks((prev) => {
      const next = prev.map((b) => (b.id === blockId ? { ...b, content: { ...b.content, ...content } } : b));
      scheduleSave(next);
      return next;
    });
  };

  const handleChangeType = (blockId: string, type: BlockType) => {
    setBlocks((prev) => {
      const next = prev.map((b) => (b.id === blockId ? { ...b, type } : b));
      scheduleSave(next);
      return next;
    });
  };

  const handleInsertBelow = (index: number, type: BlockType = 'paragraph') => {
    const newBlock: Block = {
      id: `blk_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      pageId,
      type,
      content: { text: '' },
      order: index + 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setBlocks((prev) => {
      const next = [...prev];
      next.splice(index + 1, 0, newBlock);
      const reindexed = next.map((b, idx) => ({ ...b, order: idx }));
      scheduleSave(reindexed);
      return reindexed;
    });
  };

  const handleDeleteBlock = (blockId: string) => {
    if (blocks.length <= 1) {
      // Keep at least one empty block
      setBlocks((prev) => prev.map((b) => (b.id === blockId ? { ...b, type: 'paragraph', content: { text: '' } } : b)));
      return;
    }

    setBlocks((prev) => {
      const next = prev.filter((b) => b.id !== blockId).map((b, idx) => ({ ...b, order: idx }));
      scheduleSave(next);
      return next;
    });
  };

  const handleDuplicateBlock = (blockId: string) => {
    const target = blocks.find((b) => b.id === blockId);
    if (!target) return;

    const dupBlock: Block = {
      ...target,
      id: `blk_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      order: target.order + 1,
    };

    setBlocks((prev) => {
      const idx = prev.findIndex((b) => b.id === blockId);
      const next = [...prev];
      next.splice(idx + 1, 0, dupBlock);
      const reindexed = next.map((b, i) => ({ ...b, order: i }));
      scheduleSave(reindexed);
      return reindexed;
    });
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    setBlocks((prev) => {
      const next = [...prev];
      const temp = next[index - 1];
      next[index - 1] = next[index];
      next[index] = temp;
      const reindexed = next.map((b, i) => ({ ...b, order: i }));
      scheduleSave(reindexed);
      return reindexed;
    });
  };

  const handleMoveDown = (index: number) => {
    if (index >= blocks.length - 1) return;
    setBlocks((prev) => {
      const next = [...prev];
      const temp = next[index + 1];
      next[index + 1] = next[index];
      next[index] = temp;
      const reindexed = next.map((b, i) => ({ ...b, order: i }));
      scheduleSave(reindexed);
      return reindexed;
    });
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.setData('text/plain', index.toString());
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === targetIndex) return;

    setBlocks((prev) => {
      const next = [...prev];
      const [draggedItem] = next.splice(draggedIndex, 1);
      next.splice(targetIndex, 0, draggedItem);
      const reindexed = next.map((b, idx) => ({ ...b, order: idx }));
      scheduleSave(reindexed);
      return reindexed;
    });

    setDraggedIndex(null);
  };

  const handleTriggerSlash = (query: string, rect: DOMRect, index: number) => {
    setSlashMenu({
      isOpen: true,
      blockIndex: index,
      query,
      position: {
        top: rect.bottom + window.scrollY,
        left: rect.left + window.scrollX,
      },
    });
  };

  const handleSelectSlashCommand = (type: BlockType) => {
    if (slashMenu.blockIndex !== -1 && blocks[slashMenu.blockIndex]) {
      const targetBlock = blocks[slashMenu.blockIndex];
      // Clean leading slash from text
      const cleanText = (targetBlock.content?.text || '').replace(/^\/[a-zA-Z0-9_-]*/, '').trim();

      handleChangeType(targetBlock.id, type);
      handleUpdateBlock(targetBlock.id, { text: cleanText });
    }
    setSlashMenu({ isOpen: false, blockIndex: -1, query: '' });
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      const currentBlock = blocks[index];
      if (
        currentBlock.type === 'code' ||
        currentBlock.type === 'table'
      ) {
        return; // Allow multiline within code and table
      }

      e.preventDefault();
      handleInsertBelow(index);
    } else if (e.key === 'Backspace') {
      const currentBlock = blocks[index];
      const text = currentBlock.content?.text || '';
      if (!text && blocks.length > 1) {
        e.preventDefault();
        handleDeleteBlock(currentBlock.id);
      }
    }
  };

  if (isLoading) {
    return <PageEditorSkeleton />;
  }

  return (
    <div className="relative w-full space-y-1 pb-32">
      {blocks.map((block, idx) => {
        const collab = cursors.find((c) => c.blockId === block.id);
        return (
          <BlockRow
            key={block.id}
            block={block}
            index={idx}
            collaboratorOnBlock={collab}
            onUpdate={handleUpdateBlock}
            onChangeType={handleChangeType}
            onInsertBelow={handleInsertBelow}
            onDelete={handleDeleteBlock}
            onDuplicate={handleDuplicateBlock}
            onMoveUp={handleMoveUp}
            onMoveDown={handleMoveDown}
            onKeyDown={handleKeyDown}
            onTriggerSlash={handleTriggerSlash}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          />
        );
      })}

      {/* Empty bottom area click to append block */}
      <div
        onClick={() => handleInsertBelow(blocks.length - 1)}
        className="w-full h-24 cursor-text"
      />

      {/* Slash Command Quick Popup */}
      <SlashCommandMenu
        isOpen={slashMenu.isOpen}
        filter={slashMenu.query}
        position={slashMenu.position}
        onSelect={handleSelectSlashCommand}
        onClose={() => setSlashMenu({ isOpen: false, blockIndex: -1, query: '' })}
      />
    </div>
  );
};
