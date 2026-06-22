const { icon } = require("../icons");

function statCard(ic, tone, label, value) {
  return `<div class="stat-card">
  <div class="stat-top"><div class="stat-icon tone-${tone}">${icon(ic,17)}</div></div>
  <div class="stat-label">${label}</div><div class="stat-value">${value}</div>
</div>`;
}

function notifCard(n) {
  const toneMap = { crit:"red", warn:"orange", info:"grey" };
  const dot = n.unread
    ? `<span style="width:7px;height:7px;border-radius:50%;background:var(--gold-500);flex-shrink:0;margin-top:6px;"></span>`
    : `<span style="width:7px;display:inline-block;"></span>`;
  return `
<div class="alert-card ${n.tone}" style="align-items:center;">
  ${dot}
  <div class="list-icon tone-${toneMap[n.tone]}">${icon(n.icon,15)}</div>
  <div class="list-body">
    <div class="list-title">${n.title}</div>
    <div class="list-sub">${n.sub}</div>
  </div>
  <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px;flex-shrink:0;">
    <span class="list-time">${n.time}</span>
    ${n.unread ? `<form method="POST" action="/api/notifications/${n.id}/read" style="display:inline;">
      <button type="submit" class="btn btn-outline btn-sm" style="font-size:11px;padding:5px 9px;">Mark read</button>
    </form>` : ""}
  </div>
</div>`;
}

function render({ db }) {
  const notifs = db.getNotifications();
  const today = notifs.filter(n => n.day === "today");
  const yesterday = notifs.filter(n => n.day === "yesterday");
  const unread = notifs.filter(n => n.unread).length;
  const critical = notifs.filter(n => n.tone === "crit").length;
  const needsAttn = notifs.filter(n => n.tone === "warn").length;

  const stats = [
    statCard("bell","gold","Unread",unread),
    statCard("alert-triangle","red","Critical",critical),
    statCard("clock","orange","Needs Attention",needsAttn),
    statCard("calendar","navy","Today",today.length),
  ].join("");

  return `
<div class="grid" style="grid-template-columns:repeat(4,1fr);gap:18px;margin-bottom:18px;">${stats}</div>

<div class="card" style="margin-bottom:18px;">
  <div class="card-head">
    <span class="card-title">Today</span>
    ${unread > 0 ? `<form method="POST" action="/api/notifications/mark-all-read" style="display:inline;">
      <button type="submit" class="btn btn-outline btn-sm">Mark all as read</button>
    </form>` : `<span class="badge badge-stable">All read</span>`}
  </div>
  ${today.map(notifCard).join("")}
</div>

<div class="card">
  <div class="card-head"><span class="card-title">Yesterday</span></div>
  ${yesterday.map(notifCard).join("")}
</div>`;
}

module.exports = { render, scripts: () => "" };
