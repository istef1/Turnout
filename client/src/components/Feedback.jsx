import { useEffect } from 'react';

// Mesaje comune: încărcare, eroare și notificarea temporară din colțul ecranului.
export function Loading() {
  return (
    <p className="p-12 text-center text-sm font-semibold" role="status">
      Se încarcă...
    </p>
  );
}

export function ErrorBox({ error, className = '' }) {
  if (!error) return null;
  return (
    <div className={`rounded-2xl border-2 border-ink bg-rose p-4 text-sm font-semibold text-white shadow-brut ${className}`} role="alert">
      {error.message || String(error)}
    </div>
  );
}

export function Toast({ text, onDone }) {
  useEffect(() => {
    if (!text) return undefined;
    const t = window.setTimeout(onDone, 2600);
    return () => window.clearTimeout(t);
  }, [text, onDone]);
  if (!text) return null;
  return (
    <div className="fixed right-5 top-24 z-50 rounded-2xl border-2 border-ink bg-peach px-5 py-3 text-sm font-semibold shadow-brut" role="status">
      {text}
    </div>
  );
}
