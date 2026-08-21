import { ApiResponse, Block, BookmarkMetadata, Collaborator, Page, ShareRole, User } from '../types';

const API_BASE_URL = ((import.meta as any).env?.VITE_API_BASE_URL || '').replace(/\/+$/, '');

class ApiClient {
  private isRefreshing = false;
  private refreshSubscribers: Array<(tokenRefreshed: boolean) => void> = [];

  private subscribeTokenRefresh(cb: (tokenRefreshed: boolean) => void) {
    this.refreshSubscribers.push(cb);
  }

  private onRefreshed(success: boolean) {
    this.refreshSubscribers.forEach((cb) => cb(success));
    this.refreshSubscribers = [];
  }

  private async request<T = any>(
    endpoint: string,
    options: RequestInit = {},
    retryCount = 0
  ): Promise<ApiResponse<T>> {
    const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...((options.headers as Record<string, string>) || {}),
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        credentials: 'include', // Ensures httpOnly cookies for access/refresh tokens are sent
      });

      const data = await response.json().catch(() => ({
        success: false,
        message: response.statusText || 'An unexpected error occurred',
      }));

      // Handle 401 Token Expiration with silent refresh & request retry
      if (response.status === 401 && !endpoint.includes('/auth/login') && !endpoint.includes('/auth/refresh')) {
        if (retryCount < 1) {
          if (!this.isRefreshing) {
            this.isRefreshing = true;
            try {
              const refreshRes = await this.auth.refresh();
              this.isRefreshing = false;
              if (refreshRes.success) {
                this.onRefreshed(true);
                return this.request<T>(endpoint, options, retryCount + 1);
              } else {
                this.onRefreshed(false);
              }
            } catch (err) {
              this.isRefreshing = false;
              this.onRefreshed(false);
            }
          } else {
            // Queue request until refresh completes
            const refreshed = await new Promise<boolean>((resolve) => {
              this.subscribeTokenRefresh(resolve);
            });
            if (refreshed) {
              return this.request<T>(endpoint, options, retryCount + 1);
            }
          }
        }
      }

      if (!response.ok && !data.error && !data.message) {
        return {
          success: false,
          message: `Server returned ${response.status}: ${response.statusText}`,
        };
      }

      return data;
    } catch (err: any) {
      console.error(`API Error [${endpoint}]:`, err);
      return {
        success: false,
        message: err?.message || 'Network error, please check your connection.',
      };
    }
  }

  // Auth endpoints
  public auth = {
    login: (credentials: { email: string; password: string }) =>
      this.request<{ user: User }>('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      }),

    register: (payload: { name: string; email: string; password: string }) =>
      this.request<{ user: User }>('/api/v1/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),

    me: () =>
      this.request<{ user: User }>('/api/v1/auth/me', {
        method: 'GET',
      }),

    refresh: () =>
      this.request<{ refreshed: boolean }>('/api/v1/auth/refresh', {
        method: 'POST',
      }),

    logout: () =>
      this.request<{ message: string }>('/api/v1/auth/logout', {
        method: 'POST',
      }),

    forgotPassword: (email: string) =>
      this.request<{ message: string }>('/api/v1/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      }),
  };

  // Pages endpoints
  public pages = {
    list: () =>
      this.request<{ pages: Page[] }>('/api/v1/pages', {
        method: 'GET',
      }),

    getById: (id: string) =>
      this.request<{ page: Page; ancestors: Page[] }>(`/api/v1/pages/${id}`, {
        method: 'GET',
      }),

    create: (payload: { title?: string; icon?: string; parentPageId?: string | null; coverImage?: string }) =>
      this.request<{ page: Page }>('/api/v1/pages', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),

    update: (id: string, payload: Partial<Page>) =>
      this.request<{ page: Page }>(`/api/v1/pages/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),

    delete: (id: string) =>
      this.request<{ success: boolean; message: string }>(`/api/v1/pages/${id}`, {
        method: 'DELETE',
      }),

    reorder: (parentPageId: string | null, orderedIds: string[]) =>
      this.request<{ success: boolean }>('/api/v1/pages/reorder', {
        method: 'POST',
        body: JSON.stringify({ parentPageId, orderedIds }),
      }),

    reparent: (pageId: string, targetParentId: string | null, targetIndex?: number) =>
      this.request<{ success: boolean; page: Page }>('/api/v1/pages/reparent', {
        method: 'POST',
        body: JSON.stringify({ pageId, targetParentId, targetIndex }),
      }),

    toggleFavorite: (id: string) =>
      this.request<{ page: Page }>(`/api/v1/pages/${id}/favorite`, {
        method: 'POST',
      }),

    duplicate: (id: string) =>
      this.request<{ page: Page; blocksCount: number }>(`/api/v1/pages/${id}/duplicate`, {
        method: 'POST',
      }),

    search: (query: string) =>
      this.request<{ pages: Page[]; matchBlocks: { pageId: string; block: Block }[] }>(
        `/api/v1/pages/search?q=${encodeURIComponent(query)}`,
        { method: 'GET' }
      ),
  };

  // Blocks endpoints
  public blocks = {
    getByPage: (pageId: string) =>
      this.request<{ blocks: Block[] }>(`/api/v1/pages/${pageId}/blocks`, {
        method: 'GET',
      }),

    create: (pageId: string, payload: { type: string; content: any; order?: number }) =>
      this.request<{ block: Block }>(`/api/v1/pages/${pageId}/blocks`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),

    update: (pageId: string, blockId: string, payload: Partial<Block>) =>
      this.request<{ block: Block }>(`/api/v1/pages/${pageId}/blocks/${blockId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),

    delete: (pageId: string, blockId: string) =>
      this.request<{ success: boolean }>(`/api/v1/pages/${pageId}/blocks/${blockId}`, {
        method: 'DELETE',
      }),

    batchUpdate: (pageId: string, blocks: Block[]) =>
      this.request<{ blocks: Block[] }>(`/api/v1/pages/${pageId}/blocks/batch`, {
        method: 'PUT',
        body: JSON.stringify({ blocks }),
      }),
  };

  // Metadata / Bookmark preview endpoint
  public meta = {
    fetchBookmark: (url: string) =>
      this.request<BookmarkMetadata>(`/api/v1/meta/bookmark?url=${encodeURIComponent(url)}`, {
        method: 'GET',
      }),
  };

  // Collaborator endpoints
  public collaborators = {
    list: (pageId: string) =>
      this.request<{ collaborators: Collaborator[] }>(`/api/v1/pages/${pageId}/collaborators`, {
        method: 'GET',
      }),

    invite: (pageId: string, email: string, role: ShareRole) =>
      this.request<{ collaborator: Collaborator }>(`/api/v1/pages/${pageId}/collaborators`, {
        method: 'POST',
        body: JSON.stringify({ email, role }),
      }),

    updateRole: (pageId: string, collaboratorId: string, role: ShareRole) =>
      this.request<{ collaborator: Collaborator }>(`/api/v1/pages/${pageId}/collaborators/${collaboratorId}`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      }),

    remove: (pageId: string, collaboratorId: string) =>
      this.request<{ success: boolean }>(`/api/v1/pages/${pageId}/collaborators/${collaboratorId}`, {
        method: 'DELETE',
      }),
  };
}

export const api = new ApiClient();
