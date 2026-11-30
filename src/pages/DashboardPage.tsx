import { useEffect, useMemo, useState } from 'react'
import {
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  Layers,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react'
import { StudyTaskFormModal } from '@/components/StudyTaskFormModal'
import {
  INITIAL_STUDY_TASKS,
  loadUserTasks,
  saveUserTasks,
} from '@/data/seedTasks'
import { useAuth } from '@/hooks/useAuth'
import type { StudyTask, TaskPriority, TaskStatus } from '@/types/study'

type StatusFilter = 'All' | TaskStatus
type SortOption = 'dueDate' | 'priority' | 'hours'

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  High: 3,
  Medium: 2,
  Low: 1,
}

const PRIORITY_BADGE: Record<TaskPriority, string> = {
  High: 'border-rose-500/30 bg-rose-500/15 text-rose-300',
  Medium: 'border-amber-500/30 bg-amber-500/15 text-amber-300',
  Low: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
}

const STATUS_BADGE: Record<TaskStatus, string> = {
  Pending: 'border-slate-700 bg-slate-800 text-slate-300',
  'In Progress': 'border-indigo-500/30 bg-indigo-500/15 text-indigo-300',
  Completed: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
}

const NEXT_STATUS: Record<TaskStatus, TaskStatus> = {
  Pending: 'In Progress',
  'In Progress': 'Completed',
  Completed: 'Pending',
}

export function DashboardPage() {
  const { user } = useAuth()
  const uid = user?.uid ?? 'guest'
  return <DashboardContent key={uid} uid={uid} displayName={user?.displayName || user?.email || 'Student'} />
}

