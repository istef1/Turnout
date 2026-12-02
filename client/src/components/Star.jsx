// Stea cu cinci colțuri, umplută și cu contur închis (stil autocolant).
export default function Star({ size = 32, fill = '#2563eb', className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className={className}>
      <path
        d="M24 4l5.9 12.6 13.8 1.7-10.2 9.5 2.7 13.6L24 34.6l-12.2 6.8 2.7-13.6L4.3 18.3l13.8-1.7z"
        fill={fill}
        stroke="#0f172a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  );
}
