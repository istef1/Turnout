// Sigla Turnout: trei cercuri suprapuse, adică voluntari care se adună.
export function LogoMark({ height = 28 }) {
  return (
    <svg width={(height * 62) / 44} height={height} viewBox="0 0 62 44" aria-hidden="true">
      <circle cx="17" cy="22" r="14" fill="#dbeafe" stroke="#0f172a" strokeWidth="3" />
      <circle cx="45" cy="22" r="14" fill="#d1fae5" stroke="#0f172a" strokeWidth="3" />
      <circle cx="31" cy="22" r="14" fill="#2563eb" stroke="#0f172a" strokeWidth="3" />
    </svg>
  );
}

export default function Logo({ size = 'text-2xl' }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className={`display ${size}`}>Turnout</span>
    </span>
  );
}
