import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { useEvents } from '../hooks/useEvents';
import { isCoordinator, useAuth } from '../hooks/useAuth';
import Button from '../components/Button';
import Icon from '../components/Icon';
import Badge from '../components/Badge';
import { ErrorBox, Loading } from '../components/Feedback';
import { formatDateTime, locuriLibere } from '../utils/format';

// Ecranele 04 / 05: detaliul evenimentului. Voluntarul alege o sarcină și apasă „Mă înscriu”,
// iar cererea POST /api/events/:id/registrations cu { task_id } salvează înscrierea în PostgreSQL.
export default function EventDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { events, error, reload } = useEvents();
  const [joined, setJoined] = useState(null);
  const [busy, setBusy] = useState(null);
  const [actionError, setActionError] = useState(null);

  if (error) return <ErrorBox error={error} className="m-8" />;
  if (!events) return <Loading />;

  const event = events.find((e) => String(e.id) === id);
  if (!event) {
    return (
      <main className="mx-auto max-w-5xl px-5 py-10 md:px-8">
        <ErrorBox error={new Error('Evenimentul nu există.')} />
        <Link to="/evenimente" className="mt-6 inline-block text-sm underline">Înapoi la evenimente</Link>
      </main>
    );
  }

  const join = async (task) => {
    setBusy(task.id);
    setActionError(null);
    try {
      await api.post(`/events/${event.id}/registrations`, { task_id: task.id });
      setJoined(task.id);
    } catch (err) {
      // Dacă ești deja înscris la sarcină, o marcăm ca atare, fără mesaj de eroare.
      if (/deja înscris/i.test(err.message)) setJoined(task.id);
      else setActionError(err);
    } finally {
      await reload();
      setBusy(null);
    }
  };

  const { data, ora } = formatDateTime(event.event_date);
  const canJoin = user.role === 'volunteer';
  const joinedTask = event.tasks.find((t) => t.id === joined);

  return (
    <main>
      <div className="border-b-2 border-ink bg-peach">
        <div className="mx-auto max-w-5xl px-5 py-7 md:px-8">
          <Link to="/evenimente" className="flex w-fit items-center gap-2 rounded-full border-2 border-ink bg-white px-4 py-2 text-sm font-bold shadow-brut transition hover:-translate-y-0.5">
            <Icon name="back" size={17} /> Înapoi la evenimente
          </Link>
        </div>
      </div>
      <div className="mx-auto grid max-w-5xl gap-8 px-5 py-10 md:grid-cols-[1fr_300px] md:px-8 md:py-14">
        <section>
          <div className="mb-6 flex items-center gap-3">
            <Badge>Eveniment</Badge>
            {joinedTask && <span className="rounded-full border-2 border-ink bg-mint px-3 py-1 font-mono text-[11px] font-bold uppercase">Ești înscris</span>}
          </div>
          <h1 className="display max-w-2xl text-4xl leading-none md:text-6xl">{event.title}</h1>
          <div className="card my-9 bg-sky p-6">
            <div className="grid gap-6 sm:grid-cols-3">
              <div>
                <span className="mb-2 block"><Icon name="calendar" /></span>
                <p className="font-mono text-[11px] font-bold uppercase">Data și ora</p>
                <p className="mt-1 text-sm font-semibold">
                  {data}
                  <br />
                  {ora}
                </p>
              </div>
              <div>
                <span className="mb-2 block"><Icon name="pin" /></span>
                <p className="font-mono text-[11px] font-bold uppercase">Locație</p>
                <p className="mt-1 text-sm font-semibold">{event.location || '–'}</p>
              </div>
              <div>
                <span className="mb-2 block"><Icon name="users" /></span>
                <p className="font-mono text-[11px] font-bold uppercase">Disponibilitate</p>
                <p className="mt-1 text-sm font-semibold">{locuriLibere(event.libere)}</p>
              </div>
            </div>
          </div>
          <h2 className="display text-2xl">Despre eveniment</h2>
          <p className="mt-4 whitespace-pre-line leading-7">{event.description || 'Fără descriere.'}</p>

          <h2 className="display mt-10 text-2xl">Sarcini</h2>
          <p className="mt-2 text-sm">
            {canJoin ? 'Alege sarcina la care vrei să ajuți.' : 'Doar voluntarii se pot înscrie. Aici vezi câți s-au înscris la fiecare sarcină.'}
          </p>
          <ErrorBox error={actionError} className="mt-4" />
          <ul className="mt-5 space-y-4">
            {event.tasks.length === 0 && <li className="rounded-2xl border-2 border-dashed border-ink p-5 text-sm font-semibold">Evenimentul nu are sarcini.</li>}
            {event.tasks.map((t) => {
              const libere = t.max_volunteers - t.registered_count;
              const pct = (t.registered_count / t.max_volunteers) * 100;
              return (
                <li key={t.id} className={`card p-5 ${joined === t.id ? 'bg-mint' : 'bg-white'}`}>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-extrabold">{t.title}</h3>
                      {t.description && <p className="mt-1 text-sm">{t.description}</p>}
                      <p className="mt-2 font-mono text-xs font-bold uppercase">
                        {t.registered_count} din {t.max_volunteers} înscriși · {t.default_hours} ore
                      </p>
                    </div>
                    {canJoin && (
                      <Button
                        className="w-full sm:w-auto"
                        variant={joined === t.id ? 'light' : 'dark'}
                        onClick={() => join(t)}
                        disabled={busy !== null || joined === t.id || libere <= 0}
                      >
                        {joined === t.id ? 'Înscris' : libere <= 0 ? 'Complet' : 'Mă înscriu'}
                      </Button>
                    )}
                  </div>
                  <div
                    className="bar mt-4"
                    role="progressbar"
                    aria-label={`Locuri ocupate la ${t.title}`}
                    aria-valuemin={0}
                    aria-valuemax={t.max_volunteers}
                    aria-valuenow={t.registered_count}
                  >
                    <span style={{ width: `${pct}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
        <aside className="card h-fit bg-peach p-6 shadow-brut-lg md:sticky md:top-24">
          <p className="font-mono text-xs font-bold uppercase tracking-wider">Participare</p>
          <p className="display mt-3 text-5xl">
            {event.libere}{' '}
            <span className="block font-sans text-sm font-semibold normal-case tracking-normal">
              {event.libere === 1 ? 'loc liber' : 'locuri libere'} din {event.locuri}
            </span>
          </p>
          <div className="bar my-5">
            <span style={{ width: `${event.locuri ? (event.ocupate / event.locuri) * 100 : 0}%` }} />
          </div>
          <p className="text-sm leading-5" aria-live="polite">
            {joinedTask
              ? `Locul tău la „${joinedTask.title}” este rezervat.`
              : canJoin
                ? 'Alege o sarcină din listă ca să te înscrii.'
                : isCoordinator(user)
                  ? 'Ești coordonator, deci nu te poți înscrie.'
                  : 'Doar voluntarii se pot înscrie.'}
          </p>
        </aside>
      </div>
    </main>
  );
}
