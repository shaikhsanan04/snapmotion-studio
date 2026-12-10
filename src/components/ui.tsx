import type { CSSProperties, ReactNode } from 'react';

// ---------------------------------------------------------------------------
// Panel — flat hairline section with a mono spec-sheet header
// ---------------------------------------------------------------------------

export function Panel({
  title,
  action,
  children,
  className = '',
  bodyClassName = 'p-3.5'
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={`rounded-card border border-hairline bg-elevated ${className}`}>
      {title && (
        <header className="flex h-9 items-center justify-between gap-2 border-b border-hairline px-3.5">
          <h2 className="font-mono text-[9.5px] font-medium uppercase tracking-[0.16em] text-mute">
            {title}
          </h2>
          {action}
        </header>
      )}
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}

export function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`font-mono text-[9.5px] font-medium uppercase tracking-[0.14em] text-mute ${className}`}
    >
      {children}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Inputs
// ---------------------------------------------------------------------------

const fieldClasses =
  'w-full rounded-field border border-hairline bg-canvas px-2.5 text-[12px] font-normal text-ink outline-none transition-colors placeholder:text-faint hover:border-faint focus:border-accent focus:ring-2 focus:ring-accent/15';

function Label({ children, hint }: { children: ReactNode; hint?: ReactNode }) {
  return (
    <span className="mb-1.5 flex items-center justify-between gap-2 text-[10.5px] font-medium text-body">
      <span>{children}</span>
      {hint && <span className="font-mono text-[9.5px] font-normal text-faint">{hint}</span>}
    </span>
  );
}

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
      <Label hint={hint}>{label}</Label>
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={`${fieldClasses} h-8`}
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
      <Label hint={hint}>{label}</Label>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(event) => onChange(Number(event.target.value))}
        className={`${fieldClasses} h-8`}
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
      <span className="mb-0.5 flex items-center justify-between gap-2 text-[10.5px] font-medium text-body">
        <span>{label}</span>
        <span className="font-mono text-[10px] font-medium text-ink">{display ?? value}</span>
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
      className="group flex w-full items-center justify-between gap-3 py-1.5 text-left"
    >
      <span className="min-w-0">
        <span className="flex items-center gap-1.5 text-[11.5px] font-medium text-ink">{label}</span>
        {description && (
          <span className="mt-0.5 block text-[10px] leading-tight text-mute">{description}</span>
        )}
      </span>
      <span
        className={`relative h-[17px] w-[30px] shrink-0 rounded-full border transition-colors duration-150 ${
          checked ? 'border-ink bg-ink' : 'border-hairline bg-hairline-soft'
        }`}
      >
        <span
          className={`absolute top-[2px] h-[11px] w-[11px] rounded-full transition-all duration-150 ${
            checked ? 'left-[15px] bg-canvas' : 'left-[2px] bg-elevated shadow-whisper'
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
      className="grid gap-0.5 rounded-field border border-hairline bg-hairline-soft p-0.5"
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            title={option.title}
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`h-[26px] truncate rounded-[4px] px-1 text-[10.5px] font-medium transition-all ${
              active
                ? 'border border-hairline bg-raised text-ink shadow-whisper'
                : 'border border-transparent text-mute hover:text-ink'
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
    <label className="rounded-field border border-hairline bg-canvas p-1.5 transition-colors hover:border-faint focus-within:border-accent">
      <span className="mb-1 block font-mono text-[8.5px] font-medium uppercase tracking-[0.1em] text-mute">
        {label}
      </span>
      <span className="flex items-center gap-1.5">
        <input
          type="color"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-[18px] w-[24px] shrink-0 cursor-pointer rounded-[3px] border border-hairline bg-transparent p-0"
          aria-label={label}
        />
        <span className="truncate font-mono text-[9.5px] uppercase text-body">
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
      className="inline-flex h-6 items-center gap-1 rounded-field border border-transparent px-1.5 text-[10px] font-medium text-mute transition-colors hover:border-hairline hover:bg-hairline-soft hover:text-ink"
    >
      {children}
    </button>
  );
}
