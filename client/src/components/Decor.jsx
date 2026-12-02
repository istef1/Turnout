import Star from './Star';

// Decorul din template: pătrate cu contur și stele. Doar vizual, ascuns pentru cititoarele de ecran.
export default function Decor({ className = '' }) {
  const squares = [
    [0, 1], [1, 1], [2, 1], [3, 1],
    [1, 2], [3, 2], [4, 2],
    [2, 0], [4, 0],
  ];
  return (
    <div aria-hidden="true" className={`pointer-events-none relative h-[220px] w-[330px] ${className}`}>
      {squares.map(([x, y]) => (
        <span key={`${x}-${y}`} className="absolute size-16 border-2 border-ink bg-white" style={{ left: x * 64, top: y * 64 + 16 }} />
      ))}
      <span className="absolute size-8 border-2 border-ink bg-sky" style={{ left: 2 * 64, top: 16 + 32 }} />
      <span className="absolute size-8 border-2 border-ink bg-peach" style={{ left: 4 * 64 + 32, top: 2 * 64 + 16 }} />
      <Star size={54} fill="#2563eb" className="absolute left-[-26px] top-[150px] rotate-[-12deg]" />
      <Star size={40} fill="#ffe4d6" className="absolute left-[150px] top-[120px] rotate-[10deg]" />
      <Star size={30} fill="#d1fae5" className="absolute left-[298px] top-[2px]" />
    </div>
  );
}
