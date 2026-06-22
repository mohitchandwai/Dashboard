const { icon } = require("../icons");
const { avatar } = require("../components");

const TL_ICONS = ["user-plus", "mic", "brain", "users"];

function scoreBox(iconName, tone, label, value, sub, subTone, isText) {
  const val = isText ? value : `${value} <span style="font-size:13px;font-weight:600;color:var(--ink-500);">Patients</span>`;
  return `
<div class="stat-card">
  <div class="stat-top"><div class="stat-icon tone-${tone}">${icon(iconName, 17)}</div></div>
  <div class="stat-label">${label}</div>
  <div class="stat-value">${isText ? value : val}</div>
  <div class="stat-delta ${subTone}">${sub}</div>
</div>`;
}

function tlMini(timeline) {
  if (!timeline || !timeline.length) return "";
  return `<div class="tl-mini">${timeline.map((t) =>
    `<div class="tl-step"><div class="tl-step-icon">${icon(t.icon, 13)}</div><div class="tl-step-time">${t.time}</div></div>`
  ).join("")}</div>`;
}

function queueRow(p, selected) {
  const selStyle = selected ? ' style="background:#f7f5f1;"' : "";
  return `
<tr class="row-${p.riskLevel}"${selStyle}>
  <td><div class="cell-patient">${avatar(p.name, "avatar-sm")}<div>
    <div class="cell-name">${p.name}</div>
    <div class="cell-sub">${p.conditionShort}, ${p.conditionSub}</div>
    <div class="cell-id">ID: ${p.id}</div>
  </div></div></td>
  <td>${p.age} / ${p.gender}</td>
  <td><div class="score-pill ${p.riskLevel}"><span class="num">${p.riskScore}</span><span class="lbl">${p.riskLevel}</span></div></td>
  <td><div>${p.confidence}%</div><div class="mini-bar"><span style="width:${p.confidence}%"></span></div></td>
  <td><div>${p.waitMinutes} min</div><div class="cell-sub">Since ${p.sinceTime}</div></td>
  <td>${tlMini(p.timeline)}</td>
  <td><span class="status-text s-waiting">Waiting</span></td>
  <td><div style="display:flex;align-items:center;gap:6px;">
    <a class="btn btn-primary btn-sm" href="/patient-queue?id=${p.id}">Review</a>
    <button class="kebab">${icon("more-vertical", 15)}</button>
  </div></td>
</tr>`;
}

