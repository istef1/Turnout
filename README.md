# Turnout – platformă pentru coordonarea voluntarilor și a ONG-urilor

## 1. Descrierea proiectului

**Turnout** este o aplicație web destinată organizațiilor neguvernamentale (ONG-uri) mici și mijlocii, care își desfășoară activitatea în mare parte pe baza voluntarilor: asociații de cartier, organizații de mediu, bănci de alimente, asociații pentru copii sau vârstnici.

### Contextul

Un ONG care organizează, de exemplu, o campanie de curățenie, o colectare de alimente sau o strângere de fonduri pentru rechizite trebuie să țină evidența mai multor lucruri în același timp: cine sunt voluntarii și ce pot face, câți oameni sunt necesari la fiecare eveniment, ce materiale sunt disponibile, cât s-a donat și cum se raportează toate acestea finanțatorilor sau autorităților. În practică, aceste informații sunt împărțite între foi Excel, grupuri de mesagerie și e-mailuri, ceea ce face coordonarea dificilă și crește riscul de erori.

### Ce face aplicația

Turnout oferă un singur loc în care:

- **voluntarii** își creează un profil (competențe, disponibilitate), văd evenimentele programate, se înscriu sau se retrag și își urmăresc orele de voluntariat efectuate;
- **coordonatorii** creează evenimente și campanii, stabilesc numărul de voluntari necesari, confirmă prezența, înregistrează orele lucrate și alocă resursele (echipamente, materiale, săli);
- **donatorii** văd campaniile active, donează și urmăresc progresul față de obiectivul de fonduri;
- **administratorii ONG-ului** gestionează conturile și obțin rapoarte automate (ore de voluntariat, fonduri strânse, participare la evenimente), pe care le pot exporta.

### Protecția datelor

Aplicația prelucrează date personale (nume, e-mail, telefon, istoricul activității), așa că respectarea GDPR este parte din concept. Utilizatorii își dau consimțământul la înregistrare, accesul la date este limitat în funcție de rol, se colectează doar datele necesare, iar fiecare persoană își poate descărca sau șterge datele din cont.

## 2. Problema abordată

Multe ONG-uri își gestionează activitatea prin foi Excel, grupuri de WhatsApp și e-mailuri. Aceasta duce la:
- date împrăștiate și greu de actualizat (cine e voluntar activ, cine s-a înscris la ce eveniment);
- evenimente prost organizate (prea puțini sau prea mulți voluntari, lipsa resurselor);
- rapoarte realizate manual, consumatoare de timp;
- risc privind datele personale (liste cu telefoane și adrese e-mail distribuite necontrolat).

## 3. Obiective

1. Centralizarea datelor despre voluntari, campanii, donații, evenimente și resurse.
2. Simplificarea înscrierii voluntarilor la evenimente și a alocării lor pe sarcini.
3. Urmărirea transparentă a donațiilor și a progresului campaniilor.
4. Generarea automată de rapoarte (ore de voluntariat, fonduri strânse, participare).
5. Respectarea GDPR: consimțământ, acces pe roluri, dreptul la ștergerea datelor.

## 4. Utilizatori vizați

Aplicația se adresează atât persoanelor care participă la activitățile unui ONG, cât și celor care îl conduc. Am identificat patru roluri principale, fiecare cu nevoi diferite.

### 4.1. Voluntarul

**Cine este:** o persoană care dorește să se implice în activități comunitare, de la elevi și studenți până la angajați sau pensionari. Poate fi la prima experiență sau poate participa regulat.

**Nevoi:**
- să afle ușor ce evenimente există și când au loc;
- să se înscrie rapid, fără apeluri sau mesaje multiple;
- să știe exact ce are de făcut, unde și la ce oră;
- să aibă o dovadă a orelor de voluntariat (utilă, de exemplu, pentru CV sau pentru credite academice);
- să aibă control asupra datelor sale personale.

**În aplicație:** își creează profilul, caută și se înscrie la evenimente, primește confirmări și remindere, își vede istoricul și totalul orelor, își poate exporta sau șterge datele.

