import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  isGuest: boolean;
  guestId: string | null;
  setGuestMode: () => void;
  clearGuestMode: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isGuest: false,
      guestId: null,
      setGuestMode: () => set({ isGuest: true, guestId: crypto.randomUUID() }),
      clearGuestMode: () => set({ isGuest: false, guestId: null }),
    }),
    { name: 'carrito-auth' }
  )
);
