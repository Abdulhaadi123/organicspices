import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

interface Base {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  optional?: boolean;
}

function Wrap({ label, name, error, hint, optional, children }: Base & { children: ReactNode }) {
  return (
    <div>
      <label className="label" htmlFor={`f-${name}`}>
        {label}
        {optional && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-sm text-muted">{hint}</p>}
      {error && (
        <p className="error" id={`f-${name}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

const aria = (name: string, error?: string) => ({ id: `f-${name}`, name, "aria-invalid": error ? true : undefined, "aria-describedby": error ? `f-${name}-error` : undefined });

export function Input({ label, name, error, hint, optional, ...rest }: Base & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Wrap label={label} name={name} error={error} hint={hint} optional={optional}>
      <input className="field" required={!optional} {...aria(name, error)} {...rest} />
    </Wrap>
  );
}

export function Textarea({ label, name, error, hint, optional, ...rest }: Base & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Wrap label={label} name={name} error={error} hint={hint} optional={optional}>
      <textarea className="field min-h-24" required={!optional} {...aria(name, error)} {...rest} />
    </Wrap>
  );
}

export function Select({ label, name, error, hint, optional, children, ...rest }: Base & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <Wrap label={label} name={name} error={error} hint={hint} optional={optional}>
      <select className="field" required={!optional} {...aria(name, error)} {...rest}>
        {children}
      </select>
    </Wrap>
  );
}
