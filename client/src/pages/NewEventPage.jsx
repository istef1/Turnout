import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import Button from '../components/Button';
import Field from '../components/Field';
import Icon from '../components/Icon';
import Badge from '../components/Badge';
import { ErrorBox } from '../components/Feedback';
import { today } from '../utils/format';

const TASK = { title: '', description: '', max_volunteers: '5', default_hours: '2' };

// Formularul „Eveniment nou”. Trimite POST /api/events cu { title, description, location, event_date, tasks }.
export default function NewEventPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', location: '', date: '', time: '09:00' });
  const [tasks, setTasks] = useState([{ ...TASK }]);
  const [erori, setErori] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  // La fiecare modificare dispare eroarea câmpului respectiv.
  const clear = (key) => setErori((prev) => ({ ...prev, [key]: undefined }));
  const set = (k) => (e) => {
    setForm({ ...form, [k]: e.target.value });
    clear(k);
  };
  const setTask = (i, k) => (e) => {
    setTasks(tasks.map((t, j) => (j === i ? { ...t, [k]: e.target.value } : t)));
    clear(`task${i}`);
  };

  const validate = () => {
    const e = {};
    if (form.title.trim().length < 3) e.title = 'Titlul trebuie să aibă cel puțin 3 caractere.';
    if (form.location.trim().length < 2) e.location = 'Introdu locația.';
    if (!form.date) e.date = 'Alege data.';
    else if (form.date < today()) e.date = 'Data nu poate fi în trecut.';
    if (!form.time) e.time = 'Alege ora.';
    tasks.forEach((t, i) => {
      if (t.title.trim().length < 2) e[`task${i}`] = 'Dă un nume sarcinii.';
      else if (!(Number(t.max_volunteers) >= 1)) e[`task${i}`] = 'Numărul de voluntari trebuie să fie cel puțin 1.';
      else if (!(Number(t.default_hours) >= 1)) e[`task${i}`] = 'Numărul de ore trebuie să fie cel puțin 1.';
    });
    if (!tasks.length) e.tasks = 'Adaugă cel puțin o sarcină, ca voluntarii să se poată înscrie.';
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErori(e);
    setError(null);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      const created = await api.post('/events', {
        title: form.title.trim(),
        description: form.description.trim(),
        location: form.location.trim(),
        event_date: `${form.date}T${form.time}:00`,
        tasks: tasks.map((t) => ({
          title: t.title.trim(),
          description: t.description.trim(),
          max_volunteers: Number(t.max_volunteers),
          default_hours: Number(t.default_hours),
        })),
      });
      navigate(`/evenimente/${created.id}`);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="border-b-2 border-ink pb-7">
        <Badge>Evenimente</Badge>
        <h1 className="display mt-4 text-4xl md:text-6xl">Eveniment nou</h1>
        <p className="mt-2 font-medium">După salvare, evenimentul apare imediat în lista voluntarilor.</p>
      </div>
      <form onSubmit={submit} noValidate className="mt-7 max-w-3xl space-y-5">
        <ErrorBox error={error} />
        <Field label="Titlu" value={form.title} onChange={set('title')} error={erori.title} placeholder="De exemplu: Plantare în parc" />
        <Field label="Locație" value={form.location} onChange={set('location')} error={erori.location} placeholder="Parcul Rozelor, Timișoara" />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Data" type="date" min={today()} value={form.date} onChange={set('date')} error={erori.date} />
          <Field label="Ora de început" type="time" value={form.time} onChange={set('time')} error={erori.time} />
        </div>
        <Field as="textarea" label="Despre eveniment" value={form.description} onChange={set('description')} />

        <fieldset className="card bg-peach">
          <legend className="ml-4 rounded-full border-2 border-ink bg-ink px-3 py-1 font-mono text-xs font-bold uppercase text-white">Sarcini</legend>
          <p className="px-5 pt-3 text-sm font-medium">Voluntarii se înscriu la o sarcină. Numărul de locuri al evenimentului este suma locurilor de la sarcini.</p>
          {erori.tasks && <p className="px-5 pt-2 text-xs font-semibold" role="alert">⚠ {erori.tasks}</p>}
          <div className="divide-y-2 divide-ink/15">
            {tasks.map((t, i) => (
              <div key={i} className="grid gap-4 p-5 sm:grid-cols-[1fr_120px_100px_auto] sm:items-end">
                <Field label={`Sarcina ${i + 1}`} value={t.title} onChange={setTask(i, 'title')} placeholder="Sortare pachete" error={erori[`task${i}`]} />
                <Field label="Voluntari" type="number" min="1" value={t.max_volunteers} onChange={setTask(i, 'max_volunteers')} />
                <Field label="Ore" type="number" min="1" value={t.default_hours} onChange={setTask(i, 'default_hours')} />
                <Button variant="light" onClick={() => setTasks(tasks.filter((_, j) => j !== i))} aria-label={`Șterge sarcina ${i + 1}`} disabled={tasks.length === 1}>
                  <Icon name="trash" size={16} />
                </Button>
              </div>
            ))}
          </div>
          <div className="border-t-2 border-ink p-4">
            <Button variant="light" onClick={() => setTasks([...tasks, { ...TASK }])}>
              <Icon name="plus" size={16} /> Adaugă sarcină
            </Button>
          </div>
        </fieldset>

        <div className="flex flex-wrap justify-end gap-3 border-t-2 border-ink pt-5">
          <Button variant="light" onClick={() => navigate('/panou')}>
            Renunță
          </Button>
          <Button type="submit" disabled={busy}>
            Salvează evenimentul
          </Button>
        </div>
      </form>
    </>
  );
}
