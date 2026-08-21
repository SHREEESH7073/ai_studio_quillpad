import React, { useState, useRef } from 'react';
import { GripVertical, Plus, MoreVertical, Trash2, Copy, ArrowUp, ArrowDown, Repeat } from 'lucide-react';
import { Block, BlockType, CollaboratorCursor } from '../../types';
import {
  ParagraphRenderer,
  HeadingRenderer,
  TodoRenderer,
  ListRenderer,
  QuoteRenderer,
  CodeRenderer,
  DividerRenderer,
  ImageRenderer,
  TableRenderer,
  ToggleRenderer,
  BookmarkRenderer,
  CalloutRenderer,
} from './BlockRenderers';

interface BlockRowProps {
  block: Block;
  index: number;
  collaboratorOnBlock?: CollaboratorCursor;
  onUpdate: (id: string, content: any) => void;
  onChangeType: (id: string, type: BlockType) => void;
  onInsertBelow: (index: number) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onKeyDown?: (e: React.KeyboardEvent, index: number) => void;
  onTriggerSlash?: (query: string, rect: DOMRect, index: number) => void;
  onDragStart?: (e: React.DragEvent, index: number) => void;
  onDragOver?: (e: React.DragEvent, index: number) => void;
  onDrop?: (e: React.DragEvent, index: number) => void;
}

export const BlockRow: React.FC<BlockRowProps> = ({
  block,
  index,
  collaboratorOnBlock,
  onUpdate,
  onChangeType,
  onInsertBelow,
  onDelete,
  onDuplicate,
  onMoveUp,
  onMoveDown,
  onKeyDown,
  onTriggerSlash,
  onDragStart,
  onDragOver,
  onDrop,
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showTurnInto, setShowTurnInto] = useState(false);
  const rowRef = useRef<HTMLDivElement>(null);

  const renderContent = () => {
    const props = {
      block,
      index,
      onUpdate: (content: any) => onUpdate(block.id, content),
      onKeyDown: (e: React.KeyboardEvent) => onKeyDown?.(e, index),
      onTriggerSlash: (q: string, rect: DOMRect) => onTriggerSlash?.(q, rect, index),
    };

    switch (block.type) {
      case 'heading_1':
      case 'heading_2':
      case 'heading_3':
        return <HeadingRenderer {...props} />;
      case 'to_do':
        return <TodoRenderer {...props} />;
      case 'bulleted_list_item':
      case 'numbered_list_item':
        return <ListRenderer {...props} />;
      case 'quote':
        return <QuoteRenderer {...props} />;
      case 'code':
        return <CodeRenderer {...props} />;
      case 'divider':
        return <DividerRenderer />;
      case 'image':
        return <ImageRenderer {...props} />;
      case 'table':
        return <TableRenderer {...props} />;
      case 'toggle':
        return <ToggleRenderer {...props} />;
      case 'bookmark':
        return <BookmarkRenderer {...props} />;
      case 'callout':
        return <CalloutRenderer {...props} />;
      case 'paragraph':
      default:
        return <ParagraphRenderer {...props} />;
    }
  };

  return (
    <div
      ref={rowRef}
      draggable
      onDragStart={(e) => onDragStart?.(e, index)}
      onDragOver={(e) => onDragOver?.(e, index)}
      onDrop={(e) => onDrop?.(e, index)}
      className="group relative flex items-start gap-1 py-1 rounded-lg hover:bg-[#141b24]/40 transition-colors"
    >
      {/* Collaborator Presence Glow & Name Tag */}
      {collaboratorOnBlock && (
        <div
          className="absolute -top-3 right-2 z-20 flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold text-[#0f141b] shadow-md animate-pulse"
          style={{ backgroundColor: collaboratorOnBlock.color }}
        >
          <img
            src={collaboratorOnBlock.avatar}
            alt=""
            className="w-3.5 h-3.5 rounded-full object-cover"
          />
          <span>{collaboratorOnBlock.name}</span>
        </div>
      )}

      {/* Block Controls (Hover on Desktop, Tap on Mobile) */}
      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity mt-1 select-none flex-shrink-0">
        <button
          type="button"
          onClick={() => onInsertBelow(index)}
          className="p-1 text-[#5d6778] hover:text-[#bfc7d6] hover:bg-[#1e2736] rounded"
          title="Click to add a block below"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setShowMenu(!showMenu)}
            className="cursor-grab active:cursor-grabbing p-1 text-[#5d6778] hover:text-[#bfc7d6] hover:bg-[#1e2736] rounded"
            title="Drag to move, click for menu"
          >
            <GripVertical className="w-3.5 h-3.5" />
          </button>

          {/* Block Action Popup Menu */}
          {showMenu && (
            <div
              className="absolute left-0 top-6 z-50 w-48 bg-[#141b24] border border-[#232e3d] rounded-xl shadow-2xl p-1 text-xs text-[#bfc7d6]"
              onMouseLeave={() => {
                setShowMenu(false);
                setShowTurnInto(false);
              }}
            >
              <button
                onClick={() => {
                  onDelete(block.id);
                  setShowMenu(false);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[#f87171] hover:bg-[#f87171]/10 text-left transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Block</span>
              </button>

              <button
                onClick={() => {
                  onDuplicate(block.id);
                  setShowMenu(false);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-[#1e2736] text-left transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Duplicate</span>
              </button>

              <button
                onClick={() => {
                  onMoveUp(index);
                  setShowMenu(false);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-[#1e2736] text-left transition-colors"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                <span>Move Up</span>
              </button>

              <button
                onClick={() => {
                  onMoveDown(index);
                  setShowMenu(false);
                }}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-[#1e2736] text-left transition-colors"
              >
                <ArrowDown className="w-3.5 h-3.5" />
                <span>Move Down</span>
              </button>

              <div className="my-1 border-t border-[#232e3d]" />

              <div className="px-2 py-1 text-[10px] font-semibold uppercase text-[#5d6778]">
                Turn into
              </div>

              {(['paragraph', 'heading_1', 'heading_2', 'heading_3', 'to_do', 'bulleted_list_item', 'quote', 'code', 'callout'] as BlockType[]).map(
                (type) => (
                  <button
                    key={type}
                    onClick={() => {
                      onChangeType(block.id, type);
                      setShowMenu(false);
                    }}
                    className={`w-full text-left px-2.5 py-1 rounded-md capitalize transition-colors ${
                      block.type === type ? 'text-[#a1ced6] font-medium bg-[#a1ced6]/10' : 'hover:bg-[#1e2736]'
                    }`}
                  >
                    {type.replace(/_/g, ' ')}
                  </button>
                )
              )}
            </div>
          )}
        </div>
      </div>

      {/* Block Body */}
      <div className="flex-1 min-w-0">{renderContent()}</div>
    </div>
  );
};
