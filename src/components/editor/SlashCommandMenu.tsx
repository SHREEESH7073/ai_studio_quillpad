import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Type,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  CheckSquare,
  Quote,
  Code2,
  Minus,
  Image as ImageIcon,
  Table as TableIcon,
  ChevronRight,
  Bookmark,
  MessageSquare,
} from 'lucide-react';
import { BlockType } from '../../types';

export interface CommandItem {
  id: BlockType;
  title: string;
  description: string;
  icon: React.ReactNode;
  category: 'Basic' | 'Structure' | 'Media & Code';
}

const COMMANDS: CommandItem[] = [
  {
    id: 'paragraph',
    title: 'Text',
    description: 'Just start writing with plain text.',
    icon: <Type className="w-4 h-4 text-[#bfc7d6]" />,
    category: 'Basic',
  },
  {
    id: 'heading_1',
    title: 'Heading 1',
    description: 'Big section heading.',
    icon: <Heading1 className="w-4 h-4 text-[#a1ced6]" />,
    category: 'Basic',
  },
  {
    id: 'heading_2',
    title: 'Heading 2',
    description: 'Medium section heading.',
    icon: <Heading2 className="w-4 h-4 text-[#a1ced6]" />,
    category: 'Basic',
  },
  {
    id: 'heading_3',
    title: 'Heading 3',
    description: 'Small section heading.',
    icon: <Heading3 className="w-4 h-4 text-[#a1ced6]" />,
    category: 'Basic',
  },
  {
    id: 'to_do',
    title: 'To-do list',
    description: 'Track tasks with a checkbox.',
    icon: <CheckSquare className="w-4 h-4 text-[#34d399]" />,
    category: 'Basic',
  },
  {
    id: 'bulleted_list_item',
    title: 'Bulleted list',
    description: 'Create a simple bulleted list.',
    icon: <List className="w-4 h-4 text-[#bfc7d6]" />,
    category: 'Basic',
  },
  {
    id: 'numbered_list_item',
    title: 'Numbered list',
    description: 'Create a list with numbering.',
    icon: <ListOrdered className="w-4 h-4 text-[#bfc7d6]" />,
    category: 'Basic',
  },
  {
    id: 'quote',
    title: 'Quote',
    description: 'Capture a quote or emphasis callout.',
    icon: <Quote className="w-4 h-4 text-[#fbbf24]" />,
    category: 'Basic',
  },
  {
    id: 'divider',
    title: 'Divider',
    description: 'Visually divide sections with a line.',
    icon: <Minus className="w-4 h-4 text-[#8b98a5]" />,
    category: 'Basic',
  },
  {
    id: 'code',
    title: 'Code block',
    description: 'Code snippet with syntax & copy button.',
    icon: <Code2 className="w-4 h-4 text-[#c084fc]" />,
    category: 'Media & Code',
  },
  {
    id: 'table',
    title: 'Table',
    description: 'Add a multi-column structured table.',
    icon: <TableIcon className="w-4 h-4 text-[#38bdf8]" />,
    category: 'Structure',
  },
  {
    id: 'toggle',
    title: 'Toggle list',
    description: 'Hide and reveal nested content.',
    icon: <ChevronRight className="w-4 h-4 text-[#a1ced6]" />,
    category: 'Structure',
  },
  {
    id: 'callout',
    title: 'Callout',
    description: 'Make writing stand out with an icon.',
    icon: <MessageSquare className="w-4 h-4 text-[#fbbf24]" />,
    category: 'Basic',
  },
  {
    id: 'image',
    title: 'Image',
    description: 'Embed an image with caption.',
    icon: <ImageIcon className="w-4 h-4 text-[#f472b6]" />,
    category: 'Media & Code',
  },
  {
    id: 'bookmark',
    title: 'Web Bookmark',
    description: 'Preview link with title and favicon.',
    icon: <Bookmark className="w-4 h-4 text-[#a1ced6]" />,
    category: 'Media & Code',
  },
];

interface SlashCommandMenuProps {
  isOpen: boolean;
  filter: string;
  position?: { top: number; left: number };
  onSelect: (type: BlockType) => void;
  onClose: () => void;
}

export const SlashCommandMenu: React.FC<SlashCommandMenuProps> = ({
  isOpen,
  filter,
  position,
  onSelect,
  onClose,
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);

  const cleanFilter = filter.replace('/', '').toLowerCase().trim();

  const filteredCommands = COMMANDS.filter(
    (c) =>
      c.title.toLowerCase().includes(cleanFilter) ||
      c.description.toLowerCase().includes(cleanFilter) ||
      c.id.toLowerCase().includes(cleanFilter)
  );

  useEffect(() => {
    setSelectedIndex(0);
  }, [filter]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredCommands.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filteredCommands.length) % Math.max(1, filteredCommands.length));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredCommands[selectedIndex]) {
          onSelect(filteredCommands[selectedIndex].id);
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredCommands, selectedIndex, onSelect, onClose]);

  if (!isOpen || filteredCommands.length === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        ref={menuRef}
        initial={{ opacity: 0, scale: 0.95, y: 5 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.12 }}
        className="absolute z-50 w-72 max-h-80 overflow-y-auto bg-[#141b24] border border-[#232e3d] rounded-2xl shadow-2xl p-1.5 text-[#bfc7d6]"
        style={{
          top: position?.top ?? 30,
          left: Math.min(position?.left ?? 0, window.innerWidth - 300),
        }}
      >
        <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#5d6778]">
          Basic & Advanced Blocks
        </div>

        {filteredCommands.map((cmd, idx) => {
          const isSelected = idx === selectedIndex;
          return (
            <button
              key={cmd.id}
              onClick={() => onSelect(cmd.id)}
              onMouseEnter={() => setSelectedIndex(idx)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-colors ${
                isSelected ? 'bg-[#1e2736] text-white' : 'text-[#bfc7d6] hover:bg-[#1a2332]'
              }`}
            >
              <div className="w-7 h-7 rounded-lg bg-[#0f141b] border border-[#232e3d] flex items-center justify-center flex-shrink-0">
                {cmd.icon}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white truncate">{cmd.title}</div>
                <div className="text-[11px] text-[#5d6778] truncate">{cmd.description}</div>
              </div>
            </button>
          );
        })}
      </motion.div>
    </AnimatePresence>
  );
};
