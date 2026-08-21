import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import path from 'path';
import { createServer as createViteServer } from 'vite';

// --- IN-MEMORY DATABASE WITH FULL DISCRIMINATOR BLOCK & RECURSIVE PAGE SUPPORT ---

interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  avatar: string;
  role: string;
}

interface PageRecord {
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
  createdBy: { id: string; name: string; avatar: string };
  lastEditedBy: { id: string; name: string; avatar: string };
  collaborators: Array<{
    id: string;
    user: { id: string; name: string; email: string; avatar: string };
    role: 'viewer' | 'editor' | 'owner';
    addedAt: string;
  }>;
}

interface BlockRecord {
  id: string;
  pageId: string;
  type: string;
  content: Record<string, any>;
  order: number;
  createdAt: string;
  updatedAt: string;
}

// Initial Demo Users
const users: UserRecord[] = [
  {
    id: 'usr_demo_1',
    name: 'Alex Morgan',
    email: 'alex@quillpad.app',
    passwordHash: 'password123', // In demo, compare directly or simulate bcrypt
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    role: 'Product Lead',
  },
  {
    id: 'usr_demo_2',
    name: 'Elena Rostova',
    email: 'elena@quillpad.app',
    passwordHash: 'password123',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    role: 'Staff Architect',
  },
  {
    id: 'usr_demo_3',
    name: 'Marcus Vance',
    email: 'marcus@quillpad.app',
    passwordHash: 'password123',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    role: 'Design System Lead',
  },
];

