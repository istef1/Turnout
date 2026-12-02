import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';

// GET /api/events întoarce toate evenimentele, fiecare cu sarcinile lui (tasks).
// Aici calculăm locurile totale și ocupate din sarcini.
export function withSeats(ev) {
  const tasks = ev.tasks || [];
  const locuri = tasks.reduce((s, t) => s + t.max_volunteers, 0);
  const ocupate = tasks.reduce((s, t) => s + t.registered_count, 0);
  return { ...ev, tasks, locuri, ocupate, libere: locuri - ocupate };
}

export function useEvents() {
  const [events, setEvents] = useState(null);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    try {
      const list = await api.get('/events');
      setEvents(list.map(withSeats));
      setError(null);
    } catch (err) {
      setError(err);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { events, error, reload };
}
