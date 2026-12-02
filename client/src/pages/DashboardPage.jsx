import { Link, useNavigate } from 'react-router-dom';
import { useEvents } from '../hooks/useEvents';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/Button';
import Icon from '../components/Icon';
import Badge from '../components/Badge';
import { ErrorBox, Loading } from '../components/Feedback';
import { formatDateTime, longToday } from '../utils/format';

// Ecranul 08, „Prezentare”. Indicatorii se calculează din GET /api/events.
export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { events, error } = useEvents();

  if (error) return <ErrorBox error={error} />;
  if (!events) return <Loading />;

  const now = Date.now();
  const viitoare = events.filter((e) => new Date(e.event_date).getTime() >= now);
  const inscrieri = events.reduce((s, e) => s + e.ocupate, 0);
  const libere = events.reduce((s, e) => s + e.libere, 0);
  const cards = [
    ['Evenimente', events.length, `${viitoare.length} urmează`, 'calendar'],
    ['Înscrieri', inscrieri, 'la toate sarcinile', 'users'],
    ['Locuri libere', libere, 'în evenimentele existente', 'check'],
  ];

  return (
    <>
      <div className="flex flex-col justify-between gap-5 border-b-2 border-ink pb-7 sm:flex-row sm:items-end">
        <div>
          <Badge>{longToday()}</Badge>
          <h1 className="display mt-4 text-4xl md:text-6xl">Bun venit, {user.name.split(' ')[0]}</h1>
        </div>
        <Button onClick={() => navigate('/panou/evenimente')}>
          <Icon name="plus" size={16} /> Eveniment nou
        </Button>
      </div>
      <section className="mt-7 grid gap-4 sm:grid-cols-3">
        {cards.map(([label, value, note, icon], i) => (
          <div key={label} className={`card p-5 ${['bg-sky', 'bg-peach', 'bg-mint'][i]}`}>
            <div className="flex items-start justify-between">
              <p className="font-mono text-xs font-bold uppercase">{label}</p>
              <span className="grid size-10 place-items-center rounded-full border-2 border-ink bg-white">
                <Icon name={icon} size={18} />
              </span>
            </div>
            <p className="display mt-5 text-6xl">{value}</p>
            <p className="mt-2 text-sm font-medium">{note}</p>
          </div>
        ))}
      </section>
      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="display text-2xl">Evenimente viitoare</h2>
          <Link to="/evenimente" className="text-sm font-medium underline underline-offset-4">Vezi toate</Link>
        </div>
        <div className="card overflow-hidden bg-white">
          {viitoare.length === 0 && <p className="p-6 text-sm font-semibold">Nu există evenimente programate.</p>}
          {viitoare.map((e) => {
            const d = formatDateTime(e.event_date);
            return (
              <Link
                key={e.id}
                to={`/evenimente/${e.id}`}
                className="grid w-full grid-cols-[52px_1fr_auto] items-center gap-4 border-b-2 border-ink p-4 text-left last:border-b-0 hover:bg-peach"
              >
                <span className="grid h-14 place-items-center rounded-xl border-2 border-ink bg-brand text-center text-white">
                  <span>
                    <strong className="display block text-lg leading-5">{d.zi}</strong>
                    <small className="text-[10px] uppercase">{d.luna}</small>
                  </span>
                </span>
                <span>
                  <strong className="block font-extrabold">{e.title}</strong>
                  <small className="mt-1 block">
                    {e.location || '–'} · {d.ora} · {e.tasks.length} {e.tasks.length === 1 ? 'sarcină' : 'sarcini'}
                  </small>
                </span>
                <span className="hidden items-center gap-2 font-mono text-xs font-bold sm:flex">
                  {e.ocupate}/{e.locuri} înscriși <Icon name="chevron" size={16} />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
