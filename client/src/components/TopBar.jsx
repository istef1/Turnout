import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import Icon from './Icon';
import Logo from './Logo';
import { ROLE_LABEL, homeFor, isCoordinator, useAuth } from '../hooks/useAuth';

// Meniul de sus. „Panou coordonator” apare doar pentru coordonator și administrator.
export default function TopBar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const links = [['/evenimente', 'Evenimente']];
  if (isCoordinator(user)) links.push(['/panou', 'Panou coordonator']);

  const item = ([to, label]) => (
    <NavLink
      key={to}
      to={to}
      onClick={close}
      className={({ isActive }) =>
        `rounded-full border-2 px-4 py-2 text-sm font-semibold transition ${isActive ? 'border-ink bg-peach' : 'border-transparent hover:border-ink'}`
      }
    >
      {label}
    </NavLink>
  );

  return (
    <header className="sticky top-0 z-30 border-b-2 border-ink bg-white">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 md:px-8">
        <Link to={homeFor(user)} aria-label="Turnout, pagina principală">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-2 md:flex" aria-label="Meniu principal">
          {links.map(item)}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <span className="rounded-full border-2 border-ink bg-mint px-4 py-2 text-sm font-semibold">
            {user.name} <span className="font-normal">· {ROLE_LABEL[user.role] || user.role}</span>
          </span>
          <button onClick={logout} className="rounded-full border-2 border-ink bg-ink px-5 py-2 text-sm font-semibold text-white hover:bg-brand">
            Ieșire
          </button>
        </div>
        <button
          className="grid size-12 place-items-center rounded-full border-2 border-ink md:hidden"
          onClick={() => setOpen(!open)}
          aria-label={open ? 'Închide meniul' : 'Deschide meniul'}
          aria-expanded={open}
        >
          <Icon name={open ? 'close' : 'menu'} />
        </button>
      </div>
      {open && (
        <div className="border-t-2 border-ink bg-paper px-5 pb-5 md:hidden">
          <nav className="flex flex-col items-start gap-2 pt-4" aria-label="Meniu principal">
            {links.map(item)}
          </nav>
          <div className="mt-4 flex items-center justify-between gap-3 border-t-2 border-ink pt-4">
            <span className="text-sm font-semibold">{user.name}</span>
            <button onClick={logout} className="min-h-12 rounded-full border-2 border-ink bg-ink px-5 text-sm font-semibold text-white">
              Ieșire
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
