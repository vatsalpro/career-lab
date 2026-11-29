const API_BASE = '/api';

export function getToken() {
  return localStorage.getItem('careerlab_token') || '';
}

export function setToken(token) {
  if (token) localStorage.setItem('careerlab_token', token);
  else localStorage.removeItem('careerlab_token');
}

export function getCurrentUser() {
  try {
    const raw = localStorage.getItem('careerlab_user');
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

export function setCurrentUser(user) {
  if (user) localStorage.setItem('careerlab_user', JSON.stringify(user));
  else localStorage.removeItem('careerlab_user');
}

export async function apiRequest(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data;
}

export const api = {
  // Auth
  demoLogin: () => apiRequest('/auth/demo-login', { method: 'POST' }),
  getMe: () => apiRequest('/auth/me'),

  // Roles
  getRoles: () => apiRequest('/jd/roles'),
  getRoleById: (id) => apiRequest(`/jd/roles/${id}`),

  // Trials
  getTrials: () => apiRequest('/trials'),
  getTrialById: (id) => apiRequest(`/trials/${id}`),
  submitTrial: (payload) => apiRequest('/trials/submit', { method: 'POST', body: JSON.stringify(payload) }),
  getFitMap: () => apiRequest('/trials/fit-map'),
  getAttempts: () => apiRequest('/trials/attempts'),

  // Gap & Simulation
  analyzeGap: (payload) => apiRequest('/gap/analyze', { method: 'POST', body: JSON.stringify(payload) }),
  getLatestAnalysis: () => apiRequest('/gap/latest'),
  simulateWhatIf: (payload) => apiRequest('/gap/simulate', { method: 'POST', body: JSON.stringify(payload) }),

  // Roadmap
  generateRoadmap: (payload) => apiRequest('/roadmap/generate', { method: 'POST', body: JSON.stringify(payload) }),
  getLatestRoadmap: () => apiRequest('/roadmap/latest'),
  toggleTask: (payload) => apiRequest('/roadmap/toggle-task', { method: 'POST', body: JSON.stringify(payload) }),
  replanRoadmap: (payload) => apiRequest('/roadmap/replan', { method: 'POST', body: JSON.stringify(payload) }),

  // Progress Dashboard & Chat
  getProgress: () => apiRequest('/progress/dashboard'),
  sendChatMessage: (payload) => apiRequest('/chat', { method: 'POST', body: JSON.stringify(payload) })
};
