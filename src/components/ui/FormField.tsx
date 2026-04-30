import { ReactNode } from 'react';
import clsx from 'clsx';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  prefix?: string;
}

export function InputField({ label, error, hint, prefix, className, ...props }: InputProps) {
  return (
    <div>
      <label className="label-base">
        {label}
        {props.required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      <div className="relative">
        {prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium select-none">
            {prefix}
          </span>
        )}
        <input
          {...props}
          className={clsx(
            'input-base',
            prefix && 'pl-7',
            error && 'border-red-400 focus:border-red-500 focus:ring-red-500/20',
            className,
          )}
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      {hint && !error && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}

export function SelectField({ label, error, hint, children, className, ...props }: SelectProps) {
  return (
    <div>
      <label className="label-base">
        {label}
        {props.required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      <select
        {...props}
        className={clsx(
          'input-base appearance-none bg-[url(\'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%2394a3b8" stroke-width="2"%3E%3Cpath d="m6 9 6 6 6-6"/%3E%3C/svg%3E\')] bg-no-repeat bg-[right_0.75rem_center] bg-[length:16px]',
          error && 'border-red-400 focus:border-red-500 focus:ring-red-500/20',
          className,
        )}
      >
        {children}
      </select>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      {hint && !error && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

interface NumberInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> {
  label: string;
  error?: string;
  hint?: string;
  value: number;
  onChange: (value: number) => void;
}

export function NumberField({ label, error, hint, value, onChange, className, ...props }: NumberInputProps) {
  return (
    <div>
      <label className="label-base">
        {label}
        {props.required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">₹</span>
        <input
          type="number"
          min={0}
          value={value || ''}
          onChange={e => onChange(parseFloat(e.target.value) || 0)}
          {...props}
          className={clsx(
            'input-base pl-7',
            error && 'border-red-400 focus:border-red-500 focus:ring-red-500/20',
            className,
          )}
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      {hint && !error && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}
