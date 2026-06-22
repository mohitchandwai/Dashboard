const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "..", "data");
const cache = {};

function filePath(name) {
  return path.join(DATA_DIR, `${name}.json`);
}

function load(name) {
  if (!cache[name]) {
    const raw = fs.readFileSync(filePath(name), "utf-8");
    cache[name] = JSON.parse(raw);
  }
  return cache[name];
}

function save(name) {
  fs.writeFileSync(filePath(name), JSON.stringify(cache[name], null, 2));
}

// ---- Patients -------------------------------------------------
function getPatients() {
  return load("patients");
}
function getPatientById(id) {
  return getPatients().find((p) => p.id === id);
}
function getQueue() {
  return getPatients()
    .filter((p) => p.inQueue)
    .sort((a, b) => b.riskScore - a.riskScore);
}
function setPatientStatus(id, status) {
  const p = getPatientById(id);
  if (p) {
    p.status = status;
    save("patients");
  }
  return p;
}

// Called by add-patient route after pushing a new patient into the array
function __savePatients(arr) {
  cache["patients"] = arr;
  save("patients");
}

// ---- Appointments ----------------------------------------------
function getAppointments() {
  return load("appointments");
}
function getOverviewSchedule() {
  return getAppointments().filter((a) => a.showOnOverview);
}

// ---- Messages ----------------------------------------------------
function getThreads() {
  return load("threads");
}
function getThreadById(id) {
  return getThreads().find((t) => t.id === id);
}
function addMessage(threadId, text) {
  const thread = getThreadById(threadId);
  if (!thread) return null;
  const now = new Date();
  const time = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  thread.messages.push({ sender: "me", text, time });
  thread.lastTime = time;
  thread.unread = 0;
  save("threads");
  return thread;
}
function unreadMessageCount() {
  return getThreads().reduce((sum, t) => sum + (t.unread || 0), 0);
}

// ---- Notifications -----------------------------------------------
function getNotifications() {
  return load("notifications");
}
function unreadNotificationCount() {
  return getNotifications().filter((n) => n.unread).length;
}
function markNotificationRead(id) {
  const n = getNotifications().find((x) => x.id === id);
  if (n) {
    n.unread = false;
    save("notifications");
  }
}
function markAllNotificationsRead() {
  getNotifications().forEach((n) => (n.unread = false));
  save("notifications");
}

// ---- Settings -----------------------------------------------------
function getSettings() {
  return load("settings");
}
const TOGGLE_KEYS = ["enableAiRecommendations", "soundAlerts", "compactView", "highContrast", "anonymizeData"];
function toggleSetting(key) {
  const s = getSettings();
  if (!TOGGLE_KEYS.includes(key)) return s;
  s[key] = !s[key];
  s.activityLog.unshift({
    title: `${labelForKey(key)} ${s[key] ? "enabled" : "disabled"}`,
    who: "Dr. Reynolds",
    when: new Date().toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }),
  });
  s.activityLog = s.activityLog.slice(0, 6);
  save("settings");
  return s;
}
function labelForKey(key) {
  const labels = {
    enableAiRecommendations: "AI Recommendations",
    soundAlerts: "Sound Alerts",
    compactView: "Compact View",
    highContrast: "High Contrast Mode",
    anonymizeData: "Anonymize Data",
  };
  return labels[key] || key;
}

// ---- Dashboard aggregate config (read-only, curated) ---------------
function getDashboard() {
  return load("dashboard");
}

// ---- Shared sidebar badge counts -----------------------------------
function getCounts() {
  return {
    queue: getQueue().length,
    messages: unreadMessageCount(),
    notifications: unreadNotificationCount(),
  };
}

module.exports = {
  getPatients, getPatientById, getQueue, setPatientStatus, __savePatients,
  getAppointments, getOverviewSchedule,
  getThreads, getThreadById, addMessage, unreadMessageCount,
  getNotifications, unreadNotificationCount, markNotificationRead, markAllNotificationsRead,
  getSettings, toggleSetting, TOGGLE_KEYS,
  getDashboard,
  getCounts,
};
