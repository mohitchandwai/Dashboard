const { icon } = require("../icons");
const { avatar } = require("../components");

function statCard(iconName, tone, label, value, sub, subTone) {
  return `<div class="stat-card">
  <div class="stat-top"><div class="stat-icon tone-${tone}">${icon(iconName,17)}</div></div>
  <div class="stat-label">${label}</div>
  <div class="stat-value">${value}</div>
  <div class="stat-delta ${subTone}">${sub}</div>
</div>`;
}

function filterChip(label) {
  return `<select class="select"><option>${label}</option></select>`;
}

function patientRow(p, selected) {
  const sel = selected ? ' style="background:#f7f5f1;"' : "";
  const statusDot = (p.patientStatus === "Active") ? "green" : "blue";
  return `
<tr class="row-${p.riskLevel}"${sel}>
  <td><div class="cell-patient">${avatar(p.name,"avatar-sm")}<div>
    <div class="cell-name">${p.name}</div>
    <div class="cell-id">ID: ${p.id}</div>
  </div></div></td>
  <td>${p.age} / ${p.gender}</td>
  <td><span class="score-pill ${p.riskLevel}" style="flex-direction:row;gap:6px;padding:5px 11px;">
    <span class="lbl" style="text-transform:capitalize;font-size:11px;">${p.riskLevel}</span>
    <span class="num" style="font-size:13px;">${p.riskScore}</span>
  </span></td>
  <td>${p.lastVisit}<div class="cell-id">${p.lastVisitTime}</div></td>
  <td>${p.conditionShort}<div class="cell-sub">${p.conditionSub}</div></td>
  <td>${p.doctor}<div class="cell-sub">${p.department}</div></td>
  <td><span class="status-dot ${statusDot}"></span><span style="font-weight:600;">${p.patientStatus}</span></td>
  <td><a href="/patients?id=${p.id}" class="kebab">${icon("more-vertical",15)}</a></td>
</tr>`;
}

function detailPanel(p) {
  const activity = (p.activity||[]).map(t=>`
<div class="t-item"><div class="t-dot"></div>
  <div class="t-time">${t.time}</div>
  <div class="t-title">${t.title}</div>
  <div class="t-sub">${t.sub}</div>
</div>`).join("");
  const riskColor = p.riskLevel==="critical"?"red":p.riskLevel==="urgent"?"orange":"green";
  return `
<div class="card" style="position:sticky;top:24px;">
  <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:14px;">
    <div style="display:flex;gap:12px;">
      ${avatar(p.name,"avatar-lg")}
      <div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span style="font-weight:700;font-size:15px;">${p.name}</span>
          <span class="badge badge-${p.riskLevel}">${p.riskLevel.charAt(0).toUpperCase()+p.riskLevel.slice(1)}</span>
        </div>
        <div class="text-sm text-muted">ID: ${p.id} • ${p.age} years • ${p.gender==="F"?"Female":"Male"}</div>
        <div class="text-sm text-muted">${p.phone}</div>
      </div>
    </div>
    <a href="/patients" style="color:var(--ink-300);font-size:18px;text-decoration:none;">×</a>
  </div>

  <div style="display:flex;gap:18px;border-bottom:1px solid var(--line-soft);margin-bottom:16px;font-size:12.8px;font-weight:600;color:var(--ink-500);">
    <span style="color:var(--ink-900);border-bottom:2px solid var(--navy-900);padding-bottom:9px;">Overview</span>
    <span style="padding-bottom:9px;">History</span>
    <span style="padding-bottom:9px;">AI Insights</span>
    <span style="padding-bottom:9px;">Documents</span>
  </div>

  <div class="kpi-strip" style="margin-bottom:16px;">
    <div class="kpi-box"><div class="kpi-label">AI Risk Score</div><div class="kpi-value" style="color:var(--${riskColor});">${p.riskScore}/100</div></div>
    <div class="kpi-box"><div class="kpi-label">AI Confidence</div><div class="kpi-value">${p.confidence}%</div></div>
    <div class="kpi-box"><div class="kpi-label">Risk Level</div><div class="kpi-value" style="color:var(--${riskColor});font-size:15px;">${p.riskLevel.charAt(0).toUpperCase()+p.riskLevel.slice(1)}</div></div>
  </div>

  <div class="field-row" style="padding:10px 0;">
    <div><div class="text-sm text-muted">Primary Condition</div><div style="font-weight:700;font-size:12.8px;">${p.conditionShort}<br/>${p.conditionSub}</div></div>
    <div style="text-align:right;"><div class="text-sm text-muted">Registered On</div><div style="font-weight:700;font-size:12.8px;">${p.lastVisit}<br/>${p.lastVisitTime}</div></div>
  </div>

  <div class="callout" style="margin:16px 0;">
    <div class="callout-icon">${icon("brain",16)}</div>
    <div><div class="callout-title">AI Recommendation</div><div class="callout-text">${p.recommendationTitle}</div><div class="callout-note">${p.recommendationNote}</div></div>
  </div>

  <div class="text-sm" style="font-weight:700;color:var(--ink-900);margin-bottom:10px;">Assigned Doctor</div>
  <div style="display:flex;align-items:center;gap:10px;margin-bottom:18px;">
    ${avatar(p.doctor,"avatar-sm")}
    <div style="flex:1;"><div style="font-weight:700;font-size:13px;">${p.doctor}</div><div class="text-sm text-muted">${p.department}</div></div>
    <button class="btn btn-outline btn-sm">View Profile</button>
  </div>

  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
    <span class="text-sm" style="font-weight:700;color:var(--ink-900);">Recent Activity</span>
    <a class="card-link" href="#">View all</a>
  </div>
  <div class="timeline" style="margin-bottom:20px;">${activity}</div>

  <div style="display:flex;gap:10px;">
    <a href="/patients?id=${p.id}" class="btn btn-primary btn-block">View Full Profile</a>
    <a href="/messages" class="btn btn-gold btn-block">Start Consultation</a>
  </div>
</div>`;
}

