# Testare – Etapa 3

Acest document descrie testele făcute pe prototipul funcțional: datele de probă, scenariile verificate, rezultatele obținute și limitările găsite.

## 1. Mediul de test

| Element | Valoare |
|---|---|
| Bază de date | PostgreSQL 16, bază nouă creată din `backend/schema.sql` și `backend/seed.sql` |
| Backend | `node server.js` (Express 5), portul 5000 |
| Frontend | `npm run dev` în `client/` (Vite), portul 5173 |
| Browser | Chromium, pe desktop (1280 px) și pe telefon (375 px) |
| Data testelor | 2 decembrie 2026 |

## 2. Date de probă

Datele de probă se încarcă din [`backend/seed.sql`](../backend/seed.sql). Toate evenimentele sunt în Timișoara.

**Conturi** (parola este `parola123` pentru toate):

| E-mail | Rol |
|---|---|
| `coord@turnout.ro` | coordonator |
| `admin@turnout.ro` | administrator |
| `stefana@turnout.ro` | coordonator (Ivanik Ștefana) |
| `denisa@turnout.ro` | administrator (Irimia Denisa) |
| `maria@exemplu.ro` | voluntar |

**Evenimente și sarcini:**

| Eveniment | Locație | Data | Sarcini (locuri) |
|---|---|---|---|
| Ecologizare în Parcul Rozelor | Parcul Rozelor | 10.12.2026, 09:00 | Plantare puieți (15), Logistică și echipamente (5) |
| Curățenie pe malul Begăi | Podul Decebal | 12.12.2026, 09:00 | Strângere deșeuri (8), Distribuire materiale (2) |
| Colectare de alimente pentru familii | Centrul comunitar Fabric | 15.12.2026, 10:00 | Sortare și ambalare pachete (20) |
| Atelier de lectură pentru copii | Iosefin | 19.12.2026, 11:00 | Lectură cu copiii (4) |

Seed-ul mai conține 2 campanii și 3 resurse. Ele sunt deja în baza de date, dar nu sunt folosite încă în interfață.

## 3. Testarea API-ului

Cererile au fost trimise direct către backend, cu un script `fetch`, pe o bază de date nouă.

| ID | Scenariu | Așteptat | Obținut | Mesajul primit | Rezultat |
|---|---|---|---|---|---|
| T01 | Login coordonator din seed | 200 | 200 | Autentificare reușită! | ✅ |
| T02 | Login voluntar din seed | 200 | 200 | Autentificare reușită! | ✅ |
| T03 | Login cu parolă greșită | 401 | 401 | Email sau parolă incorectă. | ✅ |
| T04 | Login fără parolă | 400 | 400 | Introdu emailul și parola. | ✅ |
| T05 | Înregistrare cont nou de voluntar | 201 | 201 | Cont creat cu succes! | ✅ |
| T06 | Înregistrare cu un e-mail existent | 400 | 400 | Există deja un cont cu acest email. | ✅ |
| T07 | Înregistrare fără nume | 400 | 400 | Numele, emailul și parola sunt obligatorii. | ✅ |
| T08 | Listarea evenimentelor (fără cont) | 200 | 200 | 4 evenimente, fiecare cu `tasks[]` | ✅ |
| T09 | Coordonatorul creează un eveniment cu o sarcină | 201 | 201 | evenimentul și sarcina create | ✅ |
| T10 | Voluntarul încearcă să creeze un eveniment | 403 | 403 | Doar coordonatorii sau administratorii pot crea evenimente. | ✅ |
| T11 | Creare eveniment fără token | 401 | 401 | Acces neautorizat. Lipsește token-ul JWT. | ✅ |
| T12 | Creare eveniment fără dată | 400 | 400 | Titlul și data evenimentului sunt obligatorii. | ✅ |
| T13 | Cerere cu token invalid | 403 | 403 | Token invalid sau expirat. | ✅ |
| T14 | Voluntarul se înscrie la o sarcină | 201 | 201 | Te-ai înscris cu succes la sarcină! | ✅ |
| T15 | Aceeași înscriere a doua oară, la o sarcină cu un singur loc | 400 | 409 | Nu mai sunt locuri disponibile pentru această sarcină. | ⚠️ vezi 5.3 |
| T16 | Alt voluntar se înscrie la sarcina plină | 409 | 409 | Nu mai sunt locuri disponibile pentru această sarcină. | ✅ |
| T17 | Înscriere fără `task_id` | 400 | 400 | Specifică ID-ul sarcinii (task_id). | ✅ |
| T18 | Înscriere la o sarcină care nu aparține evenimentului | 404 | 404 | Sarcina nu a fost găsită pentru acest eveniment. | ✅ |
| T19 | Locurile ocupate după înscriere sunt citite din bază | 200 | 200 | `registered_count = 1` | ✅ |
| T20 | Creare eveniment cu o sarcină fără `max_volunteers` | 400 | 500 | null value in column "max_volunteers"… | ❌ vezi 5.2 |

