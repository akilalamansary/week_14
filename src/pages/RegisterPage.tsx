import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  Check,
  Eye,
  EyeOff,
  Loader2,
  UserPlus,
} from 'lucide-react'
import { FormField } from '@/components/FormField'
import { mapFirebaseAuthError } from '@/firebase/firebase.config'
import { useAuth } from '@/hooks/useAuth'
import type { FieldErrors, RegisterFormValues } from '@/types/study'
import {
  getPasswordStrength,
  hasErrors,
  validateRegisterForm,
} from '@/utils/validation'

export function RegisterPage() {
  const {
    user,
    loading: authLoading,
    registerWithEmail,
    loginWithGoogle,
  } = useAuth()
  const navigate = useNavigate()

  const [values, setValues] = useState<RegisterFormValues>({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  })
  const [touched, setTouched] = useState<
    Partial<Record<keyof RegisterFormValues, boolean>>
  >({})
  const [errors, setErrors] = useState<FieldErrors<RegisterFormValues>>({})
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)

  if (!authLoading && user) {
    return <Navigate to="/dashboard" replace />
  }

  const strength = getPasswordStrength(values.password)

  const passwordRules = [
    { label: 'At least 8 characters', met: values.password.length >= 8 },
    {
      label: 'Uppercase & lowercase letters',
      met: /[A-Z]/.test(values.password) && /[a-z]/.test(values.password),
    },
    { label: 'At least one number', met: /\d/.test(values.password) },
  ]

  const updateField = <K extends keyof RegisterFormValues>(
    field: K,
    value: RegisterFormValues[K],
  ) => {
    const nextValues = { ...values, [field]: value }
    setValues(nextValues)
    setAuthError(null)

    if (touched[field] || (field === 'password' && touched.confirmPassword)) {
      const nextErrors = validateRegisterForm(nextValues)
      setErrors((prev) => ({
        ...prev,
        [field]: nextErrors[field],
        ...(field === 'password' && touched.confirmPassword
          ? { confirmPassword: nextErrors.confirmPassword }
          : {}),
      }))
    }
  }

  const handleBlur = (field: keyof RegisterFormValues) => {
    setTouched((prev) => ({ ...prev, [field]: true }))
    const nextErrors = validateRegisterForm(values)
    setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setTouched({
      fullName: true,
      email: true,
      password: true,
      confirmPassword: true,
      acceptTerms: true,
    })
    setAuthError(null)

    const validationErrors = validateRegisterForm(values)
    setErrors(validationErrors)
    if (hasErrors(validationErrors)) return

    try {
      setSubmitting(true)
      await registerWithEmail(values.fullName, values.email, values.password)
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setAuthError(mapFirebaseAuthError(error))
    } finally {
      setSubmitting(false)
    }
  }

  const handleGoogleSignUp = async () => {
    setAuthError(null)
    try {
      setSubmitting(true)
      await loginWithGoogle()
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setAuthError(mapFirebaseAuthError(error))
    } finally {
      setSubmitting(false)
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
            <UserPlus className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-white">Create your account</h1>
          <p className="mt-1 text-sm text-slate-400">
            Start tracking courses and deadlines with Firebase Auth.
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
            id="register-name"
            label="Full Name"
            required
            error={errors.fullName}
          >
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              value={values.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              onBlur={() => handleBlur('fullName')}
              placeholder="e.g., Akil Ansary"
              aria-invalid={Boolean(errors.fullName)}
              className={inputClass(errors.fullName)}
            />
          </FormField>

          <FormField
            id="register-email"
            label="Email Address"
            required
            error={errors.email}
          >
            <input
              id="register-email"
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
            id="register-password"
            label="Password"
            required
            error={errors.password}
          >
            <div className="relative">
              <input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={values.password}
                onChange={(e) => updateField('password', e.target.value)}
                onBlur={() => handleBlur('password')}
                placeholder="Create a strong password"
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

            {values.password && (
              <div className="mt-2 space-y-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Password strength</span>
                  <span className={`font-semibold ${strength.textColor}`}>
                    {strength.label}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((step) => (
                    <div
                      key={step}
                      className={`h-1.5 rounded-full transition-colors ${
                        strength.score >= step ? strength.barColor : 'bg-slate-800'
                      }`}
                    />
                  ))}
                </div>
                <ul className="space-y-1 pt-1">
                  {passwordRules.map((rule) => (
                    <li
                      key={rule.label}
                      className={`flex items-center gap-1.5 text-xs ${
                        rule.met ? 'text-emerald-400' : 'text-slate-400'
                      }`}
                    >
                      <Check
                        className={`h-3.5 w-3.5 ${
                          rule.met ? 'opacity-100' : 'opacity-30'
                        }`}
                      />
                      {rule.label}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </FormField>

          <FormField
            id="register-confirm"
            label="Confirm Password"
            required
            error={errors.confirmPassword}
          >
            <div className="relative">
              <input
                id="register-confirm"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                value={values.confirmPassword}
                onChange={(e) => updateField('confirmPassword', e.target.value)}
                onBlur={() => handleBlur('confirmPassword')}
                placeholder="Re-enter your password"
                aria-invalid={Boolean(errors.confirmPassword)}
                className={`${inputClass(errors.confirmPassword)} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={showConfirm ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-200"
              >
                {showConfirm ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </FormField>

          <div className="space-y-1">
            <label className="flex items-start gap-2.5 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={values.acceptTerms}
                onChange={(e) => updateField('acceptTerms', e.target.checked)}
                onBlur={() => handleBlur('acceptTerms')}
                className="mt-0.5 h-4 w-4 rounded border-slate-700 bg-slate-950 text-indigo-600 focus:ring-indigo-500"
              />
              <span>
                I confirm my study tasks are stored locally per user session and
                authentication is handled via Firebase Auth.
              </span>
            </label>
            {errors.acceptTerms && (
              <p role="alert" className="text-xs font-medium text-rose-400">
                {errors.acceptTerms}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Create Account
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-800" />
          <span className="text-xs uppercase tracking-wider text-slate-500">
            or continue with
          </span>
          <div className="h-px flex-1 bg-slate-800" />
        </div>

        <button
          type="button"
          onClick={handleGoogleSignUp}
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm font-medium text-slate-100 transition hover:border-slate-600 hover:bg-slate-800 disabled:opacity-60"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.8-5.5 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-2H12z"
            />
          </svg>
          Sign up with Google
        </button>

        <p className="mt-6 text-center text-sm text-slate-400">
          Already registered?{' '}
          <Link
            to="/login"
            className="font-semibold text-indigo-400 hover:text-indigo-300"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