function DashboardContent({ uid, displayName }: { uid: string; displayName: string }) {
  const [tasks, setTasks] = useState<StudyTask[]>(() => loadUserTasks(uid))
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All')
  const [courseFilter, setCourseFilter] = useState('All')
  const [sortBy, setSortBy] = useState<SortOption>('dueDate')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<StudyTask | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    saveUserTasks(uid, tasks)
  }, [uid, tasks])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 3000)
    return () => window.clearTimeout(timer)
  }, [toast])

  const courses = useMemo(() => {
    const unique = Array.from(new Set(tasks.map((t) => t.courseCode))).sort()
    return ['All', ...unique]
  }, [tasks])

  const stats = useMemo(() => {
    const total = tasks.length
    const completed = tasks.filter((t) => t.status === 'Completed').length
    const totalHours = tasks.reduce((sum, t) => sum + t.estimatedHours, 0)
    const highPriorityOpen = tasks.filter(
      (t) => t.priority === 'High' && t.status !== 'Completed',
    ).length
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0
    return { total, completed, totalHours, highPriorityOpen, completionRate }
  }, [tasks])

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return tasks
      .filter((task) => {
        if (statusFilter !== 'All' && task.status !== statusFilter) return false
        if (courseFilter !== 'All' && task.courseCode !== courseFilter) return false
        if (!q) return true
        return (
          task.title.toLowerCase().includes(q) ||
          task.courseCode.toLowerCase().includes(q) ||
          task.notes.toLowerCase().includes(q)
        )
      })
      .sort((a, b) => {
        if (sortBy === 'priority') {
          return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority]
        }
        if (sortBy === 'hours') {
          return b.estimatedHours - a.estimatedHours
        }
        return a.dueDate.localeCompare(b.dueDate)
      })
  }, [tasks, searchQuery, statusFilter, courseFilter, sortBy])

  const handleSaveTask = (saved: StudyTask) => {
    setTasks((prev) => {
      const exists = prev.some((item) => item.id === saved.id)
      if (exists) {
        return prev.map((item) => (item.id === saved.id ? saved : item))
      }
      return [saved, ...prev]
    })
    setToast(editingTask ? `Updated "${saved.title}"` : `Added "${saved.title}"`)
    setIsModalOpen(false)
    setEditingTask(null)
  }

  const handleCycleStatus = (taskId: string) => {
    setTasks((prev) =>
      prev.map((item) =>
        item.id === taskId
          ? { ...item, status: NEXT_STATUS[item.status] }
          : item,
      ),
    )
  }

  const handleDeleteTask = (task: StudyTask) => {
    setTasks((prev) => prev.filter((item) => item.id !== task.id))
    setToast(`Deleted "${task.title}"`)
  }

  const handleResetSamples = () => {
    setTasks(INITIAL_STUDY_TASKS)
    setSearchQuery('')
    setStatusFilter('All')
    setCourseFilter('All')
    setToast('Sample study tasks restored')
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
            Protected Study Workspace
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
            Welcome, {displayName}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage assignments, track study hours, and filter upcoming course milestones.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleResetSamples}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs font-semibold text-slate-300 transition hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Samples
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingTask(null)
              setIsModalOpen(true)
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-500"
          >
            <Plus className="h-4 w-4" />
            Add Study Task
          </button>
        </div>
      </div>

      {toast && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-emerald-200">
          {toast}
        </div>
      )}

      {/* Stat Tiles */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Total Study Tasks</span>
            <Layers className="h-4 w-4 text-indigo-400" />
          </div>
          <p className="mt-2 text-3xl font-bold text-white">{stats.total}</p>
          <p className="mt-1 text-xs text-slate-400">
            Across {Math.max(courses.length - 1, 0)} courses
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Completion Progress</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-3xl font-bold text-white">
            {stats.completionRate}%
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${stats.completionRate}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Planned Study Hours</span>
            <Clock className="h-4 w-4 text-cyan-400" />
          </div>
          <p className="mt-2 text-3xl font-bold text-white">
            {stats.totalHours.toFixed(1)}h
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {stats.completed} of {stats.total} completed
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">High Priority Open</span>
            <Flame className="h-4 w-4 text-rose-400" />
          </div>
          <p className="mt-2 text-3xl font-bold text-white">
            {stats.highPriorityOpen}
          </p>
          <p className="mt-1 text-xs text-slate-400">Focus tasks due soon</p>
        </div>
      </div>

      {/* Controlled Filter & Search Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by task title, course code, or notes..."
            className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 py-2 pl-10 pr-3 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['All', 'Pending', 'In Progress', 'Completed'] as StatusFilter[]).map(
            (status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  statusFilter === status
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-950 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                {status}
              </button>
            ),
          )}

          <select
            aria-label="Filter by course"
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-indigo-500"
          >
            {courses.map((course) => (
              <option key={course} value={course}>
                {course === 'All' ? 'All Courses' : course}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort tasks"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-indigo-500"
          >
            <option value="dueDate">Sort: Due Date</option>
            <option value="priority">Sort: Priority</option>
            <option value="hours">Sort: Est. Hours</option>
          </select>
        </div>
      </div>

      {/* Task List */}
      {filteredTasks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-12 text-center">
          <p className="text-base font-semibold text-slate-200">
            No study tasks match your filters
          </p>
          <p className="mt-1 text-sm text-slate-400">
            Try clearing your search query or create a new study task.
          </p>
          <button
            type="button"
            onClick={() => {
              setEditingTask(null)
              setIsModalOpen(true)
            }}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            <Plus className="h-4 w-4" />
            Add Study Task
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredTasks.map((task) => (
            <article
              key={task.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/75 p-5 transition hover:border-slate-700"
            >
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-cyan-500/15 px-2.5 py-0.5 text-xs font-bold tracking-wide text-cyan-300">
                      {task.courseCode}
                    </span>
                    <span className="rounded-md bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                      {task.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${PRIORITY_BADGE[task.priority]}`}
                    >
                      {task.priority}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCycleStatus(task.id)}
                      title="Click to cycle status"
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition hover:brightness-110 ${STATUS_BADGE[task.status]}`}
                    >
                      {task.status}
                    </button>
                  </div>
                </div>

                <h2
                  className={`text-base font-semibold ${
                    task.status === 'Completed'
                      ? 'text-slate-400 line-through'
                      : 'text-white'
                  }`}
                >
                  {task.title}
                </h2>

                {task.notes && (
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {task.notes}
                  </p>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-3.5 text-xs text-slate-400">
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-slate-500" />
                    Due {task.dueDate}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-slate-500" />
                    {task.estimatedHours}h
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTask(task)
                      setIsModalOpen(true)
                    }}
                    aria-label={`Edit ${task.title}`}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-indigo-300"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteTask(task)}
                    aria-label={`Delete ${task.title}`}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {isModalOpen && (
        <StudyTaskFormModal
          initialTask={editingTask}
          onClose={() => {
            setIsModalOpen(false)
            setEditingTask(null)
          }}
          onSave={handleSaveTask}
        />
      )}
    </div>
  )
}
