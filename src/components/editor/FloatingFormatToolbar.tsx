import React from 'react';
import { Bold, Italic, Strikethrough, Code, Link as LinkIcon, Highlighter, Palette } from 'lucide-react';

interface FloatingFormatToolbarProps {
  isMobile?: boolean;
}

export const FloatingFormatToolbar: React.FC<FloatingFormatToolbarProps> = ({ isMobile }) => {
  const formatSelection = (command: string, value: string | undefined = undefined) => {
    document.execCommand(command, false, value);
  };

  const handleCreateLink = () => {
    const url = prompt('Enter link URL:');
    if (url) {
      document.execCommand('createLink', false, url);
    }
  };

  if (isMobile) {
    return (
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#141b24] border-t border-[#232e3d] px-4 py-2 flex items-center justify-around text-[#bfc7d6] md:hidden shadow-lg">
        <button
          onClick={() => formatSelection('bold')}
          className="p-2 rounded-lg hover:bg-[#1e2736] active:bg-[#a1ced6]/20 transition-colors"
          title="Bold"
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          onClick={() => formatSelection('italic')}
          className="p-2 rounded-lg hover:bg-[#1e2736] active:bg-[#a1ced6]/20 transition-colors"
          title="Italic"
        >
          <Italic className="w-4 h-4" />
        </button>
        <button
          onClick={() => formatSelection('strikeThrough')}
          className="p-2 rounded-lg hover:bg-[#1e2736] active:bg-[#a1ced6]/20 transition-colors"
          title="Strikethrough"
        >
          <Strikethrough className="w-4 h-4" />
        </button>
        <button
          onClick={handleCreateLink}
          className="p-2 rounded-lg hover:bg-[#1e2736] active:bg-[#a1ced6]/20 transition-colors"
          title="Add Link"
        >
          <LinkIcon className="w-4 h-4" />
        </button>
        <button
          onClick={() => formatSelection('backColor', '#3b4252')}
          className="p-2 rounded-lg hover:bg-[#1e2736] active:bg-[#a1ced6]/20 transition-colors"
          title="Highlight"
        >
          <Highlighter className="w-4 h-4 text-[#fbbf24]" />
        </button>
      </div>
    );
  }

  return null;
};