function detailPanel(p) {
  const symptoms = p.symptoms.map((s) => `<span class="tag">${s}</span>`).join("");
  const sympExtra = p.symptomsExtra ? `<span class="tag">+${p.symptomsExtra} more</span>` : "";
  const timeline = (p.activity || []).map((t) => `
<div class="t-item"><div class="t-dot"></div>
  <div class="t-time">${t.time}</div>
  <div class="t-title">${t.title}</div>
  <div class="t-sub">${t.sub}</div>
</div>`).join("");

  return `
<div class="card" style="position:sticky;top:24px;">
  <div class="card-head">
    <span class="card-title">Patient Details</span>
    <a href="/patient-queue" style="color:var(--ink-300);font-size:18px;line-height:1;text-decoration:none;">×</a>
  </div>
  <div style="display:flex;gap:12px;align-items:flex-start;margin-bottom:14px;">
    ${avatar(p.name, "avatar-lg")}
    <div>
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
        <span style="font-weight:700;font-size:15px;">${p.name}</span>
        <span class="badge badge-${p.riskLevel}">${p.riskLevel.charAt(0).toUpperCase() + p.riskLevel.slice(1)}</span>
      </div>
      <div class="text-sm text-muted" style="margin-top:2px;">${p.age} years • ${p.gender === "F" ? "Female" : "Male"} • ID: ${p.id}</div>
    </div>
  </div>
  <div class="text-sm text-muted">Chief Complaint</div>
  <div style="font-weight:700;font-size:13.5px;margin-bottom:10px;">${p.chiefComplaint}</div>
  <div class="text-sm text-muted" style="margin-bottom:18px;">Registered: ${p.registeredAt}</div>

  <div style="border:1px solid var(--line-soft);border-radius:12px;padding:14px;margin-bottom:16px;">
    <div class="text-sm" style="font-weight:700;color:var(--ink-900);margin-bottom:12px;">AI Risk Assessment</div>
    <div style="display:flex;justify-content:space-between;">
      <div><div class="text-sm text-muted">Risk Score</div><div style="font-family:var(--font-display);font-size:21px;font-weight:700;color:var(--${p.riskLevel === "critical" ? "red" : p.riskLevel === "urgent" ? "orange" : "green"});">${p.riskScore}<span style="font-size:13px;color:var(--ink-300);">/100</span></div></div>
      <div><div class="text-sm text-muted">Level</div><div style="font-weight:700;margin-top:4px;color:var(--${p.riskLevel === "critical" ? "red" : p.riskLevel === "urgent" ? "orange" : "green"});">${p.riskLevel.charAt(0).toUpperCase() + p.riskLevel.slice(1)}</div></div>
      <div><div class="text-sm text-muted">AI Confidence</div><div style="font-weight:700;margin-top:4px;">${p.confidence}%</div><div class="mini-bar" style="width:54px;"><span style="width:${p.confidence}%"></span></div></div>
    </div>
  </div>

  <div class="text-sm" style="font-weight:700;color:var(--ink-900);margin-bottom:10px;">AI Extracted Symptoms</div>
  <div style="display:flex;flex-wrap:wrap;gap:7px;margin-bottom:18px;">${symptoms}${sympExtra}</div>

  <div class="callout" style="margin-bottom:18px;">
    <div class="callout-icon">${icon("brain", 16)}</div>
    <div><div class="callout-title">AI Recommendation</div><div class="callout-text">${p.recommendationTitle}</div><div class="callout-note">${p.recommendationNote}</div></div>
  </div>

  <div class="text-sm" style="font-weight:700;color:var(--ink-900);margin-bottom:12px;">Patient Timeline</div>
  <div class="timeline" style="margin-bottom:20px;">${timeline}</div>

  <div class="text-sm" style="font-weight:700;color:var(--ink-900);margin-bottom:10px;">Quick Actions</div>
  <div class="qa-grid">
    <a href="/messages" class="btn btn-primary btn-block">${icon("phone", 14)} Start Consultation</a>
    <button class="btn btn-gold btn-block">${icon("user-plus", 14)} Assign to Doctor</button>
    <form method="POST" action="/api/patient/${p.id}/escalate" style="display:contents;">
      <button class="btn btn-danger-soft btn-block">${icon("arrow-up-right", 14)} Escalate Priority</button>
    </form>
    <a href="/patients?id=${p.id}" class="btn btn-outline btn-block">${icon("file-text", 14)} View Full History</a>
  </div>
</div>`;
}

