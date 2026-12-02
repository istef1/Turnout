import { useId } from 'react';

// Câmp de formular cu etichetă și mesaj de eroare afișat sub câmp.
export default function Field({ label, error, hint, as = 'input', children, className = '', ...props }) {
  const id = useId();
  const Tag = as;
  const height = as === 'textarea' ? 'min-h-28 py-3' : 'h-12';
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold">
        {label}
      </label>
      <Tag
        id={id}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${id}-err` : undefined}
        className={`w-full rounded-xl border-2 border-ink px-3 text-sm outline-none transition focus:shadow-brut ${height} ${error ? 'bg-rose-50' : 'bg-white'}`}
        {...props}
      >
        {children}
      </Tag>
      {hint && !error && <p className="mt-1.5 text-xs text-zinc-600">{hint}</p>}
      {error && (
        <p id={`${id}-err`} className="mt-2 inline-block rounded-full border-2 border-ink bg-rose px-3 py-0.5 text-xs font-semibold text-white" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
