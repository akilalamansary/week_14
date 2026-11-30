import { useEffect, useState, type ReactNode } from 'react'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth'
import { AuthContext } from '@/context/authContextDef'
import {
  auth,
  googleProvider,
  isFirebaseConfigured,
} from '@/firebase/firebase.config'
import type { AuthUserProfile } from '@/types/study'

const DEMO_STORAGE_KEY = 'studyflow.demoUser.v1'

function mapFirebaseUser(fbUser: User): AuthUserProfile {
  return {
    uid: fbUser.uid,
    displayName: fbUser.displayName,
    email: fbUser.email,
    photoURL: fbUser.photoURL,
    emailVerified: fbUser.emailVerified,
    providerId: fbUser.providerData[0]?.providerId ?? 'password',
    isDemo: false,
  }
}

function loadDemoUser(): AuthUserProfile | null {
  try {
    const raw = sessionStorage.getItem(DEMO_STORAGE_KEY)
    return raw ? (JSON.parse(raw) as AuthUserProfile) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUserProfile | null>(() =>
    isFirebaseConfigured ? null : loadDemoUser(),
  )
  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured)

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      return
    }

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser ? mapFirebaseUser(currentUser) : null)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const requireAuth = () => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error(
        'Firebase keys are not configured in .env.local yet. Add your Firebase config or use Classroom Demo Mode.',
      )
    }
    return auth
  }

  const registerWithEmail = async (
    fullName: string,
    email: string,
    password: string,
  ) => {
    const firebaseAuth = requireAuth()
    const credential = await createUserWithEmailAndPassword(
      firebaseAuth,
      email.trim(),
      password,
    )
    await updateProfile(credential.user, {
      displayName: fullName.trim(),
    })
    setUser(mapFirebaseUser(credential.user))
  }

  const loginWithEmail = async (email: string, password: string) => {
    const firebaseAuth = requireAuth()
    const credential = await signInWithEmailAndPassword(
      firebaseAuth,
      email.trim(),
      password,
    )
    setUser(mapFirebaseUser(credential.user))
  }

  const loginWithGoogle = async () => {
    const firebaseAuth = requireAuth()
    if (!googleProvider) {
      throw new Error('Google provider is not initialized.')
    }
    const credential = await signInWithPopup(firebaseAuth, googleProvider)
    setUser(mapFirebaseUser(credential.user))
  }

  const resetPassword = async (email: string) => {
    const firebaseAuth = requireAuth()
    await sendPasswordResetEmail(firebaseAuth, email.trim())
  }

  const updateUserProfile = async (displayName: string, photoURL: string) => {
    if (user?.isDemo) {
      const updatedDemo: AuthUserProfile = {
        ...user,
        displayName: displayName.trim(),
        photoURL: photoURL.trim() || null,
      }
      sessionStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(updatedDemo))
      setUser(updatedDemo)
      return
    }

    const firebaseAuth = requireAuth()
    if (!firebaseAuth.currentUser) {
      throw new Error('No authenticated user found.')
    }
    await updateProfile(firebaseAuth.currentUser, {
      displayName: displayName.trim(),
      photoURL: photoURL.trim() || null,
    })
    setUser(mapFirebaseUser(firebaseAuth.currentUser))
  }

  const logout = async () => {
    if (user?.isDemo) {
      sessionStorage.removeItem(DEMO_STORAGE_KEY)
      setUser(null)
      return
    }
    const firebaseAuth = requireAuth()
    await signOut(firebaseAuth)
    setUser(null)
  }

  const enterDemoMode = (customName = 'Alex Student') => {
    const demoUser: AuthUserProfile = {
      uid: 'demo-student-week14',
      displayName: customName.trim() || 'Alex Student',
      email: 'alex.student@studyflow.demo',
      photoURL: null,
      emailVerified: true,
      providerId: 'demo-preview',
      isDemo: true,
    }
    sessionStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(demoUser))
    setUser(demoUser)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isFirebaseConfigured,
        isDemoMode: Boolean(user?.isDemo),
        registerWithEmail,
        loginWithEmail,
        loginWithGoogle,
        resetPassword,
        updateUserProfile,
        logout,
        enterDemoMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
