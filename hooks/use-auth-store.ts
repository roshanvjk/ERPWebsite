import { create } from "zustand"

type AuthUser = {
  name: string
  email: string
}

type AuthStore = {
  user: AuthUser | null
  signIn: (user: AuthUser) => void
  signOut: () => void
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  signIn: (user) => set({ user }),
  signOut: () => set({ user: null }),
}))
