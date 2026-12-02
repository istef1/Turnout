import Sparkle from './Sparkle';

// Eticheta de deasupra titlurilor: pătrat negru cu steluță și text monospace.
export default function Badge({ children, className = '' }) {
  return (
    <span className={`inline-flex items-stretch border-2 border-ink bg-white ${className}`}>
      <span className="grid w-8 place-items-center bg-ink text-white">
        <Sparkle size={14} />
      </span>
      <span className="px-3 py-1.5 font-mono text-xs uppercase tracking-wider">{children}</span>
    </span>
  );
}