### 4.2. Coordonatorul de voluntari

**Cine este:** persoana din ONG responsabilă de organizarea activităților. Este adesea tot un voluntar sau un angajat cu normă redusă, care lucrează sub presiunea timpului.

**Nevoi:**
- să planifice evenimente fără să țină evidența pe foi separate;
- să vadă în timp real câți voluntari s-au înscris și dacă mai are nevoie de oameni;
- să aloce materialele și echipamentele necesare;
- să confirme prezența și să înregistreze orele efectuate;
- să creeze campanii și să vadă cum evoluează.

**În aplicație:** creează și editează evenimente și campanii, administrează înscrierile, alocă resurse, confirmă participarea.

### 4.3. Administratorul ONG-ului

**Cine este:** reprezentantul organizației (președinte, manager sau responsabil financiar), care răspunde de activitate în fața membrilor, a finanțatorilor și a autorităților.

**Nevoi:**
- să vadă o imagine de ansamblu asupra activității (voluntari activi, evenimente, fonduri strânse);
- să genereze rapoarte rapid, pentru finanțatori sau pentru rapoartele anuale;
- să controleze cine are acces la ce date;
- să se asigure că organizația respectă GDPR.

**În aplicație:** gestionează conturile și rolurile, consultă și exportă rapoarte, verifică donațiile .
### 4.4. Donatorul

**Cine este:** o persoană sau o firmă care vrea să sprijine financiar o cauză. Poate fi și voluntar, dar nu neapărat.

**Nevoi:**
- să înțeleagă clar pentru ce se strâng fondurile;
- să vadă cât s-a strâns față de obiectiv și că banii contează;
- să doneze simplu, fără formalități excesive;
- să știe ce se întâmplă cu datele sale.

**În aplicație:** vede campaniile active și progresul lor, face donații, își consultă istoricul donațiilor.


## 5. Funcționalități

### 5.1. Implementate în prototip (Etapa 3)

- **Cont și autentificare:** creare cont cu alegerea rolului (voluntar sau coordonator) și acord GDPR, login cu e-mail și parolă. Parolele sunt salvate ca hash bcrypt, iar sesiunea folosește un token JWT valabil 24 de ore.
- **Evenimente:** lista evenimentelor, cu căutare după titlu și filtre după perioadă și locație, plus pagina de detaliu cu sarcinile și locurile libere.
- **Înscriere la o sarcină:** voluntarul alege o sarcină și se înscrie. Serverul verifică locurile într-o tranzacție SQL și refuză înscrierea dacă sarcina e plină sau dacă voluntarul e deja înscris.
- **Panou coordonator:** numărul de evenimente, de înscrieri și de locuri libere, plus lista evenimentelor viitoare.
- **Eveniment nou:** coordonatorul creează un eveniment cu una sau mai multe sarcini (număr de voluntari și ore pentru fiecare). Tot evenimentul se salvează într-o singură tranzacție.
- **Validare și erori:** formularele sunt verificate în browser, iar serverul validează din nou datele. Răspunsurile 400, 401, 403, 404 și 409 au mesaje clare, afișate în interfață.
- **Acces pe roluri:** doar coordonatorii și administratorii pot crea evenimente, pe server și în interfață. Doar voluntarii văd butonul „Mă înscriu”.

**Fluxul complet de demonstrație:**
1. Coordonatorul se autentifică și creează un eveniment cu sarcini, care se salvează în PostgreSQL.
2. Voluntarul se autentifică, găsește evenimentul și se înscrie la o sarcină.
3. Locurile libere scad și rămân așa după reîncărcarea paginii.

### 5.2. Planificate (Etapa 4)

- Profil voluntar (competențe, disponibilitate) și înscrierile mele, inclusiv retragerea
- Confirmarea prezenței și validarea orelor de către coordonator
- Campanii cu obiectiv de fonduri și donații simulate
- Gestionarea resurselor (materiale, echipamente, săli)
- Rapoarte și export CSV
- Notificări prin e-mail
- Module GDPR: export și ștergerea datelor personale

