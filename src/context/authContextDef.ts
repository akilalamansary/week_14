import { createContext } from 'react'
import type { AuthUserProfile } from '@/types/study'

export interface AuthContextValue {
  user: AuthUserProfile | null
  loading: boolean
  isFirebaseConfigured: boolean
  isDemoMode: boolean
  registerWithEmail: (fullName: string, email: string, password: string) => Promise<void>
  loginWithEmail: (email: string, password: string) => Promise<void>
  loginWithGoogle: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  updateUserProfile: (displayName: string, photoURL: string) => Promise<void>
  logout: () => Promise<void>
  enterDemoMode: (customName?: string) => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
