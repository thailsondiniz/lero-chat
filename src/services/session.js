const KEY = "lero.session";
const GUEST_STATUS_KEY = "lero.guestStatus";

export function loadSession() {
  try {
    const session = JSON.parse(localStorage.getItem(KEY));
    return session?.token && session?.user?.id ? session : null;
  } catch {
    return null;
  }
}

export function saveSession(session) {
  localStorage.setItem(KEY, JSON.stringify(session));
}

// status escolhido por um visitante, para sobreviver a um recarregamento
export const loadGuestStatus = () => localStorage.getItem(GUEST_STATUS_KEY);
export const saveGuestStatus = (status) => localStorage.setItem(GUEST_STATUS_KEY, status);

export function clearSession() {
  localStorage.removeItem(KEY);
  localStorage.removeItem(GUEST_STATUS_KEY);
}