## 6. Tehnologii folosite

| Componentă | Tehnologie |
|---|---|
| Frontend | React 19, Vite 6, React Router 7, Tailwind CSS 4 |
| Backend | Node.js, Express 5 (API REST) |
| Bază de date | PostgreSQL, cu biblioteca `pg` |
| Autentificare | JWT (`jsonwebtoken`) și parole hash-uite cu `bcrypt` |
| Configurare | `dotenv` (fișierul `backend/.env`) |
| Versionare | Git + GitHub |
| Documentație | Markdown, diagrame Mermaid |

Justificarea alegerilor se află în [docs/implementation-plan.md](docs/implementation-plan.md).

## 7. Instalare și rulare

### Cerințe
- Node.js 20 sau mai nou
- PostgreSQL 14 sau mai nou (de exemplu cu pgAdmin)

### 7.1. Baza de date
Creează baza `turnout`, apoi rulează schema și datele de probă (din pgAdmin, Query Tool, sau din terminal):
```bash
createdb -U postgres turnout
psql -U postgres -d turnout -f backend/schema.sql
psql -U postgres -d turnout -f backend/seed.sql
```

### 7.2. Backend
Creează fișierul `backend/.env`:
```
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=parola_ta_postgres
DB_NAME=turnout
JWT_SECRET=un_secret_lung_si_greu_de_ghicit
```
Apoi:
```bash
cd backend
npm install
node server.js
```
Serverul pornește pe http://localhost:5000.

### 7.3. Frontend
Într-un al doilea terminal:
```bash
cd client
npm install
npm run dev
```
Deschide http://localhost:5173. Vite trimite cererile `/api/...` către backend.

### 7.4. Conturi demo
Toate au parola `parola123`:

| E-mail | Rol |
|---|---|
| `coord@turnout.ro` | coordonator |
| `admin@turnout.ro` | administrator |
| `stefana@turnout.ro` | coordonator (Ivanik Ștefana) |
| `denisa@turnout.ro` | administrator (Irimia Denisa) |
| `maria@exemplu.ro` | voluntar |

### 7.5. Structura repository-ului
```
backend/   server Express (server.js, db.js, schema.sql, seed.sql)
client/    interfața React (src/pages, src/components, src/api, src/hooks)
docs/      documentația proiectului
```

## 8. Membrii echipei și responsabilități

Echipa este formată din două persoane. Responsabilitățile sunt împărțite astfel încât fiecare membru să contribuie atât la documentație, cât și la partea tehnică, iar deciziile importante (arhitectură, tehnologii, model de date) au fost discutate și luate împreună.

| Nume | Rol principal | Responsabilități | Documente asumate |
|---|---|---|---|
| **Irimia Denisa** | Backend, date și arhitectură | Proiectarea arhitecturii și a modelului de date, definirea endpoint-urilor API, autentificare și module GDPR, implementarea backend-ului | README.md, docs/architecture.md, docs/data-model.md, docs/implementation-plan.md |
| **Ivanik Ștefana** | Frontend, cerințe și interfață | Analiza cerințelor, scenariile de utilizare, proiectarea interfeței și a fluxurilor de navigare, implementarea frontend-ului | docs/requirements.md, docs/use-cases.md, docs/wireframes/ |

### Responsabilități comune

- stabilirea tehnologiilor și a strategiei de versionare;
- revizuirea reciprocă a documentelor și a Pull Request-urilor;
- testarea aplicației

## 9. Documentație

- [Cerințe funcționale și nefuncționale](docs/requirements.md)
- [Scenarii de utilizare](docs/use-cases.md)
- [Wireframe-uri și fluxuri de navigare](docs/wireframes/README.md)
- [Arhitectura aplicației](docs/architecture.md)
- [Modelul de date, persistența și endpoint-urile](docs/data-model.md)
- [Testare: scenarii, date de probă, rezultate](docs/testing.md)
- [Capturi de ecran ale prototipului](docs/screenshots/)
- [Plan de implementare](docs/implementation-plan.md)
- [Interfața (client/)](client/README.md)
