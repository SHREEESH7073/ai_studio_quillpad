import React from 'react';
import { FileQuestion, ArrowLeft } from 'lucide-react';

interface NotFoundViewProps {
  onBackToHome: () => void;
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({ onBackToHome }) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4 bg-[#0f141b]">
      <div className="w-16 h-16 rounded-2xl bg-[#141b24] border border-[#232e3d] flex items-center justify-center text-[#a1ced6]">
        <FileQuestion className="w-8 h-8" />
      </div>
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-white">Document Not Found</h2>
        <p className="text-xs text-[#8b98a5] max-w-sm">
          This document might have been deleted, moved, or you might not have permission to access it.
        </p>
      </div>
      <button
        onClick={onBackToHome}
        className="flex items-center gap-2 px-4 py-2 bg-[#a1ced6] hover:bg-[#b8e1e8] text-[#0f141b] text-xs font-semibold rounded-xl transition-all shadow"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Return to All Notes</span>
      </button>
    </div>
  );
};
