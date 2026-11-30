import type { ReactNode } from 'react'

interface FormFieldProps {
  id: string
  label: string
  error?: string
  hint?: string
  required?: boolean
  rightElement?: ReactNode
  children: ReactNode
}

export function FormField({
  id,
  label,
  error,
  hint,
  required = false,
  rightElement,
  children,
}: FormFieldProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-sm font-medium text-slate-200"
        >
          {label}
          {required && <span className="ml-1 text-rose-400">*</span>}
        </label>
        {rightElement}
      </div>

      {children}

      {error ? (
        <p
          role="alert"
          className="text-xs font-medium text-rose-400 flex items-center gap-1"
        >
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-slate-400">{hint}</p>
      ) : null}
    </div>
  )
}
