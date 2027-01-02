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
  const trimmed = username.trim();
  let matched = trimmed === PREVIEW_ADMIN_USER && password === PREVIEW_ADMIN_PASSWORD;
  try {
    const raw = window.localStorage.getItem("gw-admin-preview-data");
    if (raw) {
      const store = JSON.parse(raw) as {
        admins?: Array<{ username: string; password: string }>;
      };
      if (store.admins?.length) {
        matched = store.admins.some(
          (admin) => admin.username === trimmed && admin.password === password,
        );
      }
    }
  } catch {
    // Keep the default preview credentials when stored admin data cannot be read.
  }
  if (!matched) return false;
  window.sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
  emit();
  return true;
}

export function signOutPreviewAdmin() {
  window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
  emit();
}
