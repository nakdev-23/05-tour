"use client";

import * as React from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

let idCounter = 0;
function useFieldId(provided?: string) {
  const [generated] = React.useState(() => `fld-${++idCounter}`);
  return provided ?? generated;
}

interface FieldWrapProps {
  label?: string;
  htmlFor: string;
  required?: boolean;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}

export function Field({
  label,
  htmlFor,
  required,
  error,
  hint,
  className,
  children,
}: FieldWrapProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="text-sm font-medium text-ink-soft"
        >
          {label}
          {required && <span className="text-destructive"> *</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="flex items-start gap-1.5 text-xs text-destructive">
          <AlertCircle className="size-3.5 shrink-0 mt-px" aria-hidden />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p className="text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

const baseField =
  "h-11 w-full rounded-lg border bg-surface px-3.5 text-sm text-ink placeholder:text-faint transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-55";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  wrapClassName?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ id, label, error, hint, required, className, wrapClassName, ...props }, ref) => {
    const fieldId = useFieldId(id);
    const control = (
      <input
        ref={ref}
        id={fieldId}
        required={required}
        aria-invalid={!!error}
        aria-describedby={error ? `${fieldId}-err` : undefined}
        className={cn(
          baseField,
          error ? "border-destructive" : "border-border-strong",
          className,
        )}
        {...props}
      />
    );
    if (!label && !error && !hint) return control;
    return (
      <Field
        label={label}
        htmlFor={fieldId}
        required={required}
        error={error}
        hint={hint}
        className={wrapClassName}
      >
        {control}
      </Field>
    );
  },
);
Input.displayName = "Input";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ id, label, error, hint, required, className, ...props }, ref) => {
    const fieldId = useFieldId(id);
    const control = (
      <textarea
        ref={ref}
        id={fieldId}
        required={required}
        aria-invalid={!!error}
        className={cn(
          baseField,
          "h-auto min-h-24 py-2.5 leading-relaxed resize-y",
          error ? "border-destructive" : "border-border-strong",
          className,
        )}
        {...props}
      />
    );
    if (!label && !error && !hint) return control;
    return (
      <Field label={label} htmlFor={fieldId} required={required} error={error} hint={hint}>
        {control}
      </Field>
    );
  },
);
Textarea.displayName = "Textarea";

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ id, label, error, hint, required, className, children, ...props }, ref) => {
    const fieldId = useFieldId(id);
    const control = (
      <select
        ref={ref}
        id={fieldId}
        required={required}
        aria-invalid={!!error}
        className={cn(
          baseField,
          "cursor-pointer appearance-none bg-[length:1rem] bg-[right_0.75rem_center] bg-no-repeat pr-9",
          error ? "border-destructive" : "border-border-strong",
          className,
        )}
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
        }}
        {...props}
      >
        {children}
      </select>
    );
    if (!label && !error && !hint) return control;
    return (
      <Field label={label} htmlFor={fieldId} required={required} error={error} hint={hint}>
        {control}
      </Field>
    );
  },
);
Select.displayName = "Select";
