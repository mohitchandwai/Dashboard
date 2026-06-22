const http       = require("http");
const express    = require("express");
const session    = require("express-session");
const path       = require("path");

const db               = require("./src/db");
const { pageShell, topbar, searchBox, iconBtn } = require("./src/components");
const { icon }         = require("./src/icons");
const realtime         = require("./src/realtime");

// Page renderers
const overviewPage      = require("./src/pages/overview");
const queuePage         = require("./src/pages/queue");
const patientsPage      = require("./src/pages/patients");
const schedulePage      = require("./src/pages/schedule");
const messagesPage      = require("./src/pages/messages");
const settingsPage      = require("./src/pages/settings");
const notificationsPage = require("./src/pages/notifications");
const reportsPage       = require("./src/pages/reports");
const addPatientPage    = require("./src/pages/add-patient");
const profilePage       = require("./src/pages/patient-profile");
const loginPage         = require("./src/pages/login");

const app    = express();
const server = http.createServer(app);
const PORT   = process.env.PORT || 3000;

// ── Attach Socket.io (real-time queue updates) ─────────────────────────────
const io = realtime.attach(server, db);

// ── Middleware ─────────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || "motherscare-dev-secret-change-in-prod",
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 8 * 60 * 60 * 1000 }, // 8-hour session
}));

// ── Auth guard ─────────────────────────────────────────────────────────────
function requireAuth(req, res, next) {
  if (req.session && req.session.user) return next();
  res.redirect("/login?next=" + encodeURIComponent(req.originalUrl));
}

// ── Helpers ────────────────────────────────────────────────────────────────
function getFlash(req) {
  return req.query.flash ? decodeURIComponent(req.query.flash) : null;
}

function renderPage({ res, docTitle, activeKey, topbarHtml, body, scripts = "" }) {
  const counts = db.getCounts();
  const html   = pageShell({ docTitle, activeKey, counts, body: topbarHtml + "\n" + body, scripts });
  res.send(html);
}

// ── Auth routes ────────────────────────────────────────────────────────────
app.get("/login", (req, res) => {
  if (req.session?.user) return res.redirect("/");
  res.send(loginPage.renderLoginPage(getFlash(req)));
});

app.post("/login", (req, res) => {
  const { username, password } = req.body;
  const user = loginPage.verify(username, password);
  if (!user) {
    return res.send(loginPage.renderLoginPage("Invalid username or password. Please try again."));
  }
  req.session.user = user;
  const next = req.query.next && req.query.next.startsWith("/") ? req.query.next : "/";
  res.redirect(next);
});

app.post("/logout", requireAuth, (req, res) => {
  req.session.destroy(() => res.redirect("/login"));
});

app.get("/logout", requireAuth, (req, res) => {
  req.session.destroy(() => res.redirect("/login"));
});

// ── Page routes (all protected) ────────────────────────────────────────────

// Overview
app.get("/", requireAuth, (req, res) => {
  const counts = db.getCounts();
  const tb = topbar("Welcome back, Dr. Reynolds",
    "Here's what's happening at the clinic today.",
    searchBox("Search patients, reports...") + iconBtn("bell", counts.notifications) + iconBtn("sliders"));
  renderPage({ res, docTitle: "Overview", activeKey: "overview", topbarHtml: tb,
    body: overviewPage.render({ db, counts }),
    scripts: overviewPage.scripts(db) });
});

// Patient Queue
app.get("/patient-queue", requireAuth, (req, res) => {
  const counts = db.getCounts();
  const tb = topbar("Patient Queue", "Real-time AI triage and patient priority list",
    searchBox("Search patient by name, ID or phone...", "q") + iconBtn("bell", counts.notifications) +
    `<button class="btn btn-outline">Filter ${icon("chevron-down",12)}</button>`);
  renderPage({ res, docTitle: "Patient Queue", activeKey: "queue", topbarHtml: tb,
    body: queuePage.render({ db, selectedId: req.query.id }),
    scripts: queuePage.scripts(db) + realtime.clientScript() });
});

// Patients list
app.get("/patients", requireAuth, (req, res) => {
  const counts = db.getCounts();
  const tb = topbar("Patients", "Manage and view all patient records",
    searchBox("Search by name, ID, phone, or email...", "q", req.query.q || "") +
    iconBtn("bell", counts.notifications) +
    `<a href="/patients/new" class="btn btn-primary">${icon("plus",15)} Add Patient</a>`);
  renderPage({ res, docTitle: "Patients", activeKey: "patients", topbarHtml: tb,
    body: patientsPage.render({ db, selectedId: req.query.id, search: req.query.q }),
    scripts: patientsPage.scripts(db) });
});

