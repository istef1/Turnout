import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { homeFor, useAuth } from '../hooks/useAuth';
import Button from '../components/Button';
import Checkbox from '../components/Checkbox';
import Field from '../components/Field';
import Icon from '../components/Icon';
import Logo from '../components/Logo';
import Badge from '../components/Badge';
import Decor from '../components/Decor';

const EMPTY = { name: '', email: '', password: '' };

// Ecranele 01 Autentificare și 02 Înregistrare, ca taburi pe aceeași pagină.
export default function AuthPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState(EMPTY);
  const [role, setRole] = useState('volunteer');
  const [acord, setAcord] = useState(false);
  const [erori, setErori] = useState({});
  const [mesaj, setMesaj] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={homeFor(user)} replace />;

  const set = (k) => (e) => {
    setForm({ ...form, [k]: e.target.value });
    setErori((prev) => ({ ...prev, [k]: undefined }));
  };

  const switchMode = (m) => {
    setMode(m);
    setErori({});
    setMesaj('');
  };

  // Validare pe client, pentru răspuns rapid. Serverul validează oricum din nou.
  const validate = () => {
    const e = {};
    if (mode === 'register' && form.name.trim().length < 2) e.name = 'Introdu numele complet.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Adresa de e-mail nu este validă.';
    if (mode === 'register' && form.password.length < 8) e.password = 'Parola trebuie să aibă cel puțin 8 caractere.';
    if (mode === 'login' && !form.password) e.password = 'Introdu parola.';
    return e;
  };

  const goNext = (u) => {
    const next = params.get('next');
    navigate(next && next.startsWith('/') ? next : homeFor(u), { replace: true });
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setMesaj('');
    const e = validate();
    setErori(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      // POST /api/auth/register primește { name, email, password, role }, apoi intrăm direct în cont.
      if (mode === 'register') await api.post('/auth/register', { ...form, role });
      goNext(await login(form.email, form.password));
    } catch (err) {
      setErori(err.erori || {});
      setMesaj(err.message);
    } finally {
      setBusy(false);
    }
  };

  const tab = (m, label) => (
    <button
      type="button"
      role="tab"
      aria-selected={mode === m}
      onClick={() => switchMode(m)}
      className={`rounded-full py-2.5 text-sm font-semibold transition ${mode === m ? 'bg-ink text-white' : 'hover:bg-peach'}`}
    >
      {label}
    </button>
  );

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden overflow-hidden border-r-2 border-ink bg-paper p-12 lg:flex lg:flex-col lg:justify-between">
        <Logo />
        <div className="relative z-10 max-w-xl">
          <Badge>Platformă pentru ONG-uri și voluntari</Badge>
          <h1 className="display mt-8 text-8xl">
            Turn<span className="text-brand">out</span>
          </h1>
          <div className="mt-10 flex flex-wrap gap-3">
            {[
              ['Evenimente', 'bg-sky'],
              ['Sarcini', 'bg-peach'],
              ['Înscrieri', 'bg-mint'],
            ].map(([x, bg]) => (
              <span key={x} className={`rounded-full border-2 border-ink px-5 py-2 text-sm font-semibold shadow-brut ${bg}`}>
                {x}
              </span>
            ))}
          </div>
        </div>
        <div />
        <Decor className="absolute -right-10 top-24 opacity-90" />
      </section>
      <main className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-md">
          <div className="mb-10 lg:hidden">
            <Logo />
          </div>
          <h2 className="display text-4xl">{mode === 'login' ? 'Autentificare' : 'Înregistrare'}</h2>
          <div className="mt-7 grid grid-cols-2 gap-1 rounded-full border-2 border-ink bg-white p-1" role="tablist">
            {tab('login', 'Autentificare')}
            {tab('register', 'Înregistrare')}
          </div>
          <form onSubmit={submit} className="mt-7 space-y-5" noValidate>
            {mesaj && !Object.keys(erori).length && (
              <p className="rounded-2xl border-2 border-ink bg-rose p-4 text-sm font-semibold text-white shadow-brut" role="alert">{mesaj}</p>
            )}
            {mode === 'register' && (
              <Field label="Nume complet" placeholder="Introdu numele tău" value={form.name} onChange={set('name')} error={erori.name} autoComplete="name" />
            )}
            <Field type="email" label="Adresă de e-mail" placeholder="nume@exemplu.ro" value={form.email} onChange={set('email')} error={erori.email} autoComplete="email" />
            <Field
              type="password"
              label="Parolă"
              placeholder="Minimum 8 caractere"
              value={form.password}
              onChange={set('password')}
              error={erori.password}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
            {mode === 'register' && (
              <>
                <fieldset>
                  <legend className="mb-2 text-sm font-semibold">Tip de cont</legend>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      ['volunteer', 'Voluntar'],
                      ['coordinator', 'Coordonator'],
                    ].map(([value, label]) => (
                      <button
                        type="button"
                        key={value}
                        aria-pressed={role === value}
                        onClick={() => setRole(value)}
                        className={`rounded-full border-2 border-ink p-3 text-sm font-semibold transition ${role === value ? 'bg-peach shadow-brut' : 'bg-white hover:bg-paper'}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <div className="rounded-2xl border-2 border-ink bg-sky p-4">
                  <Checkbox
                    checked={acord}
                    onChange={() => setAcord(!acord)}
                    label={
                      <>
                        Sunt de acord cu prelucrarea datelor personale conform{' '}
                        <Link to="/politica-confidentialitate" className="underline">politicii de confidențialitate</Link>.
                      </>
                    }
                  />
                </div>
              </>
            )}
            <Button type="submit" className="w-full" disabled={busy || (mode === 'register' && !acord)}>
              {mode === 'login' ? 'Intră în cont' : 'Creează contul'} <Icon name="arrow" size={18} />
            </Button>
          </form>
          <p className="mt-6 text-center text-xs leading-5 text-zinc-600">
            Prin continuare, confirmi că ai citit termenii și{' '}
            <Link to="/politica-confidentialitate" className="underline">politica de confidențialitate</Link>.
          </p>
        </div>
      </main>
    </div>
  );
}
