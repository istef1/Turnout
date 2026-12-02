# Modelul de date și persistența

Acest document descrie baza de date **PostgreSQL** a aplicației Turnout, așa cum este creată, și modul în care backend-ul salvează și citește datele.

---

## 1. Diagrama entităților

```mermaid
erDiagram
    USERS ||--o{ EVENTS : "coordonează"
    USERS ||--o{ REGISTRATIONS : "se înscrie"
    EVENTS ||--|{ TASKS : "conține"
    TASKS ||--o{ REGISTRATIONS : "are înscriși"
    TASKS ||--o{ TASK_RESOURCES : "folosește"
    RESOURCES ||--o{ TASK_RESOURCES : "e alocată"
    USERS ||--o{ DONATIONS : "donează"
    CAMPAIGNS ||--o{ DONATIONS : "primește"
```

---

## 2. Tabele

Tabelele folosite de prototip sunt **users**, **events**, **tasks** și **registrations**. Celelalte sunt create și au date de probă, dar vor fi folosite în Etapa 4.

### users
| Coloană | Tip | Reguli |
|---|---|---|
| id | SERIAL | cheie primară |
| name | VARCHAR(100) | obligatoriu |
| email | VARCHAR(150) | obligatoriu, **unic** |
| password_hash | TEXT | hash bcrypt (cost 10); parola nu se salvează niciodată în clar |
| role | VARCHAR(20) | `volunteer`, `donor`, `coordinator` sau `admin` (CHECK), implicit `volunteer` |
| gdpr_consent | BOOLEAN | implicit TRUE |
| created_at | TIMESTAMP | data creării |

### events
| Coloană | Tip | Reguli |
|---|---|---|
| id | SERIAL | cheie primară |
| title | VARCHAR(200) | obligatoriu |
| description | TEXT | opțional |
| location | VARCHAR(200) | opțional |
| event_date | TIMESTAMP | obligatoriu |
| coordinator_id | INT | → users(id), `ON DELETE SET NULL` |
| created_at | TIMESTAMP | data creării |

### tasks
| Coloană | Tip | Reguli |
|---|---|---|
| id | SERIAL | cheie primară |
| event_id | INT | → events(id), `ON DELETE CASCADE` |
| title | VARCHAR(150) | obligatoriu |
| description | TEXT | opțional |
| max_volunteers | INT | obligatoriu, > 0 |
| default_hours | INT | implicit 2, > 0 |

### registrations
| Coloană | Tip | Reguli |
|---|---|---|
| id | SERIAL | cheie primară |
| user_id | INT | → users(id), `ON DELETE CASCADE` |
| task_id | INT | → tasks(id), `ON DELETE CASCADE` |
| status | VARCHAR(20) | `registered`, `present` sau `absent`, implicit `registered` |
| hours_validated | INT | implicit 0 |
| registered_at | TIMESTAMP | data înscrierii |
| | | **UNIQUE(user_id, task_id)**: un voluntar se poate înscrie o singură dată la o sarcină |

### Tabele pentru Etapa 4
- **campaigns**: titlu, descriere, `goal_amount` (> 0), `current_amount`, `deadline`.
- **donations**: `user_id` → users, `campaign_id` → campaigns, `amount` (> 0).
- **resources**: nume, `total_quantity`, `available_quantity` (≥ 0).
- **task_resources**: `task_id` → tasks, `resource_id` → resources, `allocated_quantity` (> 0), UNIQUE(task_id, resource_id).

Numărul de locuri ocupate **nu este o coloană separată**. Se calculează la fiecare citire cu `COUNT(registrations)` pe sarcină. Astfel nu poate ajunge să nu mai corespundă cu înscrierile reale.

---

## 3. Mecanismul de persistență

**Conexiunea.** `backend/db.js` creează un `Pool` din biblioteca `pg`, cu datele din `backend/.env`: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` și `DB_NAME`. Toate interogările sunt **parametrizate** (`$1`, `$2`…), deci valorile trimise de utilizator nu pot schimba interogarea SQL.

**Tranzacții.** Operațiile care modifică mai multe rânduri rulează într-o tranzacție (`BEGIN` / `COMMIT`, cu `ROLLBACK` la eroare):
- `POST /api/events` inserează evenimentul și toate sarcinile lui. Dacă o sarcină nu se poate salva, nu se salvează nici evenimentul.
- `POST /api/events/:id/registrations` blochează rândul sarcinii (`SELECT … FOR UPDATE`), numără înscrierile și inserează înscrierea doar dacă mai sunt locuri.

**Integritatea datelor** este garantată și de baza de date, nu doar de server:
- chei străine, cu `CASCADE` (ștergerea unui eveniment îi șterge sarcinile și înscrierile);
- `CHECK` pentru roluri, statusuri și valori pozitive;
- `UNIQUE` pe e-mail și pe perechea utilizator–sarcină.

**Crearea bazei:**
```bash
createdb turnout
psql -d turnout -f backend/schema.sql
psql -d turnout -f backend/seed.sql
```

---

## 4. Endpoint-uri

Toate rutele sunt prefixate cu `/api` și folosesc JSON. Erorile au forma `{ "error": "mesaj" }`.

### Implementate

| Metodă și rută | Acces | Corp cerere | Răspuns | Erori |
|---|---|---|---|---|
| `POST /api/auth/register` | Public | `{ name, email, password, role }` | 201 `{ message, user }` | 400 câmpuri lipsă, 400 e-mail existent |
| `POST /api/auth/login` | Public | `{ email, password }` | 200 `{ token, user: { id, name, email, role } }` | 400 câmpuri lipsă, 401 date greșite |
| `GET /api/events` | Public | – | 200, listă de evenimente, fiecare cu `tasks[]` și `registered_count` pe sarcină | 500 |
| `POST /api/events` | Coordonator, admin | `{ title, description, location, event_date, tasks: [{ title, description, max_volunteers, default_hours }] }` | 201, evenimentul cu sarcinile create | 400 titlu sau dată lipsă, 401, 403 |
| `POST /api/events/:id/registrations` | Cont | `{ task_id }` | 201 `{ message, registration }` | 400 `task_id` lipsă, 400 deja înscris, 404 sarcina nu e a evenimentului, 409 sarcină plină |

### Planificate pentru Etapa 4
- `GET /api/me/registrations`: înscrierile utilizatorului curent.
- `PATCH /api/registrations/:id/attendance`: prezența și orele validate (coordonator).
- `GET /api/campaigns`, `POST /api/campaigns/:id/donations`: campanii și donații.
- `GET /api/resources`, `POST /api/tasks/:id/resources`: resurse.
