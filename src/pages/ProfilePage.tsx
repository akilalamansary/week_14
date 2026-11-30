import { useState, type FormEvent } from 'react'
import { CheckCircle2, Loader2, Save, Shield, User } from 'lucide-react'
import { FormField } from '@/components/FormField'
import { mapFirebaseAuthError } from '@/firebase/firebase.config'
import { useAuth } from '@/hooks/useAuth'
import type { FieldErrors, ProfileFormValues } from '@/types/study'
import { hasErrors, validateProfileForm } from '@/utils/validation'

export function ProfilePage() {
  const { user, updateUserProfile } = useAuth()

  const [values, setValues] = useState<ProfileFormValues>({
    displayName: user?.displayName ?? '',
    photoURL: user?.photoURL ?? '',
  })
  const [touched, setTouched] = useState<
    Partial<Record<keyof ProfileFormValues, boolean>>
  >({})
  const [errors, setErrors] = useState<FieldErrors<ProfileFormValues>>({})
  const [saving, setSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)

  const updateField = <K extends keyof ProfileFormValues>(
    field: K,
    value: ProfileFormValues[K],
  ) => {
    const nextValues = { ...values, [field]: value }
    setValues(nextValues)
    setSaveSuccess(null)
    setSaveError(null)

    if (touched[field]) {
      const nextErrors = validateProfileForm(nextValues)
      setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }))
    }
  }

  const handleBlur = (field: keyof ProfileFormValues) => {
    setTouched((prev) => ({ ...prev, [field]: true }))
    const nextErrors = validateProfileForm(values)
    setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setTouched({ displayName: true, photoURL: true })
    setSaveSuccess(null)
    setSaveError(null)

    const validationErrors = validateProfileForm(values)
    setErrors(validationErrors)
    if (hasErrors(validationErrors)) return

    try {
      setSaving(true)
      await updateUserProfile(values.displayName, values.photoURL)
      setSaveSuccess('Profile updated successfully!')
    } catch (error) {
      setSaveError(mapFirebaseAuthError(error))
    } finally {
      setSaving(false)
    }
  }

  const inputClass = (fieldError?: string) =>
    `w-full rounded-xl border bg-slate-950/80 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:ring-2 ${
      fieldError
        ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/25'
        : 'border-slate-700/80 focus:border-indigo-500 focus:ring-indigo-500/25'
    }`

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
          Account Settings
        </p>
        <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
          Student Profile
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Update your Firebase profile metadata using validated controlled inputs.
        </p>
      </div>

      {/* Identity Overview Card */}
      <div className="flex flex-col gap-5 rounded-2xl border border-slate-800 bg-slate-900/80 p-6 sm:flex-row sm:items-center">
        {values.photoURL && !errors.photoURL ? (
          <img
            src={values.photoURL}
            alt="Profile preview"
            className="h-16 w-16 rounded-2xl border border-slate-700 object-cover"
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/20 text-indigo-300">
            <User className="h-8 w-8" />
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-lg font-semibold text-white">
              {user?.displayName || 'Unnamed Student'}
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full border border-indigo-500/30 bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-300">
              <Shield className="h-3 w-3" />
              {user?.isDemo ? 'Classroom Demo' : user?.providerId}
            </span>
          </div>
          <p className="truncate text-sm text-slate-400">{user?.email}</p>
          <p className="truncate font-mono text-xs text-slate-500">
            UID: {user?.uid}
          </p>
        </div>
      </div>

      {/* Controlled Profile Edit Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-6"
      >
        <h3 className="text-base font-semibold text-white">
          Edit Public Profile
        </h3>

        {saveSuccess && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs font-medium text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {saveSuccess}
          </div>
        )}

        {saveError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs font-medium text-rose-300"
          >
            {saveError}
          </div>
        )}

        <FormField
          id="profile-display-name"
          label="Display Name"
          required
          error={errors.displayName}
        >
          <input
            id="profile-display-name"
            type="text"
            value={values.displayName}
            onChange={(e) => updateField('displayName', e.target.value)}
            onBlur={() => handleBlur('displayName')}
            placeholder="Your full name"
            aria-invalid={Boolean(errors.displayName)}
            className={inputClass(errors.displayName)}
          />
        </FormField>

        <FormField
          id="profile-photo-url"
          label="Avatar Photo URL"
          error={errors.photoURL}
          hint="Optional: paste an https:// image link to update your Firebase photoURL."
        >
          <input
            id="profile-photo-url"
            type="url"
            value={values.photoURL}
            onChange={(e) => updateField('photoURL', e.target.value)}
            onBlur={() => handleBlur('photoURL')}
            placeholder="https://example.com/avatar.png"
            aria-invalid={Boolean(errors.photoURL)}
            className={inputClass(errors.photoURL)}
          />
        </FormField>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-500 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Profile
          </button>
        </div>
      </form>
    </div>
  )
}
