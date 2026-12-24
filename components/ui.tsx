import type {
  ButtonHTMLAttributes,
  DialogHTMLAttributes,
  HTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { forwardRef } from "react";

const focusRing =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-text)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "md" | "lg" | "pill";

const buttonVariants: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--accent-strong)] text-white hover:bg-[var(--accent-strong-hover)]",
  secondary:
    "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-hover)] hover:border-[var(--border-hover)]",
  ghost: "text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]",
  danger: "bg-[var(--danger)] text-white hover:opacity-90",
};

const buttonSizes: Record<ButtonSize, string> = {
  md: "min-h-11 rounded-[var(--radius-control)] px-5 py-2.5 text-sm",
  lg: "min-h-12 rounded-[var(--radius-control)] px-6 py-3 text-base",
  pill: "min-h-11 rounded-full px-5 py-2.5 text-sm",
};

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function buttonClassName(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
): string {
  return `inline-flex items-center justify-center gap-2 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${buttonVariants[variant]} ${buttonSizes[size]} ${focusRing}`;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button({ variant = "primary", size = "md", className = "", type = "button", ...props }, ref) {
    return (
      <button
        ref={ref}
        type={type}
        className={`${buttonClassName(variant, size)} ${className}`}
        {...props}
      />
    );
  },
);

export type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton({ label, className = "", type = "button", ...props }, ref) {
    return (
      <button
        ref={ref}
        type={type}
        aria-label={label}
        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-control)] text-[var(--muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text)] disabled:cursor-not-allowed disabled:opacity-50 ${focusRing} ${className}`}
        {...props}
      />
    );
  },
);

export const inputClassName =
  "min-h-11 w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--muted)] transition-colors hover:border-[var(--border-hover)] focus:border-[var(--accent)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-text)] disabled:cursor-not-allowed disabled:opacity-60";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className = "", ...props }, ref) {
    return <input ref={ref} className={`${inputClassName} ${className}`} {...props} />;
  },
);

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function Textarea({ className = "", ...props }, ref) {
    return <textarea ref={ref} className={`${inputClassName} ${className}`} {...props} />;
  },
);

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  function Select({ className = "", ...props }, ref) {
    return <select ref={ref} className={`${inputClassName} ${className}`} {...props} />;
  },
);

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-[var(--text)]">
        {label}
      </label>
      {children}
      {error ? (
        <p role="alert" className="mt-1.5 text-sm text-[var(--danger)]">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-sm text-[var(--muted)]">{hint}</p>
      ) : null}
    </div>
  );
}

export function panelClassName(elevated = false): string {
  return `rounded-[var(--radius-panel)] border border-[var(--border)] ${elevated ? "bg-[var(--elevated)]" : "bg-[var(--surface)]"}`;
}

export function Panel({
  elevated = false,
  as: Tag = "section",
  className = "",
  ...props
}: HTMLAttributes<HTMLElement> & {
  elevated?: boolean;
  as?: "section" | "div" | "article";
}) {
  return <Tag className={`${panelClassName(elevated)} ${className}`} {...props} />;
}

type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger";

const badgeTones: Record<BadgeTone, string> = {
  neutral: "bg-[var(--surface-hover)] text-[var(--muted)]",
  accent: "bg-[var(--accent-soft)] text-[var(--accent-soft-text)]",
  success: "bg-[var(--surface-hover)] text-[var(--success)]",
  warning: "bg-[var(--surface-hover)] text-[var(--warning)]",
  danger: "bg-[var(--surface-hover)] text-[var(--danger)]",
};

export function Badge({
  tone = "neutral",
  className = "",
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={`inline-flex min-h-6 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeTones[tone]} ${className}`}
      {...props}
    />
  );
}

export function PageHeader({
  label,
  title,
  description,
  action,
  className = "",
}: {
  label?: string;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap items-start justify-between gap-4 ${className}`}>
      <div className="min-w-0">
        {label ? (
          <p className="mb-1 text-sm font-semibold text-[var(--accent-text)]">{label}</p>
        ) : null}
        <h1 className="type-page-title flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[var(--text)]">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--muted)] [text-wrap:pretty]">
            {description}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export const Dialog = forwardRef<
  HTMLDialogElement,
  DialogHTMLAttributes<HTMLDialogElement> & { label: string }
>(function Dialog({ label, className = "", children, ...props }, ref) {
  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={`asuma-dialog m-auto w-[min(92vw,28rem)] rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--elevated)] p-0 text-[var(--text)] shadow-[var(--shadow-float)] ${className}`}
      {...props}
    >
      {children}
    </dialog>
  );
});

export function EmptyState({
  title,
  description,
  action,
  className = "",
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-[var(--radius-panel)] border border-dashed border-[var(--border)] px-5 py-10 text-center ${className}`}
    >
      <p className="type-section-title text-[var(--text)]">{title}</p>
      {description ? <p className="mx-auto mt-1.5 max-w-md text-sm text-[var(--muted)]">{description}</p> : null}
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-[var(--radius-control)] bg-[var(--surface-hover)] ${className}`} />;
}