// Add patient form — MUST be before /patients/:id
app.get("/patients/new", requireAuth, (req, res) => {
  const counts = db.getCounts();
  const tb = topbar("Register Patient", "Add a walk-in or new patient to the system",
    iconBtn("bell", counts.notifications) +
    `<a href="/patients" class="btn btn-outline">${icon("chevron-left",15)} Back</a>`);
  renderPage({ res, docTitle: "Register Patient", activeKey: "patients", topbarHtml: tb,
    body: addPatientPage.render({ db }) });
});

// Patient full profile
app.get("/patients/:id", requireAuth, (req, res) => {
  const counts = db.getCounts();
  const p = db.getPatientById(req.params.id);
  const name = p ? p.name : "Patient Profile";
  const tb = topbar(name, "Full patient record and AI insights",
    iconBtn("bell", counts.notifications) +
    `<a href="/patients" class="btn btn-outline">${icon("users",15)} All Patients</a>`);
  renderPage({ res, docTitle: name, activeKey: "patients", topbarHtml: tb,
    body: profilePage.render({ db, patientId: req.params.id, activeTab: req.query.tab || "overview" }) });
});

// Schedule
app.get("/schedule", requireAuth, (req, res) => {
  const counts = db.getCounts();
  const dateChip = `<div class="search-box" style="min-width:160px;">${icon("calendar",16)}<span style="font-size:13px;font-weight:600;color:var(--ink-900);">May 24, 2026</span>${icon("chevron-down",13)}</div>`;
  const tb = topbar("Schedule", "Manage your appointments and daily clinic schedule",
    dateChip +
    `<button class="icon-btn">${icon("chevron-left",16)}</button>` +
    `<button class="icon-btn">${icon("chevron-right",16)}</button>` +
    `<button class="btn btn-primary">${icon("plus",15)} New Appointment</button>` +
    iconBtn("bell", counts.notifications) + iconBtn("sliders"));
  renderPage({ res, docTitle: "Schedule", activeKey: "schedule", topbarHtml: tb,
    body: schedulePage.render({ db }), scripts: schedulePage.scripts(db) });
});

// Messages
app.get("/messages", requireAuth, (req, res) => {
  const counts = db.getCounts();
  const tb = topbar("Messages", "Communicate with doctors, staff and departments",
    searchBox("Search messages, doctors or patients...") + iconBtn("bell", counts.notifications) + iconBtn("sliders"));
  renderPage({ res, docTitle: "Messages", activeKey: "messages", topbarHtml: tb,
    body: messagesPage.render({ db, activeThreadId: req.query.t, flash: getFlash(req) }) });
});

// Reports
app.get("/reports", requireAuth, (req, res) => {
  const counts = db.getCounts();
  const tb = topbar("Reports", "Analytics and performance insights across the clinic",
    searchBox("Search reports...") + iconBtn("bell", counts.notifications) +
    `<button class="btn btn-outline">${icon("download",15)} Export</button>`);
  renderPage({ res, docTitle: "Reports", activeKey: "reports", topbarHtml: tb,
    body: reportsPage.render({ db }), scripts: reportsPage.scripts(db) });
});

// Notifications
app.get("/notifications", requireAuth, (req, res) => {
  const counts = db.getCounts();
  const tb = topbar("Notifications", "Stay updated with alerts across the clinic",
    searchBox("Search notifications...") + iconBtn("bell", counts.notifications) + iconBtn("sliders"));
  renderPage({ res, docTitle: "Notifications", activeKey: "notifications", topbarHtml: tb,
    body: notificationsPage.render({ db, flash: getFlash(req) }) });
});

// Settings
app.get("/settings", requireAuth, (req, res) => {
  const counts = db.getCounts();
  const tb = topbar("Settings", "Manage your account, preferences and system settings",
    searchBox("Search settings...") + iconBtn("bell", counts.notifications) + iconBtn("help-circle"));
  renderPage({ res, docTitle: "Settings", activeKey: "settings", topbarHtml: tb,
    body: settingsPage.render({ db, flash: getFlash(req) }) });
});

// ── Action / mutation routes (PRG pattern) ─────────────────────────────────

