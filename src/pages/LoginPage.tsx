import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LogIn,
} from 'lucide-react'
import { FormField } from '@/components/FormField'
import { mapFirebaseAuthError } from '@/firebase/firebase.config'
import { useAuth } from '@/hooks/useAuth'
import type { FieldErrors, LoginFormValues } from '@/types/study'
import {
  hasErrors,
  validateEmail,
  validateLoginForm,
} from '@/utils/validation'

export function LoginPage() {
  const {
    user,
    loading: authLoading,
    isFirebaseConfigured,
    loginWithEmail,
    loginWithGoogle,
    resetPassword,
    enterDemoMode,
  } = useAuth()

  const navigate = useNavigate()
  const location = useLocation()
  const redirectTarget =
    (location.state as { from?: string } | null)?.from || '/dashboard'

  const [values, setValues] = useState<LoginFormValues>({
    email: '',
    password: '',
  })
  const [touched, setTouched] = useState<Partial<Record<keyof LoginFormValues, boolean>>>({})
  const [errors, setErrors] = useState<FieldErrors<LoginFormValues>>({})
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)

  // Controlled Forgot Password panel state
  const [showResetBox, setShowResetBox] = useState(false)
  const [resetEmail, setResetEmail] = useState('')
  const [resetError, setResetError] = useState<string | null>(null)
  const [resetSuccess, setResetSuccess] = useState<string | null>(null)
  const [resetting, setResetting] = useState(false)

  if (!authLoading && user) {
    return <Navigate to={redirectTarget} replace />
  }

  const updateField = <K extends keyof LoginFormValues>(
    field: K,
    value: LoginFormValues[K],
  ) => {
    const nextValues = { ...values, [field]: value }
    setValues(nextValues)
    setAuthError(null)

    if (touched[field]) {
      const nextErrors = validateLoginForm(nextValues)
      setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }))
    }
  }

  const handleBlur = (field: keyof LoginFormValues) => {
    setTouched((prev) => ({ ...prev, [field]: true }))
    const nextErrors = validateLoginForm(values)
    setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setTouched({ email: true, password: true })
    setAuthError(null)

    const validationErrors = validateLoginForm(values)
    setErrors(validationErrors)
    if (hasErrors(validationErrors)) return

    try {
      setSubmitting(true)
      await loginWithEmail(values.email, values.password)
      navigate(redirectTarget, { replace: true })
    } catch (error) {
      setAuthError(mapFirebaseAuthError(error))
    } finally {
      setSubmitting(false)
    }
  }

  const handleGoogleSignIn = async () => {
    setAuthError(null)
    try {
      setSubmitting(true)
      await loginWithGoogle()
      navigate(redirectTarget, { replace: true })
    } catch (error) {
      setAuthError(mapFirebaseAuthError(error))
    } finally {
      setSubmitting(false)
    }
  }

  const handleResetSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setResetSuccess(null)
    const emailErr = validateEmail(resetEmail)
    if (emailErr) {
      setResetError(emailErr)
      return
    }

    try {
      setResetting(true)
      setResetError(null)
      await resetPassword(resetEmail)
      setResetSuccess(
        `Password reset link sent to ${resetEmail.trim()}. Check your inbox.`,
      )
    } catch (error) {
      setResetError(mapFirebaseAuthError(error))
    } finally {
      setResetting(false)
    }
  }

  const inputClass = (fieldError?: string) =>
    `w-full rounded-xl border bg-slate-950/80 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:ring-2 ${
      fieldError
        ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/25'
        : 'border-slate-700/80 focus:border-indigo-500 focus:ring-indigo-500/25'
    }`

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-400">
            <LogIn className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-white">Welcome back</h1>
          <p className="mt-1 text-sm text-slate-400">
            Sign in with your Firebase account to access your study planner.
          </p>
        </div>

        {authError && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{authError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <FormField
            id="login-email"
            label="Email Address"
            required
            error={errors.email}
          >
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={(e) => updateField('email', e.target.value)}
              onBlur={() => handleBlur('email')}
              placeholder="student@university.edu"
              aria-invalid={Boolean(errors.email)}
              className={inputClass(errors.email)}
            />
          </FormField>

          <FormField
            id="login-password"
            label="Password"
            required
            error={errors.password}
            rightElement={
              <button
                type="button"
                onClick={() => {
                  setShowResetBox((prev) => !prev)
                  setResetEmail(values.email)
                  setResetError(null)
                  setResetSuccess(null)
                }}
                className="text-xs font-medium text-indigo-400 hover:text-indigo-300"
              >
                Forgot password?
              </button>
            }
          >
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={values.password}
                onChange={(e) => updateField('password', e.target.value)}
                onBlur={() => handleBlur('password')}
                placeholder="Enter your password"
                aria-invalid={Boolean(errors.password)}
                className={`${inputClass(errors.password)} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-200"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </FormField>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Sign In
          </button>
        </form>

        {/* Inline Password Reset Form */}
        {showResetBox && (
          <form
            onSubmit={handleResetSubmit}
            noValidate
            className="mt-4 space-y-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <KeyRound className="h-4 w-4 text-indigo-400" />
              Send Firebase Password Reset Email
            </div>
            <input
              type="email"
              value={resetEmail}
              onChange={(e) => {
                setResetEmail(e.target.value)
                setResetError(null)
              }}
              placeholder="Enter your account email"
              className={inputClass(resetError ?? undefined)}
            />
            {resetError && (
              <p role="alert" className="text-xs text-rose-400">
                {resetError}
              </p>
            )}
            {resetSuccess && (
              <p className="flex items-center gap-1.5 text-xs text-emerald-400">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {resetSuccess}
              </p>
            )}
            <button
              type="submit"
              disabled={resetting}
              className="w-full rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-700 disabled:opacity-60"
            >
              {resetting ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        )}

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-800" />
          <span className="text-xs uppercase tracking-wider text-slate-500">
            or continue with
          </span>
          <div className="h-px flex-1 bg-slate-800" />
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm font-medium text-slate-100 transition hover:border-slate-600 hover:bg-slate-800 disabled:opacity-60"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.8-5.5 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-2H12z"
            />
          </svg>
          Sign in with Google
        </button>

        {!isFirebaseConfigured && (
          <button
            type="button"
            onClick={() => {
              enterDemoMode('Classroom Demo')
              navigate(redirectTarget, { replace: true })
            }}
            className="mt-3 w-full rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/20"
          >
            Enter Classroom Demo Mode (No Firebase Keys Required)
          </button>
        )}

        <p className="mt-6 text-center text-sm text-slate-400">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="font-semibold text-indigo-400 hover:text-indigo-300"
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  )
}
