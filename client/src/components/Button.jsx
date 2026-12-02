// Butoanele în stil neobrutalist: pastile cu contur gros.
// dark = acțiunea principală (portocaliu cu umbră tare), ink = negru, light = alb, danger = alb cu roz la hover.
const STYLES = {
  dark: 'bg-brand text-white shadow-brut hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brut-lg active:translate-x-0.5 active:translate-y-0.5 active:shadow-none',
  ink: 'bg-ink text-white hover:bg-brand',
  light: 'bg-white text-ink hover:bg-peach',
  danger: 'bg-white text-ink hover:bg-rose hover:text-white',
};

export default function Button({ children, variant = 'dark', className = '', type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-ink px-6 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:hover:translate-x-0 disabled:hover:translate-y-0 ${STYLES[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
