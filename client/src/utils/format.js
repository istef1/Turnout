const LUNI = ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie'];

// „2026-11-23” → „23 noiembrie 2026” (fără conversie de fus orar).
export function formatDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return `${d} ${LUNI[m - 1]} ${y}`;
}

export const dayMonth = (iso) => {
  const [, m, d] = iso.slice(0, 10).split('-').map(Number);
  return { zi: d, luna: LUNI[m - 1].slice(0, 3) };
};

export const ron = (n) => Number(n).toLocaleString('ro-RO', { maximumFractionDigits: 2 });

export const locatie = (e) => (e.zona ? `${e.oras}, ${e.zona}` : e.oras);

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export function longToday() {
  const s = new Date().toLocaleDateString('ro-RO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// „1 loc liber”, „12 locuri libere”
export const locuriLibere = (n) => (n === 1 ? '1 loc liber' : `${n} locuri libere`);

// event_date vine ca dată și oră completă (ISO). Afișăm în ora locală.
export function formatDateTime(iso) {
  const d = new Date(iso);
  return {
    data: `${d.getDate()} ${LUNI[d.getMonth()]} ${d.getFullYear()}`,
    ora: `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`,
    zi: d.getDate(),
    luna: LUNI[d.getMonth()].slice(0, 3),
  };
}
