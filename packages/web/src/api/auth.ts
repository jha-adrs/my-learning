import { apiFetch } from './client';

export const auth = {
  me: () => apiFetch('/api/auth/me') as Promise<{ authenticated: boolean }>,
  login: (password: string) => apiFetch('/api/auth/login', { method: 'POST', body: { password } }),
  logout: () => apiFetch('/api/auth/logout', { method: 'POST' }),
};
