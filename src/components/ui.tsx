import type { CSSProperties, ReactNode } from 'react';

// ---------------------------------------------------------------------------
// Panel
// ---------------------------------------------------------------------------

export function Panel({
  title,
  icon,
  action,
  children,
  className = ''
}: {
  title?: string;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-zinc-200/80 bg-white/95 shadow-sm backdrop-blur-sm dark:border-zinc-800/80 dark:bg-zinc-900/55 ${className}`}
    >
      {title && (
        <header className="flex items-center justify-between gap-2 px-4 pt-3.5">
          <h2 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400">
            {icon}
            {title}
          </h2>
          {action}
        </header>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Inputs
// ---------------------------------------------------------------------------

const inputClasses =
  'w-full rounded-xl border border-zinc-200 bg-zinc-50/70 px-3 py-2 text-[13px] font-medium text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-100 dark:placeholder:text-zinc-600 dark:focus:border-indigo-500 dark:focus:bg-zinc-950';

export function TextInput({
  label,
  value,
  onChange,
  placeholder,
  hint
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between gap-2 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
        <span>{label}</span>
        {hint && <span className="font-normal text-zinc-400 dark:text-zinc-600">{hint}</span>}
      </span>
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={inputClasses}
      />
    </label>
  );
}

export function NumberInput({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  hint
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between gap-2 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
        <span>{label}</span>
        {hint && <span className="font-normal text-zinc-400 dark:text-zinc-600">{hint}</span>}
      </span>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(event) => onChange(Number(event.target.value))}
        className={inputClasses}
      />
    </label>
  );
}

export function RangeField({
  label,
  value,
  min,
  max,
  step,
  onChange,
  display
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  display?: string;
}) {
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <label className="block">
      <span className="mb-1 flex items-center justify-between gap-2 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
        <span>{label}</span>
        <span className="font-mono text-[11px] font-semibold text-zinc-700 dark:text-zinc-200">
          {display ?? value}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full cursor-pointer"
        style={{ '--fill': `${Math.max(0, Math.min(100, fill))}%` } as CSSProperties}
      />
    </label>
  );
}

export function ToggleRow({
  label,
  description,
  checked,
  onChange
}: {
  label: ReactNode;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 text-left"
    >
      <span className="min-w-0">
        <span className="flex items-center gap-2 text-[12px] font-semibold text-zinc-700 dark:text-zinc-200">
          {label}
        </span>
        {description && (
          <span className="mt-0.5 block text-[10.5px] leading-tight text-zinc-400 dark:text-zinc-500">
            {description}
          </span>
        )}
      </span>
      <span
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors duration-200 ${
          checked ? 'bg-indigo-500' : 'bg-zinc-300 dark:bg-zinc-700'
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all duration-200 ${
            checked ? 'left-[18px]' : 'left-0.5'
          }`}
        />
      </span>
    </button>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  columns = 2
}: {
  options: Array<{ value: T; label: string; title?: string }>;
  value: T;
  onChange: (value: T) => void;
  columns?: number;
}) {
  return (
    <div
      className="grid gap-1.5"
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            title={option.title}
            onClick={() => onChange(option.value)}
            className={`rounded-lg border px-2 py-1.5 text-[11px] font-bold transition-all ${
              active
                ? 'border-indigo-500 bg-indigo-500 text-white shadow-sm shadow-indigo-500/25'
                : 'border-zinc-200 bg-zinc-50/60 text-zinc-500 hover:border-indigo-400/60 hover:text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950/40 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function ColorField({
  label,
  value,
  onChange
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-2 dark:border-zinc-800 dark:bg-zinc-950/40">
      <span className="mb-1 block text-[10px] font-semibold text-zinc-500 dark:text-zinc-400">
        {label}
      </span>
      <span className="flex items-center gap-1.5">
        <input
          type="color"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-6 w-8 shrink-0 cursor-pointer rounded-md border-0 bg-transparent p-0"
          aria-label={label}
        />
        <span className="truncate font-mono text-[10px] uppercase text-zinc-500 dark:text-zinc-500">
          {value.replace('#', '')}
        </span>
      </span>
    </label>
  );
}

export function GhostButton({
  children,
  onClick,
  title
}: {
  children: ReactNode;
  onClick: () => void;
  title?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white/60 px-2 py-1 text-[10px] font-semibold text-zinc-500 transition-colors hover:border-indigo-400/60 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950/40 dark:text-zinc-400 dark:hover:text-zinc-100"
    >
      {children}
    </button>
  );
}