// Register new patient
app.post("/api/patients/new", requireAuth, (req, res) => {
  const all = db.getPatients();
  const result = addPatientPage.buildPatient(req.body, all.length);
  if (result.errors) {
    const counts = db.getCounts();
    const tb = topbar("Register Patient", "Add a walk-in or new patient to the system",
      iconBtn("bell", counts.notifications));
    result.errors._global = "Please fix the errors below and try again.";
    return renderPage({ res, docTitle: "Register Patient", activeKey: "patients", topbarHtml: tb,
      body: addPatientPage.render({ db, errors: result.errors }) });
  }
  all.push(result.patient);
  require("./src/db").__savePatients(all);
  res.redirect(`/patient-queue?id=${result.patient.id}&flash=${encodeURIComponent("Patient registered and added to the queue")}`);
});

// Send a message
app.post("/api/messages/:threadId/send", requireAuth, (req, res) => {
  const { text } = req.body;
  if (text && text.trim()) db.addMessage(req.params.threadId, text.trim());
  res.redirect(`/messages?t=${req.params.threadId}&flash=${encodeURIComponent("Message sent")}`);
});

// Toggle a setting
app.post("/api/settings/toggle", requireAuth, (req, res) => {
  if (req.body.key && db.TOGGLE_KEYS.includes(req.body.key)) db.toggleSetting(req.body.key);
  res.redirect(`/settings?flash=${encodeURIComponent("Setting updated successfully")}`);
});

// Mark single notification read
app.post("/api/notifications/:id/read", requireAuth, (req, res) => {
  db.markNotificationRead(req.params.id);
  res.redirect(`/notifications?flash=${encodeURIComponent("Notification marked as read")}`);
});

// Mark all notifications read
app.post("/api/notifications/mark-all-read", requireAuth, (req, res) => {
  db.markAllNotificationsRead();
  res.redirect(`/notifications?flash=${encodeURIComponent("All notifications marked as read")}`);
});

// Escalate patient
app.post("/api/patient/:id/escalate", requireAuth, (req, res) => {
  db.setPatientStatus(req.params.id, "Escalated");
  io.emit("queue:update", { escalated: req.params.id }); // broadcast to all clients
  const base = (req.get("Referer") || "/patient-queue").split("?")[0];
  res.redirect(`${base}?id=${req.params.id}&flash=${encodeURIComponent("Priority escalated — queue updated in real time")}`);
});

// ── REST JSON API ──────────────────────────────────────────────────────────
app.get("/api/patients",          requireAuth, (req, res) => res.json(db.getPatients()));
app.get("/api/patients/:id",      requireAuth, (req, res) => { const p = db.getPatientById(req.params.id); p ? res.json(p) : res.status(404).json({ error:"Not found" }); });
app.get("/api/queue",             requireAuth, (req, res) => res.json(db.getQueue()));
app.get("/api/appointments",      requireAuth, (req, res) => res.json(db.getAppointments()));
app.get("/api/threads",           requireAuth, (req, res) => res.json(db.getThreads()));
app.get("/api/threads/:id",       requireAuth, (req, res) => { const t = db.getThreadById(req.params.id); t ? res.json(t) : res.status(404).json({ error:"Not found" }); });
app.get("/api/notifications",     requireAuth, (req, res) => res.json(db.getNotifications()));
app.get("/api/settings",          requireAuth, (req, res) => res.json(db.getSettings()));
app.get("/api/dashboard",         requireAuth, (req, res) => res.json(db.getDashboard()));
app.get("/api/me",                requireAuth, (req, res) => res.json(req.session.user));

// ── 404 ───────────────────────────────────────────────────────────────────
app.use((req, res) => {
  const counts = db.getCounts();
  res.status(404).send(pageShell({
    docTitle:"Not Found", activeKey:"", counts,
    body:`<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:60vh;gap:16px;color:var(--ink-500);">
      ${icon("alert-triangle",40)}<h2 style="font-family:var(--font-display);font-size:24px;color:var(--ink-900);margin:0;">Page not found</h2>
      <p style="margin:0;">The page <code>${req.path}</code> doesn't exist.</p>
      <a href="/" class="btn btn-primary">Go to Overview</a></div>`,
  }));
});

// ── Start ─────────────────────────────────────────────────────────────────
server.listen(PORT, () => {
  console.log(`\n  Mother's Care AI Triage System`);
  console.log(`  ─────────────────────────────────`);
  console.log(`  http://localhost:${PORT}`);
  console.log(`  Login: dr.reynolds / demo1234`);
  console.log(`  Press Ctrl+C to stop\n`);
});