// Initial Recursive Pages
let pages: PageRecord[] = [
  {
    id: 'page_roadmap',
    title: '🚀 Product Roadmap 2026',
    icon: '🚀',
    coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
    parentPageId: null,
    workspaceId: 'ws_default',
    order: 0,
    isFavorite: true,
    createdAt: '2026-08-01T10:00:00.000Z',
    updatedAt: '2026-08-20T14:32:00.000Z',
    createdBy: { id: 'usr_demo_1', name: 'Alex Morgan', avatar: users[0].avatar },
    lastEditedBy: { id: 'usr_demo_2', name: 'Elena Rostova', avatar: users[1].avatar },
    collaborators: [
      { id: 'collab_1', user: users[0], role: 'owner', addedAt: '2026-08-01T10:00:00.000Z' },
      { id: 'collab_2', user: users[1], role: 'editor', addedAt: '2026-08-05T12:00:00.000Z' },
      { id: 'collab_3', user: users[2], role: 'viewer', addedAt: '2026-08-10T09:00:00.000Z' },
    ],
  },
  {
    id: 'page_sprint_q3',
    title: '⚡ Q3 Sprint Planning & Epics',
    icon: '⚡',
    coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&auto=format&fit=crop&q=80',
    parentPageId: 'page_roadmap',
    workspaceId: 'ws_default',
    order: 0,
    isFavorite: false,
    createdAt: '2026-08-02T11:30:00.000Z',
    updatedAt: '2026-08-18T16:15:00.000Z',
    createdBy: { id: 'usr_demo_1', name: 'Alex Morgan', avatar: users[0].avatar },
    lastEditedBy: { id: 'usr_demo_1', name: 'Alex Morgan', avatar: users[0].avatar },
    collaborators: [
      { id: 'collab_4', user: users[0], role: 'owner', addedAt: '2026-08-02T11:30:00.000Z' },
      { id: 'collab_5', user: users[1], role: 'editor', addedAt: '2026-08-05T12:00:00.000Z' },
    ],
  },
  {
    id: 'page_mobile_app_spec',
    title: '📱 Native Mobile Specs',
    icon: '📱',
    coverImage: undefined,
    parentPageId: 'page_sprint_q3',
    workspaceId: 'ws_default',
    order: 0,
    isFavorite: false,
    createdAt: '2026-08-03T09:00:00.000Z',
    updatedAt: '2026-08-15T11:20:00.000Z',
    createdBy: { id: 'usr_demo_2', name: 'Elena Rostova', avatar: users[1].avatar },
    lastEditedBy: { id: 'usr_demo_2', name: 'Elena Rostova', avatar: users[1].avatar },
    collaborators: [
      { id: 'collab_6', user: users[0], role: 'editor', addedAt: '2026-08-03T09:00:00.000Z' },
    ],
  },
  {
    id: 'page_engineering_kb',
    title: '📚 Engineering Knowledge Base',
    icon: '📚',
    coverImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&auto=format&fit=crop&q=80',
    parentPageId: null,
    workspaceId: 'ws_default',
    order: 1,
    isFavorite: true,
    createdAt: '2026-08-01T08:00:00.000Z',
    updatedAt: '2026-08-19T09:12:00.000Z',
    createdBy: { id: 'usr_demo_2', name: 'Elena Rostova', avatar: users[1].avatar },
    lastEditedBy: { id: 'usr_demo_2', name: 'Elena Rostova', avatar: users[1].avatar },
    collaborators: [
      { id: 'collab_7', user: users[0], role: 'editor', addedAt: '2026-08-01T08:00:00.000Z' },
      { id: 'collab_8', user: users[1], role: 'owner', addedAt: '2026-08-01T08:00:00.000Z' },
    ],
  },
  {
    id: 'page_architecture_guidelines',
    title: '🏗️ Frontend Architecture & RFCs',
    icon: '🏗️',
    coverImage: undefined,
    parentPageId: 'page_engineering_kb',
    workspaceId: 'ws_default',
    order: 0,
    isFavorite: false,
    createdAt: '2026-08-04T14:00:00.000Z',
    updatedAt: '2026-08-17T18:40:00.000Z',
    createdBy: { id: 'usr_demo_2', name: 'Elena Rostova', avatar: users[1].avatar },
    lastEditedBy: { id: 'usr_demo_2', name: 'Elena Rostova', avatar: users[1].avatar },
    collaborators: [],
  },
  {
    id: 'page_brand_design',
    title: '🎨 Brand Design System',
    icon: '🎨',
    coverImage: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=1200&auto=format&fit=crop&q=80',
    parentPageId: null,
    workspaceId: 'ws_default',
    order: 2,
    isFavorite: false,
    createdAt: '2026-08-02T13:00:00.000Z',
    updatedAt: '2026-08-20T10:00:00.000Z',
    createdBy: { id: 'usr_demo_3', name: 'Marcus Vance', avatar: users[2].avatar },
    lastEditedBy: { id: 'usr_demo_3', name: 'Marcus Vance', avatar: users[2].avatar },
    collaborators: [
      { id: 'collab_9', user: users[2], role: 'owner', addedAt: '2026-08-02T13:00:00.000Z' },
    ],
  },
  {
    id: 'page_weekly_todos',
    title: '✅ Weekly Sprints & Launch Checklist',
    icon: '✅',
    coverImage: undefined,
    parentPageId: null,
    workspaceId: 'ws_default',
    order: 3,
    isFavorite: true,
    createdAt: '2026-08-05T08:00:00.000Z',
    updatedAt: '2026-08-21T02:10:00.000Z',
    createdBy: { id: 'usr_demo_1', name: 'Alex Morgan', avatar: users[0].avatar },
    lastEditedBy: { id: 'usr_demo_1', name: 'Alex Morgan', avatar: users[0].avatar },
    collaborators: [],
  },
];

