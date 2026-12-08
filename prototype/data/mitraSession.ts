import { useMemo, useSyncExternalStore } from 'react';

export const MITRA_SESSION_KEY = 'sf_mitra_session';
export const MITRA_ACCOUNTS_KEY = 'sf_mitra_accounts';

export interface MitraAccountRecord {
  mitraId: string;
  institutionName: string;
  institutionType: string;
  city: string;
  picName: string;
  whatsapp: string;
  email: string;
  password: string;
  createdAt: string;
}

const mitraListeners = new Set<() => void>();

export const notifyMitraSessionChange = () => {
  mitraListeners.forEach((listener) => listener());
};

function subscribeMitraSession(callback: () => void) {
  mitraListeners.add(callback);
  window.addEventListener('storage', callback);
  return () => {
    mitraListeners.delete(callback);
    window.removeEventListener('storage', callback);
  };
}

const getMitraSnapshot = () => {
  try {
    return window.localStorage.getItem(MITRA_SESSION_KEY);
  } catch {
    return null;
  }
};

const getServerSnapshot = () => null;

export function useMitraSession(): MitraAccountRecord | null {
  const raw = useSyncExternalStore(
    subscribeMitraSession,
    getMitraSnapshot,
    getServerSnapshot
  );

  return useMemo(() => {
    if (!raw) return null;
    try {
      return JSON.parse(raw) as MitraAccountRecord;
    } catch {
      return null;
    }
  }, [raw]);
}