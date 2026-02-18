const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function fetchAPI(endpoint, options = {}) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    credentials: 'include', // Send cookies (JWT)
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (res.status === 401) {
    // Redirect to login
    if (typeof window !== 'undefined') {
      window.location.href = `${API_BASE}/auth/steam`;
    }
    throw new Error('Unauthorized');
  }

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || `HTTP ${res.status}`);
  }

  return res.json();
}

// ---- AUTH ----
export const api = {
  auth: {
    me: () => fetchAPI('/auth/me'),
    loginUrl: `${API_BASE}/auth/steam`,
    logoutUrl: `${API_BASE}/auth/logout`,
  },

  // ---- USER ----
  user: {
    profile: () => fetchAPI('/user/profile'),
    setAuthCode: (authCode) =>
      fetchAPI('/user/authcode', {
        method: 'PUT',
        body: JSON.stringify({ authCode }),
      }),
  },

  // ---- MATCHES ----
  matches: {
    list: (page = 1, limit = 20) =>
      fetchAPI(`/matches?page=${page}&limit=${limit}`),
    detail: (matchId) => fetchAPI(`/matches/${matchId}`),
    sync: () => fetchAPI('/matches/sync', { method: 'POST' }),
  },

  // ---- STATS ----
  stats: {
    overview: () => fetchAPI('/stats/overview'),
    contextual: () => fetchAPI('/stats/contextual'),
    aim: () => fetchAPI('/stats/aim'),
    decisions: () => fetchAPI('/stats/decisions'),
    utility: () => fetchAPI('/stats/utility'),
    winProb: (matchId) => fetchAPI(`/stats/winprob/${matchId}`),
    growth: () => fetchAPI('/stats/growth'),
    profile: () => fetchAPI('/stats/profile'),
    aiRecommendations: () => fetchAPI('/stats/ai-recommendations'),
    maps: () => fetchAPI('/stats/maps'),
  },
};