function render({ db, selectedId }) {
  const dash = db.getDashboard();
  const q = dash.queue;
  const queue = db.getQueue();
  const selected = selectedId ? db.getPatientById(selectedId) : queue[0];

  const critical = queue.filter((p) => p.riskLevel === "critical").length;
  const urgent = queue.filter((p) => p.riskLevel === "urgent").length;
  const stable = queue.filter((p) => p.riskLevel === "stable").length;

  const statBoxes = [
    scoreBox("alert-triangle", "red", "Critical", critical, "Needs immediate attention", "down", false),
    scoreBox("check-circle", "orange", "Urgent", urgent, "High priority", "warn", false),
    scoreBox("check-circle", "green", "Stable", stable, "Low priority", "flat", false),
    `<div class="stat-card"><div class="stat-top"><div class="stat-icon tone-navy">${icon("clock", 17)}</div></div><div class="stat-label">Avg Wait Time</div><div class="stat-value">${q.avgWaitTime} min</div><div class="stat-delta up">↓ 4 min from yesterday</div></div>`,
    `<div class="stat-card"><div class="stat-top"><div class="stat-icon tone-gold">${icon("cpu", 17)}</div></div><div class="stat-label">AI Accuracy</div><div class="stat-value">${q.aiAccuracy}%</div><div class="stat-delta up">↑ 2.1% this week</div></div>`,
  ].join("");

  const rows = queue.map((p) => queueRow(p, selected && p.id === selected.id)).join("");
  const legend = TL_ICONS.map((ic, i) => `<span>${icon(ic, 13)} ${ ["Registered","Voice Analysis","AI Assessment","Doctor Queue"][i]}</span>`).join("");
  const qdLegend = [
    ["#c4423d", "Critical", critical, Math.round(critical/queue.length*100)],
    ["#c0791e", "Urgent", urgent, Math.round(urgent/queue.length*100)],
    ["#1f8a4f", "Stable", stable, Math.round(stable/queue.length*100)],
  ].map(([c, l, n, pct]) =>
    `<div class="legend-row"><span class="legend-dot" style="background:${c}"></span><span class="legend-label">${l}</span><span class="legend-value">${n} (${pct}%)</span></div>`
  ).join("");

  return `
<div class="layout-2col row" style="align-items:start;">
  <div>
    <div class="grid" style="grid-template-columns:repeat(5,1fr);gap:18px;margin-bottom:18px;">${statBoxes}</div>
    <div class="card">
      <div class="card-head">
        <span class="card-title">Queue (${queue.length} Patients)</span>
        <span class="sort-chip">Sorted by AI Risk Score ${icon("chevron-down", 13)}</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Patient</th><th>Age / Gender</th><th>AI Risk Score</th><th>AI Confidence</th><th>Wait Time</th><th>Timeline</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <div class="card-foot-note" style="justify-content:space-between;">
        <div class="tl-legend">${legend}</div>
        <span style="display:flex;align-items:center;gap:8px;">
          <span id="rt-stats" class="text-sm text-muted"></span>
          <span id="rt-countdown" style="display:flex;align-items:center;gap:5px;color:var(--ink-300);">${icon("refresh-cw",12)} Auto-refresh in 10s</span>
        </span>
      </div>
    </div>

    <div class="grid cols-3" style="margin-top:18px;align-items:start;">
      <div class="card">
        <div class="card-head"><span class="card-title">Queue Distribution</span></div>
        <div class="chart-flex">
          <div id="queue-donut"></div>
          <div class="legend-col">${qdLegend}
            <div class="legend-row" style="margin-top:10px;padding-top:10px;border-top:1px solid var(--line-soft);">
              <span class="legend-label" style="font-weight:700;color:var(--ink-900);">Total</span>
              <span class="legend-value">${queue.length} (100%)</span>
            </div>
          </div>
        </div>
      </div>
      <div class="card">
        <div class="card-head"><span class="card-title">Wait Time Trend</span><span class="tag" style="background:#fff;">Today ${icon("chevron-down", 12)}</span></div>
        <div class="chart-row-flex">
          <div id="wait-trend-chart" style="flex:1;"></div>
          <div class="chart-big-num"><div class="num">${q.avgWaitTime} min</div><div class="lbl">Average Wait</div></div>
        </div>
      </div>
      <div class="card">
        <div class="card-head"><span class="card-title">AI Triage Performance</span></div>
        <div class="kpi-strip" style="grid-template-columns:1fr 1fr;gap:10px;">
          <div class="kpi-box"><div class="kpi-label">Risk Prediction</div><div class="kpi-value">${q.riskPrediction}%</div><div class="kpi-delta up">${q.riskPredictionDelta}</div></div>
          <div class="kpi-box"><div class="kpi-label">Escalation Accuracy</div><div class="kpi-value">${q.escalationAccuracy}%</div><div class="kpi-delta up">${q.escalationAccuracyDelta}</div></div>
          <div class="kpi-box"><div class="kpi-label">AI vs Doctor Agreement</div><div class="kpi-value">${q.agreementRate}%</div><div class="kpi-delta up">${q.agreementRateDelta}</div></div>
        </div>
        <a class="card-link" href="/reports" style="margin-top:16px;display:inline-flex;">View full performance report ${icon("chevron-right", 13)}</a>
      </div>
    </div>
  </div>

  ${selected ? detailPanel(selected) : ""}
</div>`;
}

function scripts(db) {
  const q = db.getDashboard().queue;
  const queue = db.getQueue();
  const c = queue.filter((p) => p.riskLevel === "critical").length;
  const u = queue.filter((p) => p.riskLevel === "urgent").length;
  const s = queue.filter((p) => p.riskLevel === "stable").length;
  return `<script>
MC.renderDonut('queue-donut', [
  {label:'Critical', value:${c}, color:'#c4423d'},
  {label:'Urgent', value:${u}, color:'#c0791e'},
  {label:'Stable', value:${s}, color:'#1f8a4f'}
], {size:124, thickness:18, centerValue:'${queue.length}', centerLabel:'Total'});
MC.renderLineChart('wait-trend-chart', {
  width:240, height:150,
  labels: ${JSON.stringify(q.waitTimeTrend.labels)},
  yMax: 30, yTicks: 3,
  series: [{ name:'Wait', color:'#c99a4f', area:true, data:${JSON.stringify(q.waitTimeTrend.data)} }]
});
</script>`;
}

module.exports = { render, scripts };
