# Mother's Care — AI Triage System (Node.js / Express)

A fully server-rendered Express.js dashboard for the Mother's Care AI Triage platform.
All pages are live, data-driven, and interactive — with authentication, real-time updates,
and full patient registration and profile views.

---

## Quick Start

```bash
npm install
npm start
# → http://localhost:3000
```

**Demo login credentials:**

| Account | Username | Password |
|---|---|---|
| Doctor | `dr.reynolds` | `demo1234` |
| Admin  | `admin`        | `admin123` |

For development with auto-restart:
```bash
npm run dev
```

---

## Pages & Features

| Page | Route | What's there |
|---|---|---|
| **Login** | `/login` | Session-based auth; error messages; demo credential hints |
| **Overview** | `/` | Live stat cards, triage queue, AI alerts, schedule widget, performance chart |
| **Patient Queue** | `/patient-queue` | Real-time queue via Socket.io (auto-updates every 10s); detail panel; escalate |
| **Patients** | `/patients` | Searchable patient list with `?q=`; filter chips; detail panel |
| **Patient Profile** | `/patients/:id` | 4 tabs: Overview · History · AI Insights (Medi-Sentinel + ICD-10) · Documents |
| **Register Patient** | `/patients/new` | Full walk-in/new patient form; validates required fields; adds to queue on submit |
| **Schedule** | `/schedule` | Appointment list, mini calendar, upcoming panel, AI scheduling assistant |
| **Messages** | `/messages` | Thread list; live chat view; patient context panel; POST to send messages |
| **Reports** | `/reports` | AI KPIs, performance chart, risk trend, risk factors, symptom tags |
| **Notifications** | `/notifications` | Grouped by day; mark single/all read; unread badge updates in sidebar |
| **Settings** | `/settings` | Toggle switches POST to server and persist; profile overview; system status |

---

## Interactive Server-Side Actions

| Action | How it works |
|---|---|
| **Login / logout** | `POST /login` → session cookie; `GET /logout` clears session |
| **Register a patient** | `POST /api/patients/new` → validates → saves to `data/patients.json` → redirect to queue |
| **Send a message** | `POST /api/messages/:threadId/send` → appended to thread; PRG redirect |
| **Toggle a setting** | `POST /api/settings/toggle` → flips boolean in `data/settings.json` |
| **Mark notification read** | `POST /api/notifications/:id/read` → badge count drops |
| **Mark all read** | `POST /api/notifications/mark-all-read` |
| **Escalate patient** | `POST /api/patient/:id/escalate` → saves status; emits Socket.io event to all clients |
| **Search patients** | `GET /patients?q=...` → server-side filtered results |
| **Patient profile tab** | `GET /patients/:id?tab=ai-insights` → renders correct tab server-side |
| **Real-time queue** | Socket.io broadcasts queue snapshot every 10 seconds to all connected browsers |

---

## REST JSON API

```
GET /api/patients          all patient records
GET /api/patients/:id      single patient
GET /api/queue             patients in queue (sorted by risk score desc)
GET /api/appointments      today's appointments
GET /api/threads           message threads
GET /api/threads/:id       single thread with full message history
GET /api/notifications     all notifications
GET /api/settings          clinic settings object
GET /api/dashboard         aggregate KPIs and chart data
GET /api/me                currently logged-in user info
```

All API routes require an active session cookie (login first).

---

## Project Structure

```
server.js               Express app — all routes (276 lines)
src/
  db.js                 JSON-file data store with in-memory cache
  icons.js              45 feather-style inline SVG icons
  components.js         Shared: sidebar, topbar, page shell, avatar
  realtime.js           Socket.io broadcaster — live queue updates
  pages/
    login.js            Login page + credential verification
    overview.js         Overview page renderer
    queue.js            Patient Queue renderer (Socket.io stats bar)
    patients.js         Patient list renderer (search, filter, detail panel)
    patient-profile.js  Full patient profile (4 tabs, AI Insights, Medi-Sentinel)
    add-patient.js      Walk-in registration form + buildPatient() validator
    schedule.js         Schedule renderer
    messages.js         Messages renderer (thread list + chat + context panel)
    settings.js         Settings renderer (functional toggle forms)
    notifications.js    Notifications renderer (mark-read forms)
    reports.js          Reports renderer (charts, KPIs)
data/
  patients.json         7 patient records (source of truth for queue + profiles)
  appointments.json     8 appointments for May 24 2026
  threads.json          8 message threads with conversation history
  notifications.json    8 notifications (5 today, 3 yesterday)
  settings.json         Clinic settings, profile, integrations, activity log
  dashboard.json        Aggregate KPIs, chart series, schedule/messages stats
public/
  css/style.css         600-line design system (CSS variables, all components)
  js/app.js             Client-side SVG chart renderer — zero dependencies
```

