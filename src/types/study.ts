export type TaskCategory = 'Lecture' | 'Assignment' | 'Exam Prep' | 'Lab' | 'Project'
export type TaskPriority = 'Low' | 'Medium' | 'High'
export type TaskStatus = 'Pending' | 'In Progress' | 'Completed'

export interface StudyTask {
  id: string
  title: string
  courseCode: string
  category: TaskCategory
  priority: TaskPriority
  status: TaskStatus
  dueDate: string
  estimatedHours: number
  notes: string
  createdAt: string
}

export interface StudyTaskFormValues {
  title: string
  courseCode: string
  category: TaskCategory
  priority: TaskPriority
  status: TaskStatus
  dueDate: string
  estimatedHours: string
  notes: string
}

export interface RegisterFormValues {
  fullName: string
  email: string
  password: string
  confirmPassword: string
  acceptTerms: boolean
}

export interface LoginFormValues {
  email: string
  password: string
}

export interface ProfileFormValues {
  displayName: string
  photoURL: string
}

export type FieldErrors<T> = Partial<Record<keyof T, string>>

export interface AuthUserProfile {
  uid: string
  displayName: string | null
  email: string | null
  photoURL: string | null
  emailVerified: boolean
  providerId: string
  isDemo?: boolean
}
