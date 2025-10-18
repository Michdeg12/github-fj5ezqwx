import { create } from 'zustand';
import { User as SupabaseUser } from '@supabase/supabase-js';

interface AuthStore {
  user: SupabaseUser | null;
  setUser: (user: SupabaseUser | null) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  isLoading: true,
  setIsLoading: (loading) => set({ isLoading: loading }),
}));
