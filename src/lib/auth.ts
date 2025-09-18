// src/lib/auth.ts
export type User = {
  id: string;
  name: string;
  phone: string;
  specialty: string;
  createdAt: string;
};

const LS_KEY = "currentUser";

export function getCurrentUser(): User | null {
  const raw = localStorage.getItem(LS_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw) as User; } catch { return null; }
}

export function isLoggedIn(): boolean {
  return !!getCurrentUser();
}

export function logout() {
  localStorage.removeItem(LS_KEY);
}
