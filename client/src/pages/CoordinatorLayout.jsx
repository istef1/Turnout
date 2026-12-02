import { NavLink, Outlet } from 'react-router-dom';
import Icon from '../components/Icon';

// Meniul „Spațiu coordonator” din ecranul 08. Secțiunile marcate „în lucru” vin în Etapa 4.
const MENU = [
  ['/panou', 'Prezentare', true],
  ['/panou/evenimente', 'Eveniment nou', false],
  [null, 'Campanii'],
  [null, 'Voluntari'],
  [null, 'Resurse'],
  [null, 'Rapoarte'],
];

export default function CoordinatorLayout() {
  return (
    <div className="mx-auto flex max-w-[1440px]">
      <aside className="hidden min-h-[calc(100vh-73px)] w-60 shrink-0 border-r-2 border-ink bg-sky p-5 lg:block">
        <p className="mb-5 px-3 font-mono text-[10px] font-bold uppercase tracking-[0.18em]">Spațiu coordonator</p>
        <nav className="space-y-2" aria-label="Spațiu coordonator">
          {MENU.map(([to, label, end], i) =>
            to ? (
              <NavLink
                key={label}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex w-full items-center justify-between rounded-full border-2 px-4 py-2.5 text-left text-sm font-bold ${isActive ? 'border-ink bg-ink text-white shadow-brut' : 'border-ink bg-white hover:bg-peach'}`
                }
              >
                <span>{label}</span>
                <span className="font-mono text-[10px]">0{i + 1}</span>
              </NavLink>
            ) : (
              <span key={label} className="flex w-full items-center justify-between rounded-full border-2 border-dashed border-ink/40 px-4 py-2.5 text-sm text-ink/50" aria-disabled="true">
                <span>{label}</span>
                <span className="font-mono text-[10px]">în lucru</span>
              </span>
            ),
          )}
        </nav>
      </aside>
      <main className="min-w-0 flex-1 px-5 py-8 md:px-8 md:py-10">
        <Outlet />
      </main>
    </div>
  );
}
