const { icon } = require("../icons");

function statCard(ic, tone, label, value, sub, subTone) {
  return `<div class="stat-card">
  <div class="stat-top"><div class="stat-icon tone-${tone}">${icon(ic,17)}</div></div>
  <div class="stat-label">${label}</div><div class="stat-value">${value}</div>
  <div class="stat-delta ${subTone}">${sub}</div>
</div>`;
}

function render({ db }) {
  const dash = db.getDashboard();
  const r = dash.reports;
  const rf = dash.riskFactors;
  const tags = dash.symptomsTags;

  const stats = [
    statCard("cpu","gold","AI Diagnostic<br/>Accuracy",`${r.aiDiagnosticAccuracy}%`,"↑ 2.1% vs last week","up"),
    statCard("arrow-up-right","blue","Escalation<br/>Accuracy",`${r.escalationAccuracy}%`,"↑ 2.7% vs last week","up"),
    statCard("check-circle","green","AI vs Doctor<br/>Agreement",`${r.agreementRate}%`,"↑ 3.4% vs last week","up"),
    statCard("clock","navy","Time Saved<br/>by AI",r.timeSaved,"↑ 18% vs last week","up"),
  ].join("");

  const riskFactors = rf.map(r=>`
<div class="bar-row">
  <div class="bar-row-top"><span class="name">${r.name}</span><span class="pct">${r.pct}%</span></div>
  <div class="bar-track"><div class="bar-fill" style="width:${r.pct}%"></div></div>
</div>`).join("");

  const symptomTags = tags.map(s=>`<span class="tag">${s}</span>`).join("");

  return `
<div class="grid" style="grid-template-columns:repeat(4,1fr);gap:18px;margin-bottom:18px;">${stats}</div>

<div class="layout-2col row">
  <div class="card">
    <div class="card-head"><span class="card-title">Performance Overview (Last 7 Days)</span></div>
    <div style="display:flex;gap:16px;font-size:12px;color:var(--ink-500);margin-bottom:6px;">
      <span style="display:flex;align-items:center;gap:6px;"><span style="width:14px;height:2px;background:var(--navy-800);display:inline-block;"></span>This Week</span>
      <span style="display:flex;align-items:center;gap:6px;"><span style="width:14px;height:0;border-top:2px dashed var(--ink-300);display:inline-block;"></span>Last Week</span>
    </div>
    <div id="report-perf-chart"></div>
  </div>
  <div class="card">
    <div class="card-head"><span class="card-title">Risk Level Trend</span></div>
    <div id="report-risk-chart"></div>
    <div style="display:flex;gap:14px;font-size:11.5px;color:var(--ink-500);margin-top:8px;">
      <span><span style="width:8px;height:8px;border-radius:50%;background:#c4423d;display:inline-block;margin-right:4px;"></span>Critical</span>
      <span><span style="width:8px;height:8px;border-radius:50%;background:#c0791e;display:inline-block;margin-right:4px;"></span>Urgent</span>
      <span><span style="width:8px;height:8px;border-radius:50%;background:#1f8a4f;display:inline-block;margin-right:4px;"></span>Stable</span>
    </div>
  </div>
</div>

<div class="grid cols-2" style="grid-template-columns:1fr 1fr;gap:18px;">
  <div class="card">
    <div class="card-head"><span class="card-title">Most Common Risk Factors</span></div>
    ${riskFactors}
  </div>
  <div class="card">
    <div class="card-head"><span class="card-title">Top Extracted Symptoms</span></div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;">${symptomTags}</div>
    <div class="callout" style="margin-top:20px;">
      <div class="callout-icon">${icon("brain",16)}</div>
      <div><div class="callout-title">AI Recommendation (Today)</div>
      <div class="callout-text">Increase ECG monitoring for chest pain patients.</div>
      <div class="callout-note">7 patients flagged</div></div>
    </div>
  </div>
</div>`;
}

function scripts(db) {
  const dash = db.getDashboard();
  const p = dash.performance;
  const rt = dash.patientsPage.riskTrend;
  return `<script>
MC.renderLineChart('report-perf-chart', {
  labels:${JSON.stringify(p.labels)}, yMax:100, yTicks:4,
  yFormat:function(v){return Math.round(v)+'%';},
  series:[
    {name:'This Week',color:'#142540',area:true,data:${JSON.stringify(p.thisWeek)}},
    {name:'Last Week',color:'#9aa1b3',dashed:true,data:${JSON.stringify(p.lastWeek)}}
  ]
});
MC.renderLineChart('report-risk-chart', {
  height:200,
  labels:${JSON.stringify(rt.labels)}, yMax:30, yTicks:3,
  series:[
    {name:'Critical',color:'#c4423d',data:${JSON.stringify(rt.critical)}},
    {name:'Urgent',color:'#c0791e',data:${JSON.stringify(rt.urgent)}},
    {name:'Stable',color:'#1f8a4f',data:${JSON.stringify(rt.stable)}}
  ]
});
</script>`;
}

module.exports = { render, scripts };
