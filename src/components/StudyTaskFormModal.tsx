import { useState, type FormEvent } from 'react'
import { Save, X } from 'lucide-react'
import { FormField } from '@/components/FormField'
import type {
  FieldErrors,
  StudyTask,
  StudyTaskFormValues,
  TaskCategory,
  TaskPriority,
  TaskStatus,
} from '@/types/study'
import { hasErrors, validateStudyTaskForm } from '@/utils/validation'

interface StudyTaskFormModalProps {
  initialTask?: StudyTask | null
  onClose: () => void
  onSave: (task: StudyTask) => void
}

const CATEGORIES: TaskCategory[] = [
  'Lecture',
  'Assignment',
  'Exam Prep',
  'Lab',
  'Project',
]
const PRIORITIES: TaskPriority[] = ['Low', 'Medium', 'High']
const STATUSES: TaskStatus[] = ['Pending', 'In Progress', 'Completed']

function getDefaultDueDate(): string {
  const date = new Date()
  date.setDate(date.getDate() + 2)
  return date.toISOString().split('T')[0]
}

export function StudyTaskFormModal({
  initialTask,
  onClose,
  onSave,
}: StudyTaskFormModalProps) {
  const isEditing = Boolean(initialTask)

  const [values, setValues] = useState<StudyTaskFormValues>(() =>
    initialTask
      ? {
          title: initialTask.title,
          courseCode: initialTask.courseCode,
          category: initialTask.category,
          priority: initialTask.priority,
          status: initialTask.status,
          dueDate: initialTask.dueDate,
          estimatedHours: String(initialTask.estimatedHours),
          notes: initialTask.notes,
        }
      : {
          title: '',
          courseCode: '',
          category: 'Assignment',
          priority: 'Medium',
          status: 'Pending',
          dueDate: getDefaultDueDate(),
          estimatedHours: '2',
          notes: '',
        },
  )

  const [touched, setTouched] = useState<Partial<Record<keyof StudyTaskFormValues, boolean>>>({})
  const [errors, setErrors] = useState<FieldErrors<StudyTaskFormValues>>({})

  const updateField = <K extends keyof StudyTaskFormValues>(
    field: K,
    value: StudyTaskFormValues[K],
  ) => {
    const nextValues = { ...values, [field]: value }
    setValues(nextValues)

    if (touched[field]) {
      const nextErrors = validateStudyTaskForm(nextValues, isEditing)
      setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }))
    }
  }

  const handleBlur = (field: keyof StudyTaskFormValues) => {
    setTouched((prev) => ({ ...prev, [field]: true }))
    const nextErrors = validateStudyTaskForm(values, isEditing)
    setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const allTouched: Partial<Record<keyof StudyTaskFormValues, boolean>> = {
      title: true,
      courseCode: true,
      category: true,
      priority: true,
      status: true,
      dueDate: true,
      estimatedHours: true,
      notes: true,
    }
    setTouched(allTouched)

    const validationErrors = validateStudyTaskForm(values, isEditing)
    setErrors(validationErrors)

    if (hasErrors(validationErrors)) return

    const savedTask: StudyTask = {
      id: initialTask?.id ?? `task-${crypto.randomUUID()}`,
      title: values.title.trim(),
      courseCode: values.courseCode.trim().toUpperCase(),
      category: values.category,
      priority: values.priority,
      status: values.status,
      dueDate: values.dueDate,
      estimatedHours: Number(values.estimatedHours),
      notes: values.notes.trim(),
      createdAt: initialTask?.createdAt ?? new Date().toISOString(),
    }

    onSave(savedTask)
  }

  const inputClass = (fieldError?: string) =>
    `w-full rounded-xl border bg-slate-950/80 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:ring-2 ${
      fieldError
        ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/25'
        : 'border-slate-700/80 focus:border-indigo-500 focus:ring-indigo-500/25'
    }`

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h2
              id="task-modal-title"
              className="text-lg font-semibold text-white"
            >
              {isEditing ? 'Edit Study Task' : 'Add New Study Task'}
            </h2>
            <p className="text-xs text-slate-400">
              Controlled form inputs with live validation and per-user persistence.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <FormField
            id="task-title"
            label="Task Title"
            required
            error={errors.title}
            rightElement={
              <span className="text-xs text-slate-400">
                {values.title.trim().length}/80
              </span>
            }
          >
            <input
              id="task-title"
              type="text"
              value={values.title}
              onChange={(e) => updateField('title', e.target.value)}
              onBlur={() => handleBlur('title')}
              placeholder="e.g., Build Firebase Auth Protected Routes"
              aria-invalid={Boolean(errors.title)}
              className={inputClass(errors.title)}
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              id="task-course"
              label="Course Code"
              required
              error={errors.courseCode}
              hint="Format: CSE 301, MAT102, WEB-401"
            >
              <input
                id="task-course"
                type="text"
                value={values.courseCode}
                onChange={(e) => updateField('courseCode', e.target.value)}
                onBlur={() => handleBlur('courseCode')}
                placeholder="WEB 401"
                aria-invalid={Boolean(errors.courseCode)}
                className={inputClass(errors.courseCode)}
              />
            </FormField>

            <FormField
              id="task-category"
              label="Category"
              required
              error={errors.category}
            >
              <select
                id="task-category"
                value={values.category}
                onChange={(e) =>
                  updateField('category', e.target.value as TaskCategory)
                }
                className={inputClass(errors.category)}
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <FormField
              id="task-priority"
              label="Priority"
              required
              error={errors.priority}
            >
              <select
                id="task-priority"
                value={values.priority}
                onChange={(e) =>
                  updateField('priority', e.target.value as TaskPriority)
                }
                className={inputClass(errors.priority)}
              >
                {PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField
              id="task-status"
              label="Status"
              required
              error={errors.status}
            >
              <select
                id="task-status"
                value={values.status}
                onChange={(e) =>
                  updateField('status', e.target.value as TaskStatus)
                }
                className={inputClass(errors.status)}
              >
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField
              id="task-hours"
              label="Est. Hours"
              required
              error={errors.estimatedHours}
            >
              <input
                id="task-hours"
                type="number"
                min="0.5"
                max="24"
                step="0.5"
                value={values.estimatedHours}
                onChange={(e) => updateField('estimatedHours', e.target.value)}
                onBlur={() => handleBlur('estimatedHours')}
                aria-invalid={Boolean(errors.estimatedHours)}
                className={inputClass(errors.estimatedHours)}
              />
            </FormField>
          </div>

          <FormField
            id="task-due-date"
            label="Due Date"
            required
            error={errors.dueDate}
          >
            <input
              id="task-due-date"
              type="date"
              value={values.dueDate}
              onChange={(e) => updateField('dueDate', e.target.value)}
              onBlur={() => handleBlur('dueDate')}
              aria-invalid={Boolean(errors.dueDate)}
              className={inputClass(errors.dueDate)}
            />
          </FormField>

          <FormField
            id="task-notes"
            label="Study Notes"
            error={errors.notes}
            rightElement={
              <span className="text-xs text-slate-400">
                {values.notes.trim().length}/300
              </span>
            }
          >
            <textarea
              id="task-notes"
              rows={3}
              value={values.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              onBlur={() => handleBlur('notes')}
              placeholder="Chapters to cover, rubric notes, or key reminders..."
              aria-invalid={Boolean(errors.notes)}
              className={inputClass(errors.notes)}
            />
          </FormField>

          <div className="flex items-center justify-end gap-3 border-t border-slate-800 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-500"
            >
              <Save className="h-4 w-4" />
              {isEditing ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
