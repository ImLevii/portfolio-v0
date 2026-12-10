import { create } from "zustand"

// Lightweight client-side "is the visitor signed in?" flag. The app has no SessionProvider;
// the Navbar (rendered in the root layout with the server session) keeps this in sync.
interface AuthState {
    signedIn: boolean
    setSignedIn: (v: boolean) => void
}

export const useAuthStore = create<AuthState>((set) => ({
    signedIn: false,
    setSignedIn: (signedIn) => set({ signedIn }),
}))
