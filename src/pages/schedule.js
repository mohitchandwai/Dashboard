const { icon } = require("../icons");
const { avatar } = require("../components");

function statCard(ic, tone, label, value, sub, subTone) {
  return `<div class="stat-card">
  <div class="stat-top"><div class="stat-icon tone-${tone}">${icon(ic,17)}</div></div>
  <div class="stat-label">${label}</div><div class="stat-value">${value}</div>
  <div class="stat-delta ${subTone}">${sub}</div>
</div>`;
}

function apptRow(a) {
  const statusTone = a.status==="Confirmed"?"confirmed":a.status==="Critical"?"critical":a.status==="Pending"?"pending":"scheduled";
  const modeBadge = a.mode==="In-Person"?"blue":a.mode==="Telehealth"?"blue":"grey";
  return `
<div class="list-item">
  ${avatar(a.patientName,"avatar-sm")}
  <div class="list-body" style="display:flex;gap:16px;align-items:center;">
    <div style="min-width:80px;">
      <div style="font-weight:700;font-size:13px;color:var(--ink-900);">${a.time}</div>
      <div style="font-size:11.5px;color:var(--ink-300);">${a.duration}</div>
    </div>
    <div style="flex:1;min-width:0;">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
        <span class="list-title">${a.patientName}</span>
        <span class="badge badge-${modeBadge}">${a.mode}</span>
      </div>
      <div class="list-sub">ID: ${a.patientId} · ${a.age} Y / ${a.gender}</div>
      <div class="list-sub">${a.desc}</div>
    </div>
    <span class="status-text s-${statusTone}">● ${a.status}</span>
    <a class="btn btn-outline btn-sm" href="/patients?id=${a.patientId}">View</a>
    <button class="kebab">${icon("more-vertical",15)}</button>
  </div>
</div>`;
}

function calCell(day, muted, active) {
  let style = "text-align:center;padding:7px 0;font-size:12.5px;";
  if (active) style += "background:var(--navy-900);color:#fff;border-radius:50%;font-weight:700;";
  else if (muted) style += "color:var(--ink-300);";
  return `<td style="${style}">${day}</td>`;
}

function upcomingItem(u) {
  return `<div class="list-item">
  <div style="width:3px;align-self:stretch;background:var(--gold-500);border-radius:3px;"></div>
  <div style="flex:1;">
    <div style="font-weight:700;font-size:12.5px;">${u.time} <span style="color:var(--ink-300);font-weight:500;">· ${u.duration}</span></div>
    <div style="display:flex;align-items:center;gap:7px;margin-top:4px;">
      <span class="list-title" style="font-size:12.8px;">${u.name}</span>
      <span class="badge badge-blue" style="font-size:10.5px;">${u.mode}</span>
    </div>
    <div class="list-sub">${u.desc}</div>
  </div>
</div>`;
}

