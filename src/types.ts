export type ShareRole = 'viewer' | 'editor' | 'owner';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role?: string;
}

export interface Collaborator {
  id: string;
  user: User;
  role: ShareRole;
  addedAt: string;
}

export interface CollaboratorCursor {
  id: string;
  name: string;
  email: string;
  avatar: string;
  color: string;
  blockId?: string;
  x?: number;
  y?: number;
  lastActive: number;
}

export type BlockType =
  | 'paragraph'
  | 'heading_1'
  | 'heading_2'
  | 'heading_3'
  | 'bulleted_list_item'
  | 'numbered_list_item'
  | 'to_do'
  | 'quote'
  | 'code'
  | 'divider'
  | 'image'
  | 'table'
  | 'toggle'
  | 'bookmark'
  | 'callout';

export interface BlockContent {
  text?: string;
  checked?: boolean; // For to_do
  language?: string; // For code
  code?: string; // For code
  url?: string; // For image / bookmark
  caption?: string; // For image
  aspectRatio?: string; // For image
  headers?: string[]; // For table
  rows?: string[][]; // For table
  title?: string; // For toggle / bookmark
  isOpen?: boolean; // For toggle
  description?: string; // For bookmark
  favicon?: string; // For bookmark
  previewImage?: string; // For bookmark
  icon?: string; // For callout
}

export interface Block {
  id: string;
  pageId: string;
  type: BlockType;
  content: BlockContent;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface Page {
  id: string;
  title: string;
  icon?: string;
  coverImage?: string;
  parentPageId: string | null;
  workspaceId: string;
  order: number;
  createdAt: string;
  updatedAt: string;
  isFavorite?: boolean;
  isArchived?: boolean;
  createdBy: {
    id: string;
    name: string;
    avatar?: string;
  };
  lastEditedBy: {
    id: string;
    name: string;
    avatar?: string;
  };
  collaborators?: Collaborator[];
  childPages?: Page[];
}

export interface BookmarkMetadata {
  url: string;
  title: string;
  description: string;
  favicon?: string;
  image?: string;
  siteName?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  fieldErrors?: Record<string, string>;
  error?: string;
}

export interface WorkspaceStats {
  totalPages: number;
  totalBlocks: number;
  favoritesCount: number;
  recentCollaborators: User[];
}