// Initial Polymorphic Blocks
let blocks: BlockRecord[] = [
  // Blocks for Product Roadmap
  {
    id: 'blk_101',
    pageId: 'page_roadmap',
    type: 'heading_1',
    content: { text: 'Quillpad H2 Execution Strategy' },
    order: 0,
    createdAt: '2026-08-01T10:00:00.000Z',
    updatedAt: '2026-08-01T10:00:00.000Z',
  },
  {
    id: 'blk_102',
    pageId: 'page_roadmap',
    type: 'callout',
    content: {
      icon: '💡',
      text: 'Our core focus is delivering seamless recursive nested documents, sub-second block drag-and-drop, and enterprise-grade collaboration cues.',
    },
    order: 1,
    createdAt: '2026-08-01T10:05:00.000Z',
    updatedAt: '2026-08-01T10:05:00.000Z',
  },
  {
    id: 'blk_103',
    pageId: 'page_roadmap',
    type: 'paragraph',
    content: {
      text: 'Quillpad is architected with a discriminated union data structure in MongoDB and optimistic UI synchronizers in React, ensuring instant keystroke response while rotating JWT sessions silently.',
    },
    order: 2,
    createdAt: '2026-08-01T10:10:00.000Z',
    updatedAt: '2026-08-01T10:10:00.000Z',
  },
  {
    id: 'blk_104',
    pageId: 'page_roadmap',
    type: 'heading_2',
    content: { text: 'Key Deliverables & Milestones' },
    order: 3,
    createdAt: '2026-08-01T10:15:00.000Z',
    updatedAt: '2026-08-01T10:15:00.000Z',
  },
  {
    id: 'blk_105',
    pageId: 'page_roadmap',
    type: 'to_do',
    content: { text: 'Implement recursive page tree with cycle-preventing drag reparenting', checked: true },
    order: 4,
    createdAt: '2026-08-01T10:20:00.000Z',
    updatedAt: '2026-08-01T10:20:00.000Z',
  },
  {
    id: 'blk_106',
    pageId: 'page_roadmap',
    type: 'to_do',
    content: { text: 'Build 12+ polymorphic block types with slash-command quick palette', checked: true },
    order: 5,
    createdAt: '2026-08-01T10:25:00.000Z',
    updatedAt: '2026-08-01T10:25:00.000Z',
  },
  {
    id: 'blk_107',
    pageId: 'page_roadmap',
    type: 'to_do',
    content: { text: 'Add live collaborator presence bubbles and Share role management', checked: true },
    order: 6,
    createdAt: '2026-08-01T10:30:00.000Z',
    updatedAt: '2026-08-01T10:30:00.000Z',
  },
  {
    id: 'blk_108',
    pageId: 'page_roadmap',
    type: 'divider',
    content: {},
    order: 7,
    createdAt: '2026-08-01T10:35:00.000Z',
    updatedAt: '2026-08-01T10:35:00.000Z',
  },
  {
    id: 'blk_109',
    pageId: 'page_roadmap',
    type: 'heading_3',
    content: { text: 'Benchmark Performance Matrix' },
    order: 8,
    createdAt: '2026-08-01T10:40:00.000Z',
    updatedAt: '2026-08-01T10:40:00.000Z',
  },
  {
    id: 'blk_110',
    pageId: 'page_roadmap',
    type: 'table',
    content: {
      headers: ['Feature Domain', 'Target Latency', 'Current Status', 'Lead Owner'],
      rows: [
        ['Block Keystroke Sync', '< 16ms (60fps)', 'Optimistic UI + Debounce', 'Alex M.'],
        ['Page Reparenting Cycle Check', '< 5ms', 'O(V+E) Ancestor Walk', 'Elena R.'],
        ['JWT Silent Token Rotation', 'Zero User Interruption', 'HttpOnly Cookie Flow', 'Security Team'],
        ['URL Bookmark Card Enrichment', '< 250ms cached', 'Server Metadata Proxy', 'Marcus V.'],
      ],
    },
    order: 9,
    createdAt: '2026-08-01T10:45:00.000Z',
    updatedAt: '2026-08-01T10:45:00.000Z',
  },
  {
    id: 'blk_111',
    pageId: 'page_roadmap',
    type: 'quote',
    content: {
      text: '"Simplicity is about subtracting the obvious and adding the meaningful." — John Maeda',
    },
    order: 10,
    createdAt: '2026-08-01T10:50:00.000Z',
    updatedAt: '2026-08-01T10:50:00.000Z',
  },
  {
    id: 'blk_112',
    pageId: 'page_roadmap',
    type: 'code',
    content: {
      language: 'typescript',
      code: `// Polymorphic Block Schema with Mongoose Discriminators
const blockSchema = new Schema({
  pageId: { type: Schema.Types.ObjectId, ref: 'Page', required: true },
  order: { type: Number, required: true },
  type: { type: String, required: true }
}, { discriminatorKey: 'type', timestamps: true });`,
    },
    order: 11,
    createdAt: '2026-08-01T10:55:00.000Z',
    updatedAt: '2026-08-01T10:55:00.000Z',
  },
  {
    id: 'blk_113',
    pageId: 'page_roadmap',
    type: 'toggle',
    content: {
      title: '🔍 Click to view Deep Technical Architecture Notes',
      isOpen: false,
      childrenText:
        'All client requests use Bearer or HttpOnly refresh cookies. When a 401 is encountered, the frontend queue intercepts and triggers silent refresh before seamlessly resuming inflight requests without jarring the user experience.',
    },
    order: 12,
    createdAt: '2026-08-01T11:00:00.000Z',
    updatedAt: '2026-08-01T11:00:00.000Z',
  },
  {
    id: 'blk_114',
    pageId: 'page_roadmap',
    type: 'bookmark',
    content: {
      url: 'https://github.com/microsoft/TypeScript',
      title: 'TypeScript: JavaScript With Syntax For Types',
      description: 'TypeScript extends JavaScript by adding types to the language, speeding up development and catching errors before runtime.',
      favicon: 'https://www.typescriptlang.org/favicon-32x32.png',
      previewImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&auto=format&fit=crop&q=80',
    },
    order: 13,
    createdAt: '2026-08-01T11:05:00.000Z',
    updatedAt: '2026-08-01T11:05:00.000Z',
  },
  // Blocks for Weekly Sprints & To-Dos
  {
    id: 'blk_201',
    pageId: 'page_weekly_todos',
    type: 'heading_1',
    content: { text: 'Sprint Launch Checklist' },
    order: 0,
    createdAt: '2026-08-05T08:00:00.000Z',
    updatedAt: '2026-08-05T08:00:00.000Z',
  },
  {
    id: 'blk_202',
    pageId: 'page_weekly_todos',
    type: 'paragraph',
    content: { text: 'Track all actionable items for the upcoming product release.' },
    order: 1,
    createdAt: '2026-08-05T08:05:00.000Z',
    updatedAt: '2026-08-05T08:05:00.000Z',
  },
  {
    id: 'blk_203',
    pageId: 'page_weekly_todos',
    type: 'to_do',
    content: { text: 'Verify recursive page tree renders child nodes with drag indentation', checked: true },
    order: 2,
    createdAt: '2026-08-05T08:10:00.000Z',
    updatedAt: '2026-08-05T08:10:00.000Z',
  },
  {
    id: 'blk_204',
    pageId: 'page_weekly_todos',
    type: 'to_do',
    content: { text: 'Support slash command (/) with keyboard arrow selection', checked: true },
    order: 3,
    createdAt: '2026-08-05T08:15:00.000Z',
    updatedAt: '2026-08-05T08:15:00.000Z',
  },
  {
    id: 'blk_205',
    pageId: 'page_weekly_todos',
    type: 'to_do',
    content: { text: 'Format toolbar with inline bold, italic, code & highlight badges', checked: true },
    order: 4,
    createdAt: '2026-08-05T08:20:00.000Z',
    updatedAt: '2026-08-05T08:20:00.000Z',
  },
  {
    id: 'blk_206',
    pageId: 'page_weekly_todos',
    type: 'bulleted_list_item',
    content: { text: 'Mobile responsive drawer toggle with fixed bottom formatting toolbar' },
    order: 5,
    createdAt: '2026-08-05T08:25:00.000Z',
    updatedAt: '2026-08-05T08:25:00.000Z',
  },
  {
    id: 'blk_207',
    pageId: 'page_weekly_todos',
    type: 'bulleted_list_item',
    content: { text: 'Live presence avatars and collaborator invitations with role toggles' },
    order: 6,
    createdAt: '2026-08-05T08:30:00.000Z',
    updatedAt: '2026-08-05T08:30:00.000Z',
  },
];