Rezultat: 18 din 20 de teste trec. T15 trece parțial, iar T20 pică.

## 4. Testarea interfeței (end-to-end)

Testele au fost făcute în browser, cu frontend-ul conectat la backend și la PostgreSQL.

| ID | Flux | Pași | Rezultat așteptat | Rezultat |
|---|---|---|---|---|
| E01 | Înregistrare coordonator | Tab „Înregistrare”, rol Coordonator, acord GDPR, „Creează cont” | Contul este creat și coordonatorul ajunge în „Panou coordonator” | ✅ |
| E02 | Creare eveniment | Panou → „Eveniment nou”, completează titlul, locația, data și două sarcini, apoi „Salvează” | Se deschide pagina evenimentului nou | ✅ |
| E03 | Validarea formularului de eveniment | „Salvează” cu formularul gol | Fiecare câmp gol primește mesajul lui, fără cerere la server | ✅ |
| E04 | Înregistrare voluntar | Cont nou cu rolul Voluntar | Voluntarul ajunge la lista de evenimente | ✅ |
| E05 | Căutare și filtre | Caută după titlu, filtrează după locație și perioadă | Lista se restrânge corect | ✅ |
| E06 | Înscriere la o sarcină | Detaliu eveniment → „Mă înscriu” | Apare „Ești înscris”, iar locurile libere scad cu 1 | ✅ |
| E07 | Persistență | Reîncarcă pagina după E06 | Numărul de locuri ocupate rămâne același | ✅ |
| E08 | Sarcină plină | Al doilea voluntar deschide o sarcină cu toate locurile ocupate | Butonul arată „Complet” și este dezactivat | ✅ |
| E09 | Login greșit | E-mail corect, parolă greșită | Mesajul „Email sau parolă incorectă.” | ✅ |
| E10 | Acces fără cont | Deschide `/evenimente` fără să fii logat | Redirecționare la `/autentificare` | ✅ |
| E11 | Acces pe rol | Voluntarul deschide `/panou` | Este trimis înapoi la evenimente | ✅ |
| E12 | Telefon (375 px) | Toate ecranele de mai sus | Meniul se deschide din buton și pagina nu are scroll orizontal | ✅ |

Capturile de ecran ale acestor fluxuri sunt în [docs/screenshots/](screenshots/).

## 5. Erori și limitări identificate

### 5.1. Înscrierile nu se pot citi pentru utilizatorul curent
Nu există o rută de tipul `GET /api/me/registrations`. Interfața știe că voluntarul e înscris doar imediat după ce apasă „Mă înscriu”. După reîncărcarea paginii, eticheta „Ești înscris” dispare, deși înscrierea e salvată în bază. Dacă voluntarul apasă din nou, primește „Ești deja înscris”, iar interfața marchează sarcina ca înscrisă.

**Plan:** în Etapa 4 adăugăm `GET /api/me/registrations`.

### 5.2. Sarcinile nu sunt validate pe server (T20)
`POST /api/events` verifică doar titlul și data. Dacă o sarcină nu are `max_volunteers`, baza de date refuză inserarea. Serverul răspunde atunci cu 500 și cu mesajul tehnic al PostgreSQL, în loc de 400 cu un mesaj clar. Tranzacția este anulată corect, așa că nu rămân date pe jumătate salvate.

Interfața nu poate trimite o astfel de cerere, pentru că formularul cere titlul, numărul de voluntari (≥ 1) și orele (≥ 1) pentru fiecare sarcină.

**Plan:** validarea sarcinilor pe server, cu răspuns 400.

### 5.3. Ordinea verificărilor la înscriere (T15)
La o sarcină plină, cine e deja înscris primește „Nu mai sunt locuri” (409) în loc de „Ești deja înscris” (400), pentru că serverul verifică întâi locurile. Rezultatul este corect, pentru că a doua înscriere nu se face, dar mesajul poate induce în eroare.

### 5.4. Alte limitări
- Rolul este ales de utilizator la înregistrare și nu este aprobat de un administrator.
- Nu există încă editarea sau ștergerea evenimentelor, nici retragerea de la o sarcină.
- Campaniile, donațiile și resursele există în baza de date, dar nu au încă rute API.
- Backend-ul nu are teste automate. Testele de mai sus au fost rulate cu un script și manual în browser.
