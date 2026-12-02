# Arhitectura aplicației

Turnout este o aplicație web pe **trei niveluri**:

- **Frontend:** aplicație **React 19 + Vite**, în folderul `client/`. Rulează în browser.
- **Backend:** server **Node.js + Express 5**, în folderul `backend/`. Expune un API REST.
- **Persistență:** bază de date relațională **PostgreSQL**.

Frontend-ul și backend-ul comunică prin **HTTP**, cu mesaje **JSON**. Cererile care cer cont trimit un **token JWT** în header-ul `Authorization: Bearer <token>`.

Acest document descrie ce este **implementat în prototipul din Etapa 3**. Componentele planificate pentru Etapa 4 sunt marcate separat.

---

## 1. Componente

```mermaid
flowchart LR
    U([Utilizator]) --> FE
    subgraph FE[Frontend · client/]
        P[Pagini React] --> H[useAuth / useEvents]
        H --> C[api/client.js]
    end
    C -- "HTTP + JSON\n/api/... + JWT" --> BE
    subgraph BE[Backend · backend/server.js]
        A[authenticateToken] --> R[Rute Express]
    end
    R -- "pg Pool\ninterogări SQL" --> DB[(PostgreSQL\nturnout)]
```

| Componentă | Fișiere | Responsabilitate |
|---|---|---|
| Pagini React | `client/src/pages/` | Câte o pagină pentru fiecare ecran din wireframe-uri: autentificare, evenimente, detaliu eveniment, panou coordonator, eveniment nou |
| Componente UI | `client/src/components/` | Butoane, câmpuri de formular, bara de sus, mesaje de eroare |
| Sesiune | `client/src/hooks/useAuth.jsx` | Login, logout, utilizatorul curent și rolul lui |
| Date | `client/src/hooks/useEvents.js` | Încarcă evenimentele și calculează locurile libere din sarcini |
| Client API | `client/src/api/client.js` | Singurul loc care face `fetch`: adaugă token-ul, transformă erorile în mesaje și închide sesiunea când token-ul nu mai e valid |
| Server | `backend/server.js` | Rutele API, validarea datelor, verificarea rolurilor, tranzacțiile SQL |
| Conexiune DB | `backend/db.js` | `Pool` din biblioteca `pg`, configurat din `backend/.env` |
| Schemă și date | `backend/schema.sql`, `backend/seed.sql` | Tabelele și datele de probă |

---

## 2. Comunicarea dintre componente

**Frontend → backend.** În dezvoltare, Vite rulează pe portul 5173 și trimite mai departe toate cererile `/api/...` către `http://localhost:5000` (vezi `client/vite.config.js`). Astfel, frontend-ul folosește adrese relative (`/api/events`), fără probleme de CORS. Backend-ul are oricum `cors()` activat.

**Autentificare.** La login, backend-ul verifică parola cu `bcrypt.compare` și întoarce un token JWT valabil 24 de ore, care conține `id` și `role`. Frontend-ul îl păstrează în `localStorage` și îl trimite la fiecare cerere. Middleware-ul `authenticateToken` răspunde cu:
- **401** dacă token-ul lipsește;
- **403** dacă token-ul este invalid sau expirat. În acest caz frontend-ul șterge sesiunea și trimite utilizatorul la autentificare.

**Roluri.** Rolurile sunt `volunteer`, `donor`, `coordinator` și `admin`. Ele sunt verificate în două locuri:
- pe **server**, care e verificarea reală: doar `coordinator` și `admin` pot face `POST /api/events`;
- în **interfață**, pentru navigare: ruta `/panou` e vizibilă doar coordonatorilor și administratorilor, iar butonul „Mă înscriu” apare doar voluntarilor.

**Erori.** Backend-ul răspunde mereu cu `{ "error": "mesaj" }`. Clientul API afișează acest mesaj în interfață, în casete de eroare sau lângă câmpul respectiv.

---

## 3. Fluxul implementat: înscrierea la o sarcină

```mermaid
sequenceDiagram
    actor V as Voluntar
    participant FE as React (EventDetailPage)
    participant BE as Express
    participant DB as PostgreSQL
    V->>FE: apasă „Mă înscriu” la o sarcină
    FE->>BE: POST /api/events/:id/registrations { task_id } + JWT
    BE->>BE: authenticateToken (401 / 403)
    BE->>DB: BEGIN
    BE->>DB: SELECT … FROM tasks WHERE id=$1 AND event_id=$2 FOR UPDATE
    alt sarcina nu există
        BE-->>FE: 404
    else locuri ocupate ≥ max_volunteers
        BE-->>FE: 409 „Nu mai sunt locuri disponibile”
    else
        BE->>DB: INSERT INTO registrations (user_id, task_id)
        BE->>DB: COMMIT
        BE-->>FE: 201 „Te-ai înscris cu succes”
    end
    FE->>BE: GET /api/events (reîncarcă locurile)
    FE-->>V: „Ești înscris”, locurile libere scad
```

`SELECT … FOR UPDATE` blochează rândul sarcinii până la `COMMIT`. Astfel, doi voluntari care apasă în același timp nu pot ocupa ultimul loc amândoi. Constrângerea `UNIQUE(user_id, task_id)` împiedică dubla înscriere a aceluiași voluntar.

Al doilea flux complet este **crearea unui eveniment de către coordonator**: `POST /api/events` inserează evenimentul și toate sarcinile lui într-o singură tranzacție.

---

## 4. Rutele din interfață

| Rută | Acces | Ecran |
|---|---|---|
| `/autentificare` | Public | Autentificare și creare cont, cu alegerea rolului și acordul GDPR |
| `/politica-confidentialitate` | Public | Politica de confidențialitate |
| `/evenimente` | Cont | Lista evenimentelor, cu căutare și filtre după perioadă și locație |
| `/evenimente/:id` | Cont | Detaliul evenimentului și înscrierea la o sarcină |
| `/panou` | Coordonator, admin | Prezentare: număr de evenimente, înscrieri, locuri libere, evenimente viitoare |
| `/panou/evenimente` | Coordonator, admin | Formular „Eveniment nou”, cu sarcini |

---

## 5. Planificat pentru Etapa 4

Diagramele inițiale din Etapa 2 includ și componente care **nu sunt implementate încă**:
- trimiterea e-mailurilor prin SMTP;
- campanii și donații;
- resurse;
- rapoarte;
- paginile „Contul meu” și „Admin”.

Tabelele pentru campanii, donații și resurse există deja în schemă (vezi [data-model.md](data-model.md)).
