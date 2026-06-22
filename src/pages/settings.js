const { icon } = require("../icons");
const { avatar } = require("../components");

const SETTINGS_NAV = [
  ["settings","General","Account & system preferences",true],
  ["user","Profile","Personal information",false],
  ["users","Users & Roles","Manage team members",false],
  ["layers","Departments","Manage departments",false],
  ["sliders","AI & Triage Settings","Configure AI models and rules",false],
  ["bell","Notifications","Alert preferences",false],
  ["zap","Integrations","Connected systems",false],
  ["lock","Security","Password & access control",false],
  ["database","Data & Privacy","Data management",false],
  ["file-text","Audit Logs","System activity logs",false],
];

function fieldSelect(label, helpText, value, width=200) {
  return `<div class="field-row">
  <div><div class="field-label">${label}</div><div class="field-help">${helpText}</div></div>
  <div class="field-control"><select class="select" style="min-width:${width}px;"><option>${value}</option></select></div>
</div>`;
}
function fieldInput(label, helpText, value) {
  return `<div class="field-row">
  <div><div class="field-label">${label}</div><div class="field-help">${helpText}</div></div>
  <div class="field-control"><input class="input" value="${value}" style="min-width:200px;" /></div>
</div>`;
}
function fieldToggle(label, helpText, key, on) {
  return `<div class="field-row">
  <div><div class="field-label">${label}</div><div class="field-help">${helpText}</div></div>
  <div class="field-control">
    <form method="POST" action="/api/settings/toggle" style="display:inline;">
      <input type="hidden" name="key" value="${key}" />
      <button type="submit" class="switch${on?" on":""}" title="${on?"Disable":"Enable"} ${label}" style="border:none;cursor:pointer;"></button>
    </form>
  </div>
</div>`;
}
function statusRow(ic, label, online) {
  return `<div class="status-row">
  <span class="label">${icon(ic,15)} ${label}</span>
  <span class="state ${online?"green":"red"}">${online?"Operational":"Down"}</span>
</div>`;
}
function integRow(ic, label, connected) {
  return `<div class="status-row">
  <span class="label">${icon(ic,15)} ${label}</span>
  <span class="state ${connected?"green":"red"}"><span class="status-dot ${connected?"green":"red"}"></span>${connected?"Connected":"Disconnected"}</span>
</div>`;
}

function render({ db, flash }) {
  const s = db.getSettings();
  const p = s.profile;

  const navItems = SETTINGS_NAV.map(([ic, title, sub, active]) =>
    `<div class="settings-nav-item${active?" active":""}">
      ${icon(ic,17)}<div><div class="settings-nav-title">${title}</div><div class="settings-nav-sub">${sub}</div></div>
    </div>`
  ).join("");

  const systemStatus = s.systemStatus.map(r => statusRow(r.icon, r.label, r.online)).join("");
  const integrations = s.integrations.map(r => integRow(r.icon, r.label, r.connected)).join("");
  const activityLog = s.activityLog.map(a => `
<div class="list-item">
  <div class="list-icon tone-grey">${icon("refresh-cw",14)}</div>
  <div class="list-body"><div class="list-title" style="font-size:12.8px;">${a.title}</div><div class="list-sub">${a.who} • ${a.when}</div></div>
</div>`).join("");

  const flashHtml = flash ? `<div style="background:#e3f3e7;border:1px solid #bfe3cb;border-radius:10px;padding:10px 14px;margin-bottom:16px;font-size:13px;color:#1f8a4f;">${icon("check-circle",14)} ${flash}</div>` : "";

  return `
<div class="settings-shell">
  <div>
    <div class="settings-nav">${navItems}</div>
    <div class="help-card">
      ${icon("headphones",20)}
      <h4>Need Help?</h4>
      <p>Contact our support team for assistance.</p>
      <button class="btn btn-primary btn-block">Contact Support</button>
    </div>
  </div>

  <div class="card">
    <div class="card-head">
      <span class="card-title">General Settings</span>
      <button class="btn btn-primary btn-sm">Save Changes</button>
    </div>
    ${flashHtml}
    <div class="section-title">Account Basics</div>
    ${fieldInput("Clinic / Hospital Name","The name of your healthcare facility",s.clinicName)}
    ${fieldSelect("Timezone","Set the default timezone for the system",s.timezone,260)}
    ${fieldSelect("Date Format","Choose your preferred date format",s.dateFormat,240)}
    ${fieldSelect("Time Format","Choose your preferred time format",s.timeFormat,240)}
    ${fieldSelect("Language","Select your preferred language",s.language,200)}

    <div class="section-title">System Preferences</div>
    ${fieldToggle("Enable AI Recommendations","Allow AI to provide clinical recommendations","enableAiRecommendations",s.enableAiRecommendations)}
    ${fieldSelect("Auto-refresh Dashboard","Automatically refresh dashboard data",s.autoRefresh,220)}
    ${fieldToggle("Sound Alerts","Play sound for critical alerts and notifications","soundAlerts",s.soundAlerts)}
    ${fieldToggle("Compact View","Reduce spacing and show more data on screen","compactView",s.compactView)}
    ${fieldToggle("High Contrast Mode","Improve visibility for better accessibility","highContrast",s.highContrast)}

    <div class="section-title">Data Preferences</div>
    ${fieldSelect("Data Retention Period","How long patient data is stored in the system",s.dataRetention,200)}
    ${fieldSelect("Export Data Format","Choose the format for data exports",s.exportFormat,200)}
    ${fieldToggle("Anonymize Data","Automatically anonymize patient data in exports","anonymizeData",s.anonymizeData)}
  </div>

  <div class="stack">
    <div class="card">
      <div class="card-head"><span class="card-title" style="font-size:13.5px;">Profile Overview</span><a class="card-link" href="#">Edit Profile</a></div>
      <div style="display:flex;gap:12px;align-items:center;margin-bottom:14px;">
        ${avatar(p.name,"avatar-lg")}
        <div><div style="font-weight:700;">${p.name}</div><div class="text-sm text-muted">${p.role}</div><span class="badge badge-pending" style="margin-top:4px;">${p.badge}</span></div>
      </div>
      <div class="text-sm text-muted" style="display:flex;align-items:center;gap:8px;margin-bottom:7px;">${icon("mail",14)} ${p.email}</div>
      <div class="text-sm text-muted" style="display:flex;align-items:center;gap:8px;margin-bottom:7px;">${icon("phone",14)} ${p.phone}</div>
      <div class="text-sm text-muted" style="display:flex;align-items:center;gap:8px;">${icon("map-pin",14)} ${p.department}</div>
    </div>

    <div class="card">
      <div class="card-head"><span class="card-title" style="font-size:13.5px;">System Status</span><span class="badge badge-stable">● All Systems Operational</span></div>
      ${systemStatus}
      <div class="card-foot-note" style="justify-content:space-between;">
        <span>Last Sync: ${s.lastSync}</span>
        <a class="card-link" href="#">${icon("refresh-cw",12)} Sync Now</a>
      </div>
    </div>

    <div class="card">
      <div class="card-head"><span class="card-title" style="font-size:13.5px;">Integrations</span><a class="card-link" href="#">Manage</a></div>
      ${integrations}
    </div>

    <div class="card">
      <div class="card-head"><span class="card-title" style="font-size:13.5px;">Recent Activity</span><a class="card-link" href="#">View All</a></div>
      ${activityLog}
    </div>
  </div>
</div>`;
}

module.exports = { render, scripts: () => "" };
