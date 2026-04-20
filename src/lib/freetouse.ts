// FreeToUse API client — proxied through /api/music to avoid CORS

function apiUrl(path: string, params?: Record<string, string | number | undefined>) {
  const url = new URL('/api/music', window.location.origin);
  url.searchParams.set('path', path);
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined) url.searchParams.set(k, String(v));
    });
  }
  return url.toString();
}

async function apiFetch(path: string, params?: Record<string, string | number | undefined>) {
  const res = await fetch(apiUrl(path, params));
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export async function fetchTracks(params?: {
  limit?: number;
  offset?: number;
  order?: 'release_date' | 'views' | 'plays' | 'downloads' | 'staff_order' | 'random';
  sort?: 'asc' | 'desc';
}) {
  return apiFetch('/music/tracks/all', {
    limit: params?.limit, offset: params?.offset, order: params?.order, sort: params?.sort,
  });
}

export async function searchTracks(query: string, params?: {
  limit?: number;
  offset?: number;
  order?: string;
  sort?: 'asc' | 'desc';
}) {
  return apiFetch('/music/tracks/search', {
    query, limit: params?.limit, offset: params?.offset,
  });
}

export async function fetchTrackById(id: string) {
  return apiFetch(`/music/tracks/${encodeURIComponent(id)}`);
}

export async function fetchRelatedTracks(id: string, limit = 10) {
  return apiFetch(`/music/tracks/${encodeURIComponent(id)}/related`, { limit });
}

export async function fetchArtists(params?: {
  limit?: number;
  offset?: number;
  order?: 'name' | 'views' | 'random';
  sort?: 'asc' | 'desc';
}) {
  return apiFetch('/music/artists/all', {
    limit: params?.limit, offset: params?.offset, order: params?.order, sort: params?.sort,
  });
}

export async function fetchArtistById(id: string) {
  return apiFetch(`/music/artists/${encodeURIComponent(id)}`);
}

export async function fetchArtistTracks(id: string, params?: { limit?: number; offset?: number }) {
  return apiFetch(`/music/artists/${encodeURIComponent(id)}/tracks`, {
    limit: params?.limit, offset: params?.offset,
  });
}

export async function fetchCategories(params?: {
  limit?: number;
  offset?: number;
  order?: 'name' | 'type' | 'views' | 'random';
  sort?: 'asc' | 'desc';
}) {
  return apiFetch('/music/categories/all', {
    limit: params?.limit, offset: params?.offset, order: params?.order, sort: params?.sort,
  });
}

export async function fetchCategoryById(id: string) {
  return apiFetch(`/music/categories/${encodeURIComponent(id)}`);
}

export async function fetchCategoryTracks(id: string, params?: {
  limit?: number;
  offset?: number;
  order?: string;
  sort?: 'asc' | 'desc';
}) {
  return apiFetch(`/music/categories/${encodeURIComponent(id)}/tracks`, {
    limit: params?.limit, offset: params?.offset,
  });
}

// Helper to format duration
export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

// Helper to get artist names
export function getArtistNames(artists: [number, { name: string }][]): string {
  return artists.map(([, a]) => a.name).join(', ');
}
