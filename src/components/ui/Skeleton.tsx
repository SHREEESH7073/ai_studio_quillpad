import React from 'react';

export const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div
      className={`animate-pulse bg-[#1a2332]/60 rounded-md ${className}`}
    />
  );
};

export const PageEditorSkeleton: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto py-12 px-8 space-y-6">
      <Skeleton className="w-full h-48 rounded-xl mb-8" />
      <div className="flex items-center gap-4">
        <Skeleton className="w-12 h-12 rounded-xl" />
        <Skeleton className="w-72 h-10 rounded-lg" />
      </div>
      <div className="space-y-4 pt-6">
        <Skeleton className="w-full h-6 rounded" />
        <Skeleton className="w-5/6 h-6 rounded" />
        <Skeleton className="w-4/6 h-6 rounded" />
        <div className="pt-4 space-y-3">
          <Skeleton className="w-full h-24 rounded-lg" />
          <Skeleton className="w-3/4 h-6 rounded" />
        </div>
      </div>
    </div>
  );
};

export const SidebarTreeSkeleton: React.FC = () => {
  return (
    <div className="p-3 space-y-3">
      <Skeleton className="w-24 h-4 rounded" />
      <div className="space-y-2 pl-2">
        <Skeleton className="w-full h-7 rounded-md" />
        <Skeleton className="w-4/5 h-7 rounded-md" />
        <Skeleton className="w-3/4 h-7 rounded-md" />
        <Skeleton className="w-5/6 h-7 rounded-md" />
      </div>
    </div>
  );
};
