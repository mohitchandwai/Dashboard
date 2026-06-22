const { icon } = require("../icons");
const { avatar } = require("../components");

function statCard(iconName, tone, label, value, delta, deltaTone, topRight) {
  const tr = topRight ? `<span style="margin-left:auto;color:var(--ink-300)">${icon(topRight, 15)}</span>` : "";
  return `
<div class="stat-card">
  <div class="stat-top"><div class="stat-icon tone-${tone}">${icon(iconName, 17)}</div>${tr}</div>
  <div class="stat-label">${label}</div>
  <div class="stat-value">${value}</div>
  <div class="stat-delta ${deltaTone}">${delta}</div>
</div>`;
}

function queueRow(p) {
  const statusCls = p.riskLevel === "stable" ? "s-confirmed" : "s-waiting";
  return `
<tr class="row-${p.riskLevel}">
  <td><div class="cell-patient">${avatar(p.name, "avatar-sm")}<div><div class="cell-name">${p.name}</div><div class="cell-sub">${p.conditionShort}</div></div></div></td>
  <td>${p.age} / ${p.gender}</td>
  <td><div class="score-pill ${p.riskLevel}"><span class="num">${p.riskScore}</span><span class="lbl">${p.riskLevel}</span></div></td>
  <td><div>${p.confidence}%</div><div class="mini-bar"><span style="width:${p.confidence}%"></span></div></td>
  <td>${p.waitMinutes} min</td>
  <td><span class="status-text ${statusCls}">Waiting</span></td>
  <td><a class="btn btn-primary btn-sm" href="/patient-queue?id=${p.id}">Review</a></td>
</tr>`;
}

function alertCard(n) {
  const toneMap = { crit: "red", warn: "orange", info: "grey" };
  return `
<div class="alert-card ${n.tone}">
  <div class="list-icon tone-${toneMap[n.tone]}">${icon(n.icon, 15)}</div>
  <div class="list-body">
    <div class="list-title">${n.title}</div>
    <div class="list-sub">${n.shortSub}</div>
  </div>
  <div class="list-time">${n.time}</div>
</div>`;
}

function scheduleRow(a) {
  const modeTone = a.mode === "Telehealth" ? "blue" : (a.mode === "Follow-up" ? "grey" : "blue");
  const statusBadgeTone = a.status === "Critical" ? "critical" : (a.status === "Pending" ? "pending" : "blue");
  return `
<div class="list-item">
  ${avatar(a.patientName, "avatar-sm")}
  <div class="list-body" style="display:flex;gap:14px;align-items:center;">
    <div style="min-width:78px;">
      <div style="font-weight:700;font-size:12.8px;color:var(--ink-900);">${a.time}</div>
      <div style="font-size:11.5px;color:var(--ink-300);">${a.duration}</div>
    </div>
    <div style="flex:1;">
      <div class="list-title">${a.patientName}</div>
      <span class="badge badge-${statusBadgeTone}" style="margin-top:3px;">${a.mode}</span>
      <div class="list-sub" style="margin-top:3px;">${a.desc}</div>
    </div>
    <a class="btn btn-outline btn-sm" href="/schedule">View</a>
  </div>
</div>`;
}