function render({ db, selectedId, search }) {
  const dash = db.getDashboard().patientsPage;
  const all = db.getPatients();
  const filtered = search
    ? all.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.id.includes(search))
    : all;
  const selected = selectedId ? db.getPatientById(selectedId) : null;

  const stats = [
    statCard("users","blue","Total<br/>Patients","1,284","↑ 12% from last month","up"),
    statCard("user-plus","gold","New This<br/>Week","48","↑ 8% from last week","up"),
    statCard("shield","orange","High Risk<br/>Patients",dash.highRiskPatients,"Needs close monitoring","warn"),
    statCard("calendar","navy","Follow-ups<br/>Due",dash.followupsDue,"Due in next 7 days","flat"),
    statCard("activity","navy","Avg.<br/>Consultations",dash.avgConsultations,"Per patient","flat"),
  ].join("");

  const rows = filtered.map(p => patientRow(p, selected && p.id === selected.id)).join("");
  const dist = dash.distribution;
  const total = dist.critical + dist.urgent + dist.stable;

  const pdLegend = [
    ["#c4423d","Critical",dist.critical,Math.round(dist.critical/total*100)],
    ["#c0791e","Urgent",dist.urgent,Math.round(dist.urgent/total*100)],
    ["#1f8a4f","Stable",dist.stable,Math.round(dist.stable/total*100)],
  ].map(([c,l,n,pct])=>
    `<div class="legend-row"><span class="legend-dot" style="background:${c}"></span><span class="legend-label">${l}</span><span class="legend-value">${n.toLocaleString()} (${pct}%)</span></div>`
  ).join("");

  const fu = dash.followups;

  return `
<div class="grid" style="grid-template-columns:repeat(5,1fr);gap:18px;margin-bottom:18px;">${stats}</div>

<div class="layout-2col" style="align-items:start;">
  <div>
    <div class="card" style="margin-bottom:18px;">
      <form method="GET" action="/patients">
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between;">
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            ${filterChip("All Status")}${filterChip("All Risk Levels")}${filterChip("All Conditions")}${filterChip("All Doctors")}
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            <div class="search-box" style="min-width:220px;">${icon("search",16)}<input type="text" name="q" value="${search||""}" placeholder="Search by name, ID..." /></div>
            <button type="submit" class="btn btn-primary btn-sm">Search</button>
            ${search ? `<a href="/patients" class="btn btn-outline btn-sm">Clear</a>` : ""}
          </div>
        </div>
      </form>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table>
          <thead><tr><th>Patient</th><th>Age / Gender</th><th>Risk Level</th><th>Last Visit</th><th>Primary Condition</th><th>Assigned Doctor</th><th>Status</th><th></th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <div class="card-foot-note" style="justify-content:space-between;">
        <span>Showing ${filtered.length} of ${all.length} patients${search?` for "${search}"`:""}</span>
        <div style="display:flex;align-items:center;gap:6px;">
          <span style="background:var(--navy-900);color:#fff;width:24px;height:24px;border-radius:7px;display:flex;align-items:center;justify-content:center;font-weight:700;">1</span>
        </div>
      </div>
    </div>

    <div class="grid cols-3" style="margin-top:18px;align-items:start;">
      <div class="card">
        <div class="card-head"><span class="card-title">Patient Distribution</span></div>
        <div class="chart-flex">
          <div id="patients-donut"></div>
          <div class="legend-col">${pdLegend}</div>
        </div>
      </div>
      <div class="card">
        <div class="card-head">
          <span class="card-title">Risk Level Trend</span>
          <div style="display:flex;gap:6px;">
            <button class="btn btn-primary btn-sm" style="padding:6px 10px;font-size:11.5px;">This Week</button>
            <button class="btn btn-outline btn-sm" style="padding:6px 10px;font-size:11.5px;">This Month</button>
          </div>
        </div>
        <div id="risk-trend-chart"></div>
        <div style="display:flex;gap:14px;font-size:11.5px;color:var(--ink-500);margin-top:8px;">
          <span><span style="width:8px;height:8px;border-radius:50%;background:#c4423d;display:inline-block;margin-right:4px;"></span>Critical</span>
          <span><span style="width:8px;height:8px;border-radius:50%;background:#c0791e;display:inline-block;margin-right:4px;"></span>Urgent</span>
          <span><span style="width:8px;height:8px;border-radius:50%;background:#1f8a4f;display:inline-block;margin-right:4px;"></span>Stable</span>
        </div>
      </div>
      <div class="card">
        <div class="card-head"><span class="card-title">Follow-up Summary</span></div>
        <div class="status-row"><span class="label">${icon("calendar",14)} Due Today</span><span style="font-weight:700;">${fu.dueToday}</span></div>
        <div class="status-row"><span class="label">${icon("calendar",14)} Due This Week</span><span style="font-weight:700;">${fu.dueThisWeek}</span></div>
        <div class="status-row"><span class="label">${icon("alert-triangle",14)} Overdue</span><span style="font-weight:700;color:var(--red);">${fu.overdue}</span></div>
        <a class="btn btn-primary btn-block" href="/schedule" style="margin-top:14px;">View All Follow-ups ${icon("arrow-up-right",13)}</a>
      </div>
    </div>
  </div>

  ${selected ? detailPanel(selected) : `<div class="card" style="display:flex;align-items:center;justify-content:center;min-height:300px;color:var(--ink-300);">
    <div style="text-align:center;">${icon("user",32)}<div style="margin-top:12px;font-size:14px;">Select a patient to view details</div></div>
  </div>`}
</div>`;
}

function scripts(db) {
  const dash = db.getDashboard().patientsPage;
  const dist = dash.distribution;
  const rt = dash.riskTrend;
  return `<script>
MC.renderDonut('patients-donut', [
  {label:'Critical', value:${dist.critical}, color:'#c4423d'},
  {label:'Urgent', value:${dist.urgent}, color:'#c0791e'},
  {label:'Stable', value:${dist.stable}, color:'#1f8a4f'}
], {size:124, thickness:18, centerValue:'1,284', centerSize:18, centerLabel:'Total'});
MC.renderLineChart('risk-trend-chart', {
  height:170,
  labels: ${JSON.stringify(rt.labels)},
  yMax:30, yTicks:3,
  series:[
    {name:'Critical',color:'#c4423d',data:${JSON.stringify(rt.critical)}},
    {name:'Urgent',color:'#c0791e',data:${JSON.stringify(rt.urgent)}},
    {name:'Stable',color:'#1f8a4f',data:${JSON.stringify(rt.stable)}}
  ]
});
</script>`;
}

module.exports = { render, scripts };
