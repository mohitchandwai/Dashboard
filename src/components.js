const { icon } = require("./icons");

const AVATAR_GRADIENTS = [
  ["#5b7bd6", "#3a55a8"],
  ["#4fb286", "#2f8b63"],
  ["#d68a4f", "#b5672e"],
  ["#b15bd6", "#7e3aa8"],
  ["#5bb6c9", "#2f8ba0"],
  ["#d65b7e", "#a83a55"],
];

function initials(name) {
  const parts = name.replace(/\./g, "").split(" ").filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function avatarColor(name) {
  let sum = 0;
  for (const c of name) sum += c.charCodeAt(0);
  const [c1, c2] = AVATAR_GRADIENTS[sum % AVATAR_GRADIENTS.length];
  return `linear-gradient(135deg,${c1},${c2})`;
}

function avatar(name, sizeCls = "") {
  const cls = `avatar ${sizeCls}`.trim();
  return `<div class="${cls}" style="background:${avatarColor(name)}">${initials(name)}</div>`;
}

// `counts` = { queue, messages, notifications } — populated live from the JSON store
function navItems(counts) {
  return [
    { key: "overview", label: "Overview", icon: "home", href: "/" },
    { key: "queue", label: "Patient Queue", icon: "users", href: "/patient-queue", badge: counts.queue },
    { key: "patients", label: "Patients", icon: "user", href: "/patients" },
    { key: "schedule", label: "Schedule", icon: "calendar", href: "/schedule" },
    { key: "messages", label: "Messages", icon: "message-square", href: "/messages", badge: counts.messages },
    { key: "reports", label: "Reports", icon: "bar-chart-2", href: "/reports" },
    { key: "notifications", label: "Notifications", icon: "bell", href: "/notifications", badge: counts.notifications },
    { key: "settings", label: "Settings", icon: "settings", href: "/settings" },
  ];
}

function sidebar(activeKey, counts) {
  const itemsHtml = navItems(counts)
    .map((item) => {
      const active = item.key === activeKey ? " active" : "";
      const badge = item.badge ? `<span class="nav-badge">${item.badge}</span>` : "";
      return `<a class="nav-item${active}" href="${item.href}">${icon(item.icon, 18)}<span>${item.label}</span>${badge}</a>`;
    })
    .join("\n");

  return `
<aside class="sidebar">
  <div class="brand">
    <div class="brand-mark">M</div>
    <div class="brand-text">
      <span class="brand-name">Mother's Care</span>
      <span class="brand-sub">AI Triage System</span>
    </div>
  </div>
  <nav class="nav">
    ${itemsHtml}
  </nav>
  <div class="sidebar-foot">
    <div class="sidebar-divider"></div>
    <a class="user-card" href="/settings">
      ${avatar("Dr Reynolds")}
      <div class="user-meta">
        <div class="user-name">Dr. Reynolds</div>
        <div class="user-role">Cardiologist</div>
      </div>
      ${icon("chevron-right", 16)}
    </a>
  </div>
</aside>`;
}

function searchBox(placeholder = "Search...", name = "q", value = "") {
  return `<div class="search-box">${icon("search", 16)}<input type="text" name="${name}" value="${value}" placeholder="${placeholder}" /></div>`;
}

function iconBtn(iconName, badge, size = 17) {
  const dot = badge ? `<span class="dot">${badge}</span>` : "";
  return `<button type="button" class="icon-btn">${icon(iconName, size)}${dot}</button>`;
}

function topbar(title, subtitle, rightHtml = "") {
  return `
<div class="topbar">
  <div>
    <h1 class="page-title">${title}</h1>
    <div class="page-subtitle">${subtitle}</div>
  </div>
  <div class="topbar-actions">
    ${rightHtml}
  </div>
</div>`;
}

function pageShell({ docTitle, activeKey, counts, body, scripts = "" }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${docTitle} · Mother's Care AI Triage System</title>
<link rel="stylesheet" href="/css/style.css" />
</head>
<body>
<div class="app">
${sidebar(activeKey, counts)}
<main class="main">
${body}
</main>
</div>
<script src="/js/app.js"></script>
${scripts}
</body>
</html>
`;
}

module.exports = { avatar, initials, avatarColor, sidebar, topbar, searchBox, iconBtn, pageShell };