function render({ db }) {
  const dash = db.getDashboard().schedule;
  const appts = db.getAppointments();

  const stats = [
    statCard("calendar","blue","Total<br/>Appointments",dash.totalAppointments,dash.totalDelta,"up"),
    statCard("users","gold","Booked",dash.booked,"83% of total","flat"),
    statCard("check-circle","green","Completed",dash.completed,"Till now","flat"),
    statCard("clock","orange","Pending",dash.pending,"Remaining today","warn"),
    statCard("x-circle","red","No Shows",dash.noShows,"8% of total","down"),
    statCard("clock","navy","Avg.<br/>Duration",`${dash.avgDuration} min`,dash.avgDurationDelta,"up"),
  ].join("");

  const rows = appts.map(apptRow).join("");

  const calRows = [
    [["26",true,false],["27",true,false],["28",true,false],["29",true,false],["30",true,false],["1",false,false],["2",false,false]],
    [["3",false,false],["4",false,false],["5",false,false],["6",false,false],["7",false,false],["8",false,false],["9",false,false]],
    [["10",false,false],["11",false,false],["12",false,false],["13",false,false],["14",false,false],["15",false,false],["16",false,false]],
    [["17",false,false],["18",false,false],["19",false,false],["20",false,false],["21",false,false],["22",false,false],["23",false,false]],
    [["24",false,true],["25",false,false],["26",false,false],["27",false,false],["28",false,false],["29",false,false],["30",false,false]],
    [["31",false,false],["1",true,false],["2",true,false],["3",true,false],["4",true,false],["5",true,false],["6",true,false]],
  ];
  let calHtml = `<table style="width:100%;"><thead><tr>${["SUN","MON","TUE","WED","THU","FRI","SAT"].map(d=>`<th style="font-size:10.5px;color:var(--ink-300);padding-bottom:8px;">${d}</th>`).join("")}</tr></thead><tbody>`;
  calRows.forEach(r => { calHtml += `<tr>${r.map(([d,m,a])=>calCell(d,m,a)).join("")}</tr>`; });
  calHtml += "</tbody></table>";

  const upcoming = dash.upcoming.map(upcomingItem).join("");
  const ds = dash.daySummary;

  return `
<div class="grid cols-6 row">${stats}</div>

<div class="layout-2col">
  <div class="card">
    <div class="card-head">
      <div style="display:flex;gap:8px;">
        <button class="btn btn-primary btn-sm">${icon("calendar",14)} Day View</button>
        <button class="btn btn-outline btn-sm">${icon("calendar",14)} Week View</button>
        <button class="btn btn-outline btn-sm">${icon("calendar",14)} Month View</button>
      </div>
      <span class="sort-chip">All Types ${icon("chevron-down",12)}</span>
    </div>
    <div>${rows}</div>
    <div class="card-foot-note" style="justify-content:space-between;">
      <span>Showing ${appts.length} of ${dash.totalAppointments} appointments</span>
      <a class="card-link" href="#">Load more</a>
    </div>
  </div>

  <div class="stack">
    <div class="card">
      <div class="card-head">
        <span class="card-title">May 2026</span>
        <div style="display:flex;gap:6px;">
          <button class="kebab">${icon("chevron-left",15)}</button>
          <button class="kebab">${icon("chevron-right",15)}</button>
        </div>
      </div>
      ${calHtml}
    </div>

    <div class="card">
      <div class="card-title" style="margin-bottom:14px;">Day Summary</div>
      <div class="field-row" style="padding:8px 0;"><span class="text-sm text-muted">First Appointment</span><span style="font-weight:700;">${ds.first}</span></div>
      <div class="field-row" style="padding:8px 0;"><span class="text-sm text-muted">Last Appointment</span><span style="font-weight:700;">${ds.last}</span></div>
      <div class="field-row" style="padding:8px 0;"><span class="text-sm text-muted">Total Duration</span><span style="font-weight:700;">${ds.totalDuration}</span></div>
      <div class="field-row" style="padding:8px 0;border-bottom:none;"><span class="text-sm text-muted">Break Time</span><span style="font-weight:700;">${ds.breakTime}</span></div>
    </div>

    <div class="card">
      <div class="card-head"><span class="card-title">Upcoming Appointments</span><a class="card-link" href="#">View all</a></div>
      ${upcoming}
    </div>

    <div class="card">
      <div class="card-title" style="margin-bottom:14px;">Quick Actions</div>
      <div class="qa-grid">
        <button class="btn btn-primary btn-block">${icon("calendar",15)} New Appointment</button>
        <button class="btn btn-gold btn-block">${icon("user-plus",15)} Add Walk-in</button>
        <button class="btn btn-outline btn-block">${icon("clock",15)} Manage Availability</button>
        <button class="btn btn-outline btn-block">${icon("lock",15)} Blocked Time</button>
      </div>
    </div>

    <div class="callout">
      <div class="callout-icon">${icon("brain",16)}</div>
      <div>
        <div class="callout-title">AI Scheduling Assistant</div>
        <div class="callout-text" style="font-size:12.8px;">You have a light schedule after 3 PM. Consider adding more appointments.</div>
        <button class="btn btn-primary btn-sm" style="margin-top:10px;">Optimize Now ${icon("arrow-up-right",13)}</button>
      </div>
    </div>
  </div>
</div>`;
}

module.exports = { render, scripts: () => "" };