---

## Tech Stack

- **Node.js v18+** — runtime
- **Express 4** — routing, static files, body parsing
- **express-session** — cookie-based session auth (8-hour sessions)
- **Socket.io** — real-time queue broadcasting (WebSocket with fallback)
- **Server-side HTML rendering** — plain string concatenation, no template engine
- **JSON files** — data persistence (replace `src/db.js` with async DB calls for production)
- **Vanilla CSS** — custom design system, no framework
- **Vanilla JS** — lightweight inline-SVG chart renderer, no Chart.js or D3

---

## Extending

**Real database:** Replace functions in `src/db.js` with async equivalents using `pg` (PostgreSQL), `mongoose` (MongoDB), or `prisma`. Page renderers call `db.*` and are DB-agnostic.

**Password hashing:** Replace plain-text check in `src/pages/login.js` with `bcrypt.compare()`.

**HTTPS in production:** Wrap the `http.createServer` in `server.js` with `https.createServer` and provide SSL certificates, or put the app behind nginx/Caddy.


A fully server-rendered Express.js dashboard for the Mother's Care AI Triage platform.
All 8 screens are live, data-driven, and interactive — no frontend framework required.

---

## Quick Start

```bash
npm install
npm start
```

Then open **http://localhost:3000** in your browser.

For development with auto-restart on file changes:
```bash
npm run dev        # uses Node 18+ built-in --watch flag
```

---

## What's Interactive (server-side)

| Action | How it works |
|---|---|
| **Send a message** | Type in the chat box → POST `/api/messages/:threadId/send` → PRG redirect |
| **Toggle a setting** | Click a switch on the Settings page → POST `/api/settings/toggle` → PRG redirect |
| **Mark notification read** | Click "Mark read" → POST `/api/notifications/:id/read` |
| **Mark all notifications read** | Click "Mark all as read" → POST `/api/notifications/mark-all-read` |
| **Escalate patient priority** | Click "Escalate Priority" button → POST `/api/patient/:id/escalate` |
| **Search patients** | Type in the search box on Patients page → GET `/patients?q=...` |
| **Select a patient detail** | Click a patient row → GET `/patients?id=MC-78452` (detail panel opens) |
| **Select a message thread** | Click a thread → GET `/messages?t=t1` (chat area switches) |
| **Select queue patient** | Click "Review" → GET `/patient-queue?id=MC-78452` (detail panel) |

All mutations are persisted to JSON files in `/data/` and the sidebar badge counts update
live on every page load (reflecting current unread messages, notifications, queue size).

---

## REST JSON API

The same data is also exposed as a read-only JSON API:

```
GET /api/patients          all patient records
GET /api/patients/:id      single patient
GET /api/queue             patients in queue (sorted by risk score)
GET /api/appointments      today's appointments
GET /api/threads           message threads
GET /api/threads/:id       single thread with messages
GET /api/notifications     all notifications
GET /api/settings          clinic settings object
GET /api/dashboard         aggregate KPIs and chart data
```

---

## Project Structure

```
server.js               Express app, all routes
src/
  db.js                 JSON-file-backed data store
  icons.js              Inline SVG icon library (feather-style)
  components.js         Shared layout: sidebar, topbar, page shell
  pages/
    overview.js         Overview page renderer
    queue.js            Patient Queue page renderer
    patients.js         Patients page renderer
    schedule.js         Schedule page renderer
    messages.js         Messages page renderer
    settings.js         Settings page renderer
    notifications.js    Notifications page renderer
    reports.js          Reports page renderer
data/
  patients.json         Patient records (source of truth)
  appointments.json     Today's appointments
  threads.json          Message threads + conversation history
  notifications.json    Notification log
  settings.json         Clinic settings + profile + integrations
  dashboard.json        Aggregate KPIs and chart series
public/
  css/style.css         Design system (CSS variables, all components)
  js/app.js             Client-side SVG chart renderer (no dependencies)
```

---

## Tech Stack

- **Node.js** (v18+) — runtime
- **Express 4** — HTTP server, routing, static file serving
- **Plain HTML strings** — server-side rendering (no template engine needed)
- **Vanilla CSS** — custom design system with CSS variables
- **Vanilla JS** — lightweight inline-SVG chart renderer (no Chart.js)
- **JSON files** — data persistence (swap for a real DB: PostgreSQL, MongoDB, etc.)

---

## Extending

**Add a real database:** Replace the functions in `src/db.js` with async equivalents using `pg`, `mongoose`, or `prisma`. The page renderers call `db.*` functions and are database-agnostic.

**Add authentication:** Drop in `express-session` + `passport` before the page routes in `server.js`.

**Add a template engine:** If you prefer Handlebars or EJS, replace the string concatenation in page renderers with template files — the overall structure stays the same.
"# Dashboard" 
