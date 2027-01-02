export const ADMIN_SESSION_KEY = "gw-admin-preview";
export const PREVIEW_ADMIN_USER = "admin";
export const PREVIEW_ADMIN_PASSWORD = "goldenworld";

const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function subscribePreviewAdmin(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function isPreviewAdminSignedIn() {
  try {
    return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

export function getPreviewAdminServerSnapshot() {
  return false;
}

export function signInPreviewAdmin(username: string, password: string) {
  if (username.trim() !== PREVIEW_ADMIN_USER || password !== PREVIEW_ADMIN_PASSWORD) {
    return false;
  }
  window.sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
  emit();
  return true;
}

export function signOutPreviewAdmin() {
  window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
  emit();
}
