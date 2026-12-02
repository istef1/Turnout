# Turnout – interfața (React + Vite)

Interfața pornește de la prototipul din Figma Make și folosește API-ul din `backend/`.

## Pornire

Ai nevoie de backend pornit pe `http://localhost:5000` (`cd backend` și `node server.js`).

```bash
cd client
npm install
npm run dev
```

Apoi deschide http://localhost:5173. În dezvoltare, Vite trimite toate cererile `/api/...` către backend (vezi `vite.config.js`).

## Ce funcționează

| Ecran | Rută | Endpoint folosit |
|---|---|---|
| Autentificare și înregistrare | `/autentificare` | `POST /api/auth/register`, `POST /api/auth/login` |
| Evenimente, cu căutare și filtre | `/evenimente` | `GET /api/events` |
| Detaliu eveniment și înscrierea la o sarcină | `/evenimente/:id` | `GET /api/events`, `POST /api/events/:id/registrations` |
| Panou coordonator | `/panou` | `GET /api/events` |
| Eveniment nou, cu sarcini | `/panou/evenimente` | `POST /api/events` |

Fluxul de demonstrație: un coordonator își face cont și creează un eveniment cu sarcini, apoi un voluntar își face cont, găsește evenimentul și se înscrie la o sarcină. Locurile libere scad și rămân așa după reîncărcarea paginii, pentru că vin din PostgreSQL.

## Structura

```
src/
├── api/client.js        fetch + token JWT + tratarea erorilor
├── hooks/               useAuth (sesiunea), useEvents (lista de evenimente)
├── components/          componentele din prototip: TopBar, Button, Field, Checkbox, Icon...
├── pages/               câte o pagină pentru fiecare ecran
└── utils/format.js      formatarea datelor în română
```
