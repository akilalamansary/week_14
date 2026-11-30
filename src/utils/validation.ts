import type {
  FieldErrors,
  LoginFormValues,
  ProfileFormValues,
  RegisterFormValues,
  StudyTaskFormValues,
} from '@/types/study'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const COURSE_CODE_REGEX = /^[A-Za-z]{2,6}\s?-?\d{2,4}[A-Za-z]?$/

export interface PasswordStrength {
  score: number
  label: 'Very Weak' | 'Weak' | 'Fair' | 'Strong' | 'Very Strong'
  barColor: string
  textColor: string
}

export function getPasswordStrength(password: string): PasswordStrength {
  if (!password) {
    return {
      score: 0,
      label: 'Very Weak',
      barColor: 'bg-slate-700',
      textColor: 'text-slate-400',
    }
  }

  let score = 0
  if (password.length >= 8) score += 1
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1
  if (/\d/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password)) score += 1

  switch (score) {
    case 1:
      return { score, label: 'Weak', barColor: 'bg-rose-500', textColor: 'text-rose-400' }
    case 2:
      return { score, label: 'Fair', barColor: 'bg-amber-500', textColor: 'text-amber-400' }
    case 3:
      return { score, label: 'Strong', barColor: 'bg-emerald-500', textColor: 'text-emerald-400' }
    case 4:
      return { score, label: 'Very Strong', barColor: 'bg-cyan-400', textColor: 'text-cyan-300' }
    default:
      return { score: 0, label: 'Very Weak', barColor: 'bg-rose-600', textColor: 'text-rose-400' }
  }
}

export function validateEmail(email: string): string | undefined {
  const trimmed = email.trim()
  if (!trimmed) return 'Email address is required.'
  if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address.'
  return undefined
}

export function validateLoginForm(values: LoginFormValues): FieldErrors<LoginFormValues> {
  const errors: FieldErrors<LoginFormValues> = {}

  const emailError = validateEmail(values.email)
  if (emailError) errors.email = emailError

  if (!values.password) {
    errors.password = 'Password is required.'
  } else if (values.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.'
  }

  return errors
}

export function validateRegisterForm(
  values: RegisterFormValues,
): FieldErrors<RegisterFormValues> {
  const errors: FieldErrors<RegisterFormValues> = {}
  const trimmedName = values.fullName.trim()

  if (!trimmedName) {
    errors.fullName = 'Full name is required.'
  } else if (trimmedName.length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.'
  } else if (trimmedName.length > 50) {
    errors.fullName = 'Full name cannot exceed 50 characters.'
  }

  const emailError = validateEmail(values.email)
  if (emailError) errors.email = emailError

  if (!values.password) {
    errors.password = 'Password is required.'
  } else if (values.password.length < 8) {
    errors.password = 'Password must be at least 8 characters long.'
  } else if (!/[A-Z]/.test(values.password) || !/[a-z]/.test(values.password)) {
    errors.password = 'Include both uppercase and lowercase letters.'
  } else if (!/\d/.test(values.password)) {
    errors.password = 'Include at least one number.'
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.'
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  if (!values.acceptTerms) {
    errors.acceptTerms = 'You must agree to the study workspace terms to register.'
  }

  return errors
}

export function validateStudyTaskForm(
  values: StudyTaskFormValues,
  isEditing = false,
): FieldErrors<StudyTaskFormValues> {
  const errors: FieldErrors<StudyTaskFormValues> = {}
  const title = values.title.trim()
  const courseCode = values.courseCode.trim()
  const notes = values.notes.trim()

  if (!title) {
    errors.title = 'Task title is required.'
  } else if (title.length < 3) {
    errors.title = 'Title must be at least 3 characters.'
  } else if (title.length > 80) {
    errors.title = 'Title cannot exceed 80 characters.'
  }

  if (!courseCode) {
    errors.courseCode = 'Course code is required (e.g., CSE 301).'
  } else if (!COURSE_CODE_REGEX.test(courseCode)) {
    errors.courseCode = 'Use a valid format like CSE 301, MAT102, or ENG-204.'
  }

  if (!values.dueDate) {
    errors.dueDate = 'Due date is required.'
  } else if (!isEditing) {
    const today = new Date().toISOString().split('T')[0]
    if (values.dueDate < today) {
      errors.dueDate = 'Due date cannot be in the past for a new study task.'
    }
  }

  const parsedHours = Number(values.estimatedHours)
  if (!values.estimatedHours.trim()) {
    errors.estimatedHours = 'Estimated study hours are required.'
  } else if (!Number.isFinite(parsedHours) || parsedHours < 0.5 || parsedHours > 24) {
    errors.estimatedHours = 'Enter a valid duration between 0.5 and 24 hours.'
  }

  if (notes.length > 300) {
    errors.notes = `Notes must be 300 characters or fewer (${notes.length}/300).`
  }

  return errors
}

export function validateProfileForm(
  values: ProfileFormValues,
): FieldErrors<ProfileFormValues> {
  const errors: FieldErrors<ProfileFormValues> = {}
  const name = values.displayName.trim()
  const photo = values.photoURL.trim()

  if (!name) {
    errors.displayName = 'Display name is required.'
  } else if (name.length < 2 || name.length > 50) {
    errors.displayName = 'Display name must be between 2 and 50 characters.'
  }

  if (photo) {
    try {
      const parsed = new URL(photo)
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        errors.photoURL = 'Photo URL must start with http:// or https://'
      }
    } catch {
      errors.photoURL = 'Please enter a valid URL (or leave blank).'
    }
  }

  return errors
}

export function hasErrors<T>(errors: FieldErrors<T>): boolean {
  return Object.values(errors).some(Boolean)
}
