import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEvents } from '../hooks/useEvents';
import Button from '../components/Button';
import Icon from '../components/Icon';
import PageHeader from '../components/PageHeader';
import { ErrorBox, Loading } from '../components/Feedback';
import { formatDateTime, locuriLibere } from '../utils/format';

const DAY = 24 * 60 * 60 * 1000;

// Ecranul 03 Evenimente: datele vin din GET /api/events, iar căutarea și filtrele se aplică în browser.
export default function EventsPage() {
  const navigate = useNavigate();
  const { events, error } = useEvents();
  const [q, setQ] = useState('');
  const [perioada, setPerioada] = useState('oricand');
  const [locatie, setLocatie] = useState('');

  const locatii = useMemo(() => [...new Set((events || []).map((e) => e.location).filter(Boolean))].sort(), [events]);

  const filtered = useMemo(() => {
    if (!events) return [];
    const now = Date.now();
    const limit = perioada === 'saptamana' ? now + 7 * DAY : perioada === 'luna' ? now + 30 * DAY : Infinity;
    return events.filter((e) => {
      const t = new Date(e.event_date).getTime();
      return (
        e.title.toLowerCase().includes(q.trim().toLowerCase()) &&
        (!locatie || e.location === locatie) &&
        t <= limit
      );
    });
  }, [events, q, perioada, locatie]);

  const select = 'h-12 rounded-full border-2 border-ink bg-white px-4 text-sm font-semibold outline-none focus:shadow-brut';
  const tones = ['bg-sky', 'bg-peach', 'bg-mint'];

  return (
    <>
      <PageHeader eyebrow="Voluntariat" title="Evenimente" />
      <main className="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-10">
        <div className="card grid gap-3 bg-sky p-4 md:grid-cols-[1fr_220px_220px]">
          <label className="relative">
            <span className="sr-only">Caută eveniment</span>
            <span className="absolute left-4 top-3.5">
              <Icon name="search" size={18} />
            </span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="h-12 w-full rounded-full border-2 border-ink bg-white pl-11 pr-4 text-sm outline-none focus:shadow-brut"
              placeholder="Caută după titlu..."
            />
          </label>
          <select className={select} aria-label="Filtru dată" value={perioada} onChange={(e) => setPerioada(e.target.value)}>
            <option value="oricand">Orice dată</option>
            <option value="saptamana">Următoarele 7 zile</option>
            <option value="luna">Următoarele 30 de zile</option>
          </select>
          <select className={select} aria-label="Filtru locație" value={locatie} onChange={(e) => setLocatie(e.target.value)}>
            <option value="">Toate locațiile</option>
            {locatii.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </div>
        <ErrorBox error={error} className="mt-6" />
        {!events && !error && <Loading />}
        {events && (
          <>
            <div className="mb-5 mt-8 flex items-center justify-between">
              <p className="font-mono text-sm font-bold uppercase" aria-live="polite">
                {filtered.length} {filtered.length === 1 ? 'eveniment găsit' : 'evenimente găsite'}
              </p>
              <p className="hidden font-mono text-xs uppercase sm:block">Sortare: cele mai apropiate</p>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              {filtered.map((event, index) => {
                const { data, ora } = formatDateTime(event.event_date);
                return (
                  <article key={event.id} className={`card flex flex-col p-5 transition hover:-translate-y-1 hover:shadow-brut-lg md:p-6 ${tones[index % 3]}`}>
                    <div className="mb-8 flex items-start justify-between gap-4">
                      <span className="rounded-full border-2 border-ink bg-white px-3 py-1 font-mono text-[11px] font-bold uppercase">
                        {event.tasks.length} {event.tasks.length === 1 ? 'sarcină' : 'sarcini'}
                      </span>
                      <span className="display text-3xl text-ink/25">{String(index + 1).padStart(2, '0')}</span>
                    </div>
                    <h2 className="display text-2xl leading-tight md:text-3xl">{event.title}</h2>
                    <div className="mt-5 grid gap-3 text-sm font-medium sm:grid-cols-2">
                      <span className="flex items-center gap-2">
                        <Icon name="calendar" size={17} />
                        {data}, {ora}
                      </span>
                      <span className="flex items-center gap-2">
                        <Icon name="pin" size={17} />
                        {event.location || '–'}
                      </span>
                      <span className="flex items-center gap-2">
                        <Icon name="users" size={17} />
                        {event.libere > 0 ? locuriLibere(event.libere) : 'Complet'}
                      </span>
                    </div>
                    <Button variant="ink" className="mt-7 w-full sm:w-auto sm:self-end" onClick={() => navigate(`/evenimente/${event.id}`)}>
                      Detalii <Icon name="arrow" size={17} />
                    </Button>
                  </article>
                );
              })}
              {filtered.length === 0 && (
                <div className="col-span-full rounded-3xl border-2 border-dashed border-ink bg-white p-12 text-center font-semibold">
                  Nu am găsit evenimente pentru filtrele selectate.
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </>
  );
}
