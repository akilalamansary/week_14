import type { StudyTask } from '@/types/study'

function offsetDate(daysFromToday: number): string {
  const date = new Date()
  date.setDate(date.getDate() + daysFromToday)
  return date.toISOString().split('T')[0]
}

export const INITIAL_STUDY_TASKS: StudyTask[] = [
  {
    id: 'task-react-firebase',
    title: 'Implement Firebase Auth & Protected Routes',
    courseCode: 'WEB 401',
    category: 'Project',
    priority: 'High',
    status: 'In Progress',
    dueDate: offsetDate(2),
    estimatedHours: 3.5,
    notes: 'Verify Email/Password sign-up, Google popup login, and AuthContext state persistence.',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'task-algo-dp',
    title: 'Dynamic Programming Practice Set',
    courseCode: 'CSE 305',
    category: 'Assignment',
    priority: 'High',
    status: 'Pending',
    dueDate: offsetDate(4),
    estimatedHours: 4,
    notes: 'Solve knapsack, LCS, and coin change problems before lab quiz.',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'task-db-normalization',
    title: 'Review BCNF & Indexing Slides',
    courseCode: 'CSE 220',
    category: 'Lecture',
    priority: 'Medium',
    status: 'Completed',
    dueDate: offsetDate(1),
    estimatedHours: 2,
    notes: 'Summarized functional dependencies and B+ tree lookup complexity.',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'task-ui-accessibility',
    title: 'Tailwind Responsive Audit & Form Labels',
    courseCode: 'DES 210',
    category: 'Lab',
    priority: 'Low',
    status: 'Pending',
    dueDate: offsetDate(6),
    estimatedHours: 1.5,
    notes: 'Check mobile breakpoints and aria-invalid states across all controlled inputs.',
    createdAt: new Date().toISOString(),
  },
]

export function getTasksStorageKey(uid: string): string {
  return `studyflow.tasks.v1.${uid}`
}

export function loadUserTasks(uid: string): StudyTask[] {
  try {
    const raw = localStorage.getItem(getTasksStorageKey(uid))
    if (!raw) return INITIAL_STUDY_TASKS
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as StudyTask[]) : INITIAL_STUDY_TASKS
  } catch {
    return INITIAL_STUDY_TASKS
  }
}

export function saveUserTasks(uid: string, tasks: StudyTask[]): void {
  try {
    localStorage.setItem(getTasksStorageKey(uid), JSON.stringify(tasks))
  } catch {
    // Ignore storage quota errors
  }
}
