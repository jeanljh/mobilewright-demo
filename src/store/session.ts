import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '../../shared/apiTypes';
import { DEFAULT_API_URL } from '../config';
import { storage } from './storage';

interface SessionState {
  apiUrl: string;
  /** Which copy of the mock server's data to use. */
  tenant: string;
  token?: string;
  user?: User;
  notice?: string;
  signIn: (token: string, user: User) => void;
  signOut: (notice?: string) => void;
}

export const useSession = create<SessionState>()(
  persist(
    set => ({
      apiUrl: DEFAULT_API_URL,
      tenant: 'default',
      signIn: (token, user) => set({ token, user, notice: undefined }),
      signOut: notice => set({ token: undefined, user: undefined, notice }),
    }),
    { name: 'session', storage },
  ),
);