// Helper: Check if targetParentId is a descendant of pageId (Cycle prevention)
function isDescendant(pageId: string, potentialDescendantId: string | null): boolean {
  if (!potentialDescendantId) return false;
  if (pageId === potentialDescendantId) return true;

  let currentId: string | null = potentialDescendantId;
  const visited = new Set<string>();

  while (currentId) {
    if (visited.has(currentId)) break;
    visited.add(currentId);

    const currentPage = pages.find((p) => p.id === currentId);
    if (!currentPage) break;
    if (currentPage.parentPageId === pageId) return true;
    currentId = currentPage.parentPageId;
  }
  return false;
}

// Helper: Build ancestor chain for breadcrumbs
function getAncestors(pageId: string): PageRecord[] {
  const ancestors: PageRecord[] = [];
  let current = pages.find((p) => p.id === pageId);
  const visited = new Set<string>();

  while (current && current.parentPageId && !visited.has(current.id)) {
    visited.add(current.id);
    const parent = pages.find((p) => p.id === current?.parentPageId);
    if (parent) {
      ancestors.unshift(parent);
      current = parent;
    } else {
      break;
    }
  }
  return ancestors;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json());
  app.use(cookieParser());

  // Mock Current Authenticated User (Alex Morgan)
  let activeUser = users[0];

  // ==========================================
  // AUTH API ENDPOINTS
  // ==========================================

  app.post('/api/v1/auth/login', (req, res) => {
    const { email, password } = req.body;
    const fieldErrors: Record<string, string> = {};

    if (!email || !email.includes('@')) {
      fieldErrors.email = 'Please provide a valid email address.';
    }
    if (!password || password.length < 6) {
      fieldErrors.password = 'Password must be at least 6 characters.';
    }

    if (Object.keys(fieldErrors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        fieldErrors,
      });
    }

    const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!found || found.passwordHash !== password) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
        fieldErrors: { email: 'Invalid email or password combination' },
      });
    }

    activeUser = found;

    // Set secure HTTP-only cookies (SameSite=None; Secure for modern environments)
    res.cookie('quillpad_access_token', 'mock_jwt_access_' + activeUser.id, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      maxAge: 15 * 60 * 1000, // 15 mins
    });
    res.cookie('quillpad_refresh_token', 'mock_jwt_refresh_' + activeUser.id, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return res.json({
      success: true,
      data: {
        user: {
          id: activeUser.id,
          name: activeUser.name,
          email: activeUser.email,
          avatar: activeUser.avatar,
          role: activeUser.role,
        },
      },
    });
  });

  app.post('/api/v1/auth/register', (req, res) => {
    const { name, email, password } = req.body;
    const fieldErrors: Record<string, string> = {};

    if (!name || name.trim().length < 2) {
      fieldErrors.name = 'Name must be at least 2 characters.';
    }
    if (!email || !email.includes('@')) {
      fieldErrors.email = 'Please enter a valid email address.';
    }
    if (!password || password.length < 6) {
      fieldErrors.password = 'Password must be at least 6 characters.';
    }

    if (Object.keys(fieldErrors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        fieldErrors,
      });
    }

    const existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists.',
        fieldErrors: { email: 'Email is already registered' },
      });
    }

    const newUser: UserRecord = {
      id: `usr_${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      passwordHash: password,
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`,
      role: 'Member',
    };
    users.push(newUser);
    activeUser = newUser;

    res.cookie('quillpad_access_token', 'mock_jwt_access_' + activeUser.id, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      maxAge: 15 * 60 * 1000,
    });
    res.cookie('quillpad_refresh_token', 'mock_jwt_refresh_' + activeUser.id, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(201).json({
      success: true,
      data: {
        user: {
          id: activeUser.id,
          name: activeUser.name,
          email: activeUser.email,
          avatar: activeUser.avatar,
          role: activeUser.role,
        },
      },
    });
  });

  app.get('/api/v1/auth/me', (req, res) => {
    return res.json({
      success: true,
      data: {
        user: {
          id: activeUser.id,
          name: activeUser.name,
          email: activeUser.email,
          avatar: activeUser.avatar,
          role: activeUser.role,
        },
      },
    });
  });

  app.post('/api/v1/auth/refresh', (req, res) => {
    // Refresh access token
    res.cookie('quillpad_access_token', 'mock_jwt_access_' + activeUser.id, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      maxAge: 15 * 60 * 1000,
    });
    return res.json({
      success: true,
      data: { refreshed: true },
    });
  });

  app.post('/api/v1/auth/logout', (req, res) => {
    res.clearCookie('quillpad_access_token');
    res.clearCookie('quillpad_refresh_token');
    return res.json({
      success: true,
      message: 'Logged out successfully',
    });
  });

  app.post('/api/v1/auth/forgot-password', (req, res) => {
    const { email } = req.body;
    if (!email || !email.includes('@')) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email address',
        fieldErrors: { email: 'Please enter a valid email' },
      });
    }
    return res.json({
      success: true,
      message: `If an account exists for ${email}, a password reset link has been dispatched.`,
    });
  });

  // ==========================================
  // PAGES API ENDPOINTS
  // ==========================================

  app.get('/api/v1/pages', (req, res) => {
    return res.json({
      success: true,
      data: {
        pages: pages.filter((p) => !p.isArchived),
      },
    });
  });

  app.get('/api/v1/pages/search', (req, res) => {
    const q = ((req.query.q as string) || '').toLowerCase().trim();
    if (!q) {
      return res.json({
        success: true,
        data: { pages: [], matchBlocks: [] },
      });
    }

    const matchingPages = pages.filter(
      (p) => !p.isArchived && p.title.toLowerCase().includes(q)
    );

    const matchingBlocks = blocks
      .filter((b) => {
        const text =
          b.content?.text ||
          b.content?.title ||
          b.content?.code ||
          b.content?.description ||
          '';
        return text.toLowerCase().includes(q);
      })
      .slice(0, 10)
      .map((b) => ({ pageId: b.pageId, block: b }));

    return res.json({
      success: true,
      data: {
        pages: matchingPages,
        matchBlocks: matchingBlocks,
      },
    });
  });

  app.get('/api/v1/pages/:id', (req, res) => {
    const { id } = req.params;
    const page = pages.find((p) => p.id === id && !p.isArchived);

    if (!page) {
      return res.status(404).json({
        success: false,
        message: 'Page not found or has been deleted.',
      });
    }

    const ancestors = getAncestors(id);
    return res.json({
      success: true,
      data: { page, ancestors },
    });
  });

  app.post('/api/v1/pages', (req, res) => {
    const { title, icon, parentPageId, coverImage } = req.body;

    const siblings = pages.filter((p) => p.parentPageId === (parentPageId || null));
    const nextOrder = siblings.length > 0 ? Math.max(...siblings.map((s) => s.order)) + 1 : 0;

    const newPage: PageRecord = {
      id: `page_${Date.now()}`,
      title: title?.trim() || 'Untitled',
      icon: icon || '📄',
      coverImage: coverImage || undefined,
      parentPageId: parentPageId || null,
      workspaceId: 'ws_default',
      order: nextOrder,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isFavorite: false,
      createdBy: { id: activeUser.id, name: activeUser.name, avatar: activeUser.avatar },
      lastEditedBy: { id: activeUser.id, name: activeUser.name, avatar: activeUser.avatar },
      collaborators: [
        { id: `collab_${Date.now()}`, user: activeUser, role: 'owner', addedAt: new Date().toISOString() },
      ],
    };

    pages.push(newPage);

    // Seed initial empty paragraph block
    const initialBlock: BlockRecord = {
      id: `blk_${Date.now()}`,
      pageId: newPage.id,
      type: 'paragraph',
      content: { text: '' },
      order: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    blocks.push(initialBlock);

    return res.status(201).json({
      success: true,
      data: { page: newPage },
    });
  });

  app.patch('/api/v1/pages/:id', (req, res) => {
    const { id } = req.params;
    const pageIndex = pages.findIndex((p) => p.id === id);

    if (pageIndex === -1) {
      return res.status(404).json({ success: false, message: 'Page not found' });
    }

    const updates = req.body;
    pages[pageIndex] = {
      ...pages[pageIndex],
      ...updates,
      updatedAt: new Date().toISOString(),
      lastEditedBy: { id: activeUser.id, name: activeUser.name, avatar: activeUser.avatar },
    };

    return res.json({
      success: true,
      data: { page: pages[pageIndex] },
    });
  });

  app.delete('/api/v1/pages/:id', (req, res) => {
    const { id } = req.params;
    const pageIndex = pages.findIndex((p) => p.id === id);

    if (pageIndex === -1) {
      return res.status(404).json({ success: false, message: 'Page not found' });
    }

    // Soft archive or delete page and orphan its children to parent
    const target = pages[pageIndex];
    pages.forEach((p) => {
      if (p.parentPageId === id) {
        p.parentPageId = target.parentPageId;
      }
    });

    pages.splice(pageIndex, 1);
    blocks = blocks.filter((b) => b.pageId !== id);

    return res.json({
      success: true,
      message: 'Page deleted successfully',
    });
  });

  app.post('/api/v1/pages/reorder', (req, res) => {
    const { parentPageId, orderedIds } = req.body as {
      parentPageId: string | null;
      orderedIds: string[];
    };

    if (Array.isArray(orderedIds)) {
      orderedIds.forEach((id, index) => {
        const page = pages.find((p) => p.id === id);
        if (page && page.parentPageId === (parentPageId || null)) {
          page.order = index;
          page.updatedAt = new Date().toISOString();
        }
      });
    }

    return res.json({ success: true });
  });

  app.post('/api/v1/pages/reparent', (req, res) => {
    const { pageId, targetParentId, targetIndex } = req.body as {
      pageId: string;
      targetParentId: string | null;
      targetIndex?: number;
    };

    const page = pages.find((p) => p.id === pageId);
    if (!page) {
      return res.status(404).json({ success: false, message: 'Page not found' });
    }

    // CRITICAL: CYCLE DETECTION
    if (targetParentId && isDescendant(pageId, targetParentId)) {
      return res.status(400).json({
        success: false,
        message: 'Cycle detected: Cannot nest a page under its own descendant.',
      });
    }

    page.parentPageId = targetParentId || null;
    page.order = typeof targetIndex === 'number' ? targetIndex : 999;
    page.updatedAt = new Date().toISOString();

    return res.json({
      success: true,
      data: { page },
    });
  });

  app.post('/api/v1/pages/:id/favorite', (req, res) => {
    const { id } = req.params;
    const page = pages.find((p) => p.id === id);
    if (!page) return res.status(404).json({ success: false, message: 'Page not found' });

    page.isFavorite = !page.isFavorite;
    page.updatedAt = new Date().toISOString();

    return res.json({
      success: true,
      data: { page },
    });
  });

  app.post('/api/v1/pages/:id/duplicate', (req, res) => {
    const { id } = req.params;
    const page = pages.find((p) => p.id === id);
    if (!page) return res.status(404).json({ success: false, message: 'Page not found' });

    const newPageId = `page_${Date.now()}`;
    const duplicatedPage: PageRecord = {
      ...page,
      id: newPageId,
      title: `${page.title} (Copy)`,
      order: page.order + 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isFavorite: false,
      createdBy: { id: activeUser.id, name: activeUser.name, avatar: activeUser.avatar },
      lastEditedBy: { id: activeUser.id, name: activeUser.name, avatar: activeUser.avatar },
    };
    pages.push(duplicatedPage);

    // Duplicate all blocks for the page
    const pageBlocks = blocks.filter((b) => b.pageId === id);
    pageBlocks.forEach((b) => {
      blocks.push({
        ...b,
        id: `blk_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        pageId: newPageId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    });

    return res.json({
      success: true,
      data: { page: duplicatedPage, blocksCount: pageBlocks.length },
    });
  });

  // ==========================================
  // BLOCKS API ENDPOINTS
  // ==========================================

  app.get('/api/v1/pages/:pageId/blocks', (req, res) => {
    const { pageId } = req.params;
    const pageBlocks = blocks
      .filter((b) => b.pageId === pageId)
      .sort((a, b) => a.order - b.order);

    return res.json({
      success: true,
      data: { blocks: pageBlocks },
    });
  });

  app.post('/api/v1/pages/:pageId/blocks', (req, res) => {
    const { pageId } = req.params;
    const { type, content, order } = req.body;

    const pageBlocks = blocks.filter((b) => b.pageId === pageId);
    const targetOrder = typeof order === 'number' ? order : pageBlocks.length;

    // Shift existing blocks if inserting in between
    pageBlocks.forEach((b) => {
      if (b.order >= targetOrder) {
        b.order += 1;
      }
    });

    const newBlock: BlockRecord = {
      id: `blk_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      pageId,
      type: type || 'paragraph',
      content: content || { text: '' },
      order: targetOrder,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    blocks.push(newBlock);

    return res.status(201).json({
      success: true,
      data: { block: newBlock },
    });
  });

  app.patch('/api/v1/pages/:pageId/blocks/:blockId', (req, res) => {
    const { pageId, blockId } = req.params;
    const block = blocks.find((b) => b.id === blockId && b.pageId === pageId);

    if (!block) {
      return res.status(404).json({ success: false, message: 'Block not found' });
    }

    if (req.body.content !== undefined) block.content = { ...block.content, ...req.body.content };
    if (req.body.type !== undefined) block.type = req.body.type;
    if (req.body.order !== undefined) block.order = req.body.order;
    block.updatedAt = new Date().toISOString();

    return res.json({
      success: true,
      data: { block },
    });
  });

  app.delete('/api/v1/pages/:pageId/blocks/:blockId', (req, res) => {
    const { pageId, blockId } = req.params;
    const index = blocks.findIndex((b) => b.id === blockId && b.pageId === pageId);

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Block not found' });
    }

    blocks.splice(index, 1);
    return res.json({ success: true });
  });

  app.put('/api/v1/pages/:pageId/blocks/batch', (req, res) => {
    const { pageId } = req.params;
    const updatedBlocks = req.body.blocks as BlockRecord[];

    if (!Array.isArray(updatedBlocks)) {
      return res.status(400).json({ success: false, message: 'Blocks array required' });
    }

    // Remove existing blocks and replace with batch
    blocks = blocks.filter((b) => b.pageId !== pageId);
    updatedBlocks.forEach((b, index) => {
      blocks.push({
        ...b,
        pageId,
        order: index,
        updatedAt: new Date().toISOString(),
      });
    });

    return res.json({
      success: true,
      data: { blocks: blocks.filter((b) => b.pageId === pageId).sort((a, b) => a.order - b.order) },
    });
  });

  // ==========================================
  // METADATA & BOOKMARK ENRICHMENT
  // ==========================================

  app.get('/api/v1/meta/bookmark', (req, res) => {
    const urlStr = req.query.url as string;
    if (!urlStr) {
      return res.status(400).json({ success: false, message: 'URL is required' });
    }

    let parsedDomain = 'website.com';
    try {
      const urlObj = new URL(urlStr);
      parsedDomain = urlObj.hostname;
    } catch {
      // ignore
    }

    // Return realistic rich metadata
    return res.json({
      success: true,
      data: {
        url: urlStr,
        title: `Resource from ${parsedDomain}`,
        description: `Documentation, technical specifications, and collaborative resources hosted on ${parsedDomain}.`,
        siteName: parsedDomain,
        favicon: `https://www.google.com/s2/favicons?domain=${parsedDomain}&sz=64`,
        image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80',
      },
    });
  });

  // ==========================================
  // COLLABORATORS API ENDPOINTS
  // ==========================================

  app.get('/api/v1/pages/:pageId/collaborators', (req, res) => {
    const { pageId } = req.params;
    const page = pages.find((p) => p.id === pageId);
    if (!page) return res.status(404).json({ success: false, message: 'Page not found' });

    return res.json({
      success: true,
      data: { collaborators: page.collaborators || [] },
    });
  });

  app.post('/api/v1/pages/:pageId/collaborators', (req, res) => {
    const { pageId } = req.params;
    const { email, role } = req.body;
    const page = pages.find((p) => p.id === pageId);
    if (!page) return res.status(404).json({ success: false, message: 'Page not found' });

    if (!email || !email.includes('@')) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email address',
        fieldErrors: { email: 'Please provide a valid email' },
      });
    }

    const existingUser = users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || {
      id: `usr_${Date.now()}`,
      name: email.split('@')[0],
      email: email,
      passwordHash: 'password123',
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(email)}`,
      role: 'Member',
    };

    const newCollab = {
      id: `collab_${Date.now()}`,
      user: existingUser,
      role: (role as 'viewer' | 'editor' | 'owner') || 'editor',
      addedAt: new Date().toISOString(),
    };

    page.collaborators = page.collaborators || [];
    page.collaborators.push(newCollab);

    return res.status(201).json({
      success: true,
      data: { collaborator: newCollab },
    });
  });

  app.patch('/api/v1/pages/:pageId/collaborators/:id', (req, res) => {
    const { pageId, id } = req.params;
    const { role } = req.body;
    const page = pages.find((p) => p.id === pageId);
    if (!page) return res.status(404).json({ success: false, message: 'Page not found' });

    const collab = page.collaborators?.find((c) => c.id === id);
    if (!collab) return res.status(404).json({ success: false, message: 'Collaborator not found' });

    collab.role = role;
    return res.json({ success: true, data: { collaborator: collab } });
  });

  app.delete('/api/v1/pages/:pageId/collaborators/:id', (req, res) => {
    const { pageId, id } = req.params;
    const page = pages.find((p) => p.id === pageId);
    if (!page) return res.status(404).json({ success: false, message: 'Page not found' });

    page.collaborators = page.collaborators?.filter((c) => c.id !== id);
    return res.json({ success: true });
  });

  // ==========================================
  // VITE MIDDLEWARE (DEV) & STATIC SERVING (PROD)
  // ==========================================

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Quillpad server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