function render({ db, counts }) {
  const dash = db.getDashboard();
  const ov = dash.overview;
  const queuePatients = db.getQueue().slice(0, 5);
  const schedule = db.getOverviewSchedule();
  const notifications = db.getNotifications().slice(0, 4);

  const stats = [
    statCard("users", "blue", "Total<br/>Patients", ov.totalPatients, ov.totalPatientsDelta, "up"),
    statCard("shield", "gold", "High Risk<br/>Cases Today", ov.highRiskToday, "View high risk →", "link"),
    statCard("alert-triangle", "red", "Emergency<br/>Cases Waiting", ov.emergencyWaiting, "Requires attention", "down", "chevron-right"),
    statCard("cpu", "navy", "AI Accuracy<br/>(This Week)", `${ov.aiAccuracyWeek}%`, ov.aiAccuracyDelta, "up"),
    statCard("clock", "gold", "Average<br/>Wait Time", `${ov.avgWaitTime} min`, ov.avgWaitDelta, "up"),
    statCard("activity", "navy", "Avg<br/>Consultation Time", `${ov.avgConsultTime} min`, "— No change", "flat"),
  ].join("");

  const rows = queuePatients.map(queueRow).join("");
  const alerts = notifications.map(alertCard).join("");
  const sched = schedule.map(scheduleRow).join("");

  const riskFactors = dash.riskFactors.map((r) => `
<div class="bar-row">
  <div class="bar-row-top"><span class="name">${r.name}</span><span class="pct">${r.pct}%</span></div>
  <div class="bar-track"><div class="bar-fill" style="width:${r.pct}%"></div></div>
</div>`).join("");

  const symptomTags = dash.symptomsTags.slice(0, 5).map((s) => `<span class="tag">${s}</span>`).join("");

  const chartData = JSON.stringify({
    labels: dash.performance.labels,
    thisWeek: dash.performance.thisWeek,
    lastWeek: dash.performance.lastWeek,
  });
  const kpis = dash.kpis;

  return `
<div class="grid cols-6 row">${stats}</div>

<div class="layout-2col row">
  <div class="card">
    <div class="card-head">
      <span class="card-title">Live Triage Queue</span>
      <a class="card-link" href="/patient-queue">View full queue ${icon("chevron-right", 13)}</a>
    </div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Patient</th><th>Age / Gender</th><th>Risk Score</th><th>AI Confidence</th><th>Wait Time</th><th>Status</th><th></th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <div class="card-foot-note" style="justify-content:space-between;">
      <span>${icon("refresh-cw", 13)} Queue last updated just now</span>
      <span>Sorted by AI Risk Score ${icon("chevron-down", 13)}</span>
    </div>
  </div>
  <div class="card">
    <div class="card-head">
      <span class="card-title">AI Alerts</span>
      <a class="card-link" href="/notifications">View all alerts</a>
    </div>
    ${alerts}
  </div>
</div>

<div class="grid cols-3 row" style="align-items:start;">
  <div class="card">
    <div class="card-head"><span class="card-title">Today's Schedule</span><a class="card-link" href="/schedule">View full schedule</a></div>
    ${sched}
  </div>
  <div class="card">
    <div class="card-head"><span class="card-title">AI Insights Summary</span><a class="card-link" href="/reports">View full report</a></div>
    <div style="font-size:12.5px;font-weight:700;color:var(--ink-700);margin-bottom:10px;">Top Extracted Symptoms</div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:22px;">${symptomTags}</div>
    <div style="font-size:12.5px;font-weight:700;color:var(--ink-700);margin-bottom:14px;">Most Common Risk Factors</div>
    ${riskFactors}
    <div class="callout" style="margin-top:20px;">
      <div class="callout-icon">${icon("brain", 16)}</div>
      <div>
        <div class="callout-title">AI Recommendation (Today)</div>
        <div class="callout-text">Increase ECG monitoring for chest pain patients.</div>
        <div class="callout-note">7 patients flagged</div>
      </div>
    </div>
  </div>
  <div class="card">
    <div class="card-head"><span class="card-title">Performance Overview (This Week)</span></div>
    <div style="display:flex;gap:16px;font-size:12px;color:var(--ink-500);margin-bottom:6px;">
      <span style="display:flex;align-items:center;gap:6px;"><span style="width:14px;height:2px;background:var(--navy-800);display:inline-block;"></span>This Week</span>
      <span style="display:flex;align-items:center;gap:6px;"><span style="width:14px;height:0;border-top:2px dashed var(--ink-300);display:inline-block;"></span>Last Week</span>
    </div>
    <div id="perf-chart"></div>
    <div class="kpi-strip" style="margin-top:16px;">
      <div class="kpi-box"><div class="kpi-label">AI vs Doctor<br/>Agreement Rate</div><div class="kpi-value">${kpis.agreementRate}%</div><div class="kpi-delta up">${kpis.agreementDelta}</div></div>
      <div class="kpi-box"><div class="kpi-label">Escalation<br/>Accuracy</div><div class="kpi-value">${kpis.escalationAccuracy}%</div><div class="kpi-delta up">${kpis.escalationDelta}</div></div>
      <div class="kpi-box"><div class="kpi-label">Time Saved<br/>by AI</div><div class="kpi-value">${kpis.timeSaved}</div><div class="kpi-delta up">${kpis.timeSavedDelta}</div></div>
    </div>
  </div>
</div>`;
}

function scripts(db) {
  const dash = db.getDashboard();
  const p = dash.performance;
  return `<script>
MC.renderLineChart('perf-chart', {
  labels: ${JSON.stringify(p.labels)},
  yMax: 100, yTicks: 4,
  yFormat: function(v){ return Math.round(v) + '%'; },
  series: [
    { name:'This Week', color:'#142540', area:true, data:${JSON.stringify(p.thisWeek)} },
    { name:'Last Week', color:'#9aa1b3', dashed:true, data:${JSON.stringify(p.lastWeek)} }
  ]
});
</script>`;
}

module.exports = { render, scripts };
