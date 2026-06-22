const { icon } = require("../icons");
const { avatar } = require("../components");

function kpiBox(label, value, sub, subCls) {
  return `<div class="kpi-box">
  <div class="kpi-label">${label}</div>
  <div class="kpi-value">${value}</div>
  ${sub ? `<div class="kpi-delta ${subCls||""}">${sub}</div>` : ""}
</div>`;
}

function infoRow(label, value) {
  return `<div class="field-row" style="padding:10px 0;">
  <span class="text-sm text-muted">${label}</span>
  <span style="font-weight:600;font-size:13px;">${value}</span>
</div>`;
}

function timelineItem(t) {
  return `<div class="t-item"><div class="t-dot"></div>
  <div class="t-time">${t.time}</div>
  <div class="t-title">${t.title}</div>
  <div class="t-sub">${t.sub}</div>
</div>`;
}

function tab(label, id, active) {
  const style = active
    ? "color:var(--ink-900);border-bottom:2px solid var(--navy-900);font-weight:700;"
    : "color:var(--ink-500);";
  return `<span data-tab="${id}" style="padding-bottom:11px;font-size:13.5px;cursor:pointer;${style}">${label}</span>`;
}

function render({ db, patientId, activeTab = "overview" }) {
  const p = db.getPatientById(patientId);
  if (!p) {
    return `<div class="card" style="text-align:center;padding:60px;color:var(--ink-500);">
      ${icon("user",36)}<div style="margin-top:12px;">Patient not found.</div>
      <a href="/patients" class="btn btn-primary" style="margin-top:16px;">Back to Patients</a>
    </div>`;
  }

  const riskColor = p.riskLevel === "critical" ? "red" : p.riskLevel === "urgent" ? "orange" : "green";
  const symptoms = (p.symptoms || []).map(s => `<span class="tag">${s}</span>`).join(" ");
  const activity = (p.activity || []).map(timelineItem).join("");

  // ── Overview tab ──────────────────────────────────────────────────────────
  const overviewTab = `
<div style="display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-bottom:18px;">
  <div class="card">
    <div class="card-title" style="margin-bottom:14px;">Clinical Summary</div>
    ${infoRow("Chief Complaint", p.chiefComplaint)}
    ${infoRow("Primary Condition", p.conditionShort)}
    ${infoRow("Department", p.department)}
    ${infoRow("Assigned Doctor", p.doctor)}
    ${infoRow("Location", p.location)}
    ${infoRow("Registered", p.registeredAt)}
    ${infoRow("Status", `<span class="badge badge-${p.patientStatus==="Active"?"stable":"blue"}">${p.patientStatus}</span>`)}
  </div>
  <div class="card">
    <div class="card-title" style="margin-bottom:14px;">Contact Information</div>
    ${infoRow(icon("phone",14) + " Phone", p.phone || "—")}
    ${infoRow(icon("user",14) + " Age", `${p.age} years`)}
    ${infoRow(icon("user",14) + " Gender", p.gender === "F" ? "Female" : p.gender === "M" ? "Male" : "Other")}
    ${infoRow(icon("map-pin",14) + " Location", p.location)}
    <div style="margin-top:18px;display:flex;gap:10px;">
      <a href="/messages" class="btn btn-primary btn-sm">${icon("message-square",14)} Message Doctor</a>
      <a href="/schedule" class="btn btn-outline btn-sm">${icon("calendar",14)} Schedule</a>
    </div>
  </div>
</div>

<div style="display:grid;grid-template-columns:1fr 1fr;gap:18px;">
  <div class="card">
    <div class="card-title" style="margin-bottom:14px;">AI Risk Assessment</div>
    <div class="kpi-strip" style="margin-bottom:16px;">
      ${kpiBox("Risk Score", `<span style="color:var(--${riskColor});">${p.riskScore}/100</span>`, "", "")}
      ${kpiBox("AI Confidence", `${p.confidence || 0}%`, "", "")}
      ${kpiBox("Level", `<span style="color:var(--${riskColor});">${p.riskLevel.charAt(0).toUpperCase()+p.riskLevel.slice(1)}</span>`, "", "")}
    </div>
    <div style="font-size:12.5px;font-weight:700;color:var(--ink-700);margin-bottom:10px;">Extracted Symptoms</div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px;">${symptoms || '<span class="text-sm text-muted">AI analysis pending</span>'}</div>
    <div class="callout">
      <div class="callout-icon">${icon("brain",16)}</div>
      <div><div class="callout-title">AI Recommendation</div><div class="callout-text">${p.recommendationTitle}</div><div class="callout-note">${p.recommendationNote}</div></div>
    </div>
  </div>
  <div class="card">
    <div class="card-title" style="margin-bottom:14px;">Patient Timeline</div>
    <div class="timeline">${activity || '<div class="text-sm text-muted">No activity yet.</div>'}</div>
  </div>
</div>`;

  // ── AI Insights tab ────────────────────────────────────────────────────────
  const aiInsightsTab = `
<div class="card" style="margin-bottom:18px;">
  <div class="card-head"><span class="card-title">AI Pre-Diagnosis Report</span><span class="badge badge-${p.riskLevel}">${p.riskLevel.charAt(0).toUpperCase()+p.riskLevel.slice(1)} Priority</span></div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:20px;">
    ${kpiBox("ICD-10 Primary", "R07.9", "Chest pain, unspecified", "flat")}
    ${kpiBox("Risk Score", `<span style="font-size:22px;color:var(--${riskColor});">${p.riskScore}</span><span style="font-size:14px;color:var(--ink-300);">/100</span>`, "", "")}
    ${kpiBox("Confidence", `${p.confidence || 0}%`, p.confidence >= 90 ? "High confidence" : "Analysis pending", p.confidence >= 90 ? "up" : "flat")}
  </div>
  <div style="border:1px solid var(--line-soft);border-radius:12px;padding:16px;background:#f9f7f3;">
    <div style="font-size:12.5px;font-weight:700;color:var(--ink-700);margin-bottom:10px;">SNOMED-CT Aligned Terms</div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;">
      ${(p.symptoms||["Pending AI analysis"]).map(s=>`<span class="tag" style="font-family:monospace;font-size:12px;">${s}</span>`).join("")}
    </div>
  </div>
</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:18px;">
  <div class="card">
    <div class="card-title" style="margin-bottom:14px;">Medi-Sentinel Report</div>
    <div class="alert-card crit" style="margin-bottom:12px;">
      <div class="list-icon tone-red">${icon("alert-triangle",15)}</div>
      <div class="list-body"><div class="list-title">Immediate attention required</div><div class="list-sub">Risk score ${p.riskScore} — ${p.riskLevel} level patient</div></div>
    </div>
    <div style="font-size:13px;color:var(--ink-700);line-height:1.7;">
      Patient presents with <strong>${p.chiefComplaint}</strong>. AI voice triage has extracted key clinical indicators and flagged this case as <strong>${p.riskLevel}</strong> priority.
      ${p.riskLevel === "critical" ? " Immediate escalation and specialist review recommended." : p.riskLevel === "urgent" ? " Prompt clinical assessment advised within 15 minutes." : " Routine assessment recommended."}
    </div>
  </div>
  <div class="card">
    <div class="card-title" style="margin-bottom:14px;">Similar Cases (AI)</div>
    ${[
      ["MC-78241", "67 / F", "Chest pain + SOB", 89, "critical"],
      ["MC-78103", "71 / M", "Chest tightness", 84, "critical"],
      ["MC-77982", "63 / F", "Radiating arm pain", 91, "urgent"],
    ].map(([id,age,cc,conf,lvl]) => `
    <div class="list-item">
      <div class="score-pill ${lvl}" style="font-size:11px;flex-direction:row;gap:4px;padding:4px 9px;"><span>${lvl.charAt(0).toUpperCase()+lvl.slice(1)}</span></div>
      <div class="list-body"><div class="list-title">${id} • ${age}</div><div class="list-sub">${cc} • Conf: ${conf}%</div></div>
    </div>`).join("")}
  </div>
</div>`;

  // ── Documents tab ──────────────────────────────────────────────────────────
  const documentsTab = `
<div class="card">
  <div class="card-head"><span class="card-title">Documents & Reports</span><button class="btn btn-primary btn-sm">${icon("plus",14)} Upload</button></div>
  ${[
    [icon("activity",16), "ECG Report", "May 24, 2026", "PDF", "Ready"],
    [icon("file-text",16), "AI Pre-Diagnosis", "May 24, 2026", "PDF", "Ready"],
    [icon("file-text",16), "Lab Results", "May 23, 2026", "PDF", "Ready"],
    [icon("file-text",16), "Prescription History", "May 22, 2026", "PDF", "Archived"],
  ].map(([ic, name, date, type, status]) => `
  <div class="list-item">
    <div class="list-icon tone-blue">${ic}</div>
    <div class="list-body"><div class="list-title">${name}</div><div class="list-sub">${date} · ${type}</div></div>
    <span class="badge badge-${status==="Ready"?"stable":"grey"}">${status}</span>
    <button class="btn btn-outline btn-sm">${icon("download",13)} Download</button>
  </div>`).join("")}
</div>`;

  // ── History tab ────────────────────────────────────────────────────────────
  const historyTab = `
<div class="card">
  <div class="card-head"><span class="card-title">Visit History</span></div>
  ${[
    ["May 24, 2026", "10:10 AM", "Chest Pain Evaluation", "In-Person", "Dr. Reynolds", "In Progress"],
    ["Mar 12, 2026", "02:30 PM", "Cardiology Follow-up", "In-Person", "Dr. Reynolds", "Completed"],
    ["Jan 08, 2026", "09:00 AM", "Annual Physical", "In-Person", "Dr. Reynolds", "Completed"],
    ["Oct 15, 2025", "11:15 AM", "Hypertension Check", "Telehealth", "Dr. Kapoor", "Completed"],
  ].map(([date, time, desc, mode, doc, status]) => `
  <div class="list-item">
    <div style="min-width:110px;"><div style="font-weight:700;font-size:12.5px;">${date}</div><div class="text-sm text-muted">${time}</div></div>
    <div class="list-body">
      <div class="list-title">${desc}</div>
      <div class="list-sub">${doc} · <span class="badge badge-${mode==="Telehealth"?"blue":"grey"}" style="font-size:10px;">${mode}</span></div>
    </div>
    <span class="badge badge-${status==="Completed"?"stable":"pending"}">${status}</span>
  </div>`).join("")}
</div>`;

  const tabs = ["overview","history","ai-insights","documents"];
  const tabLabels = ["Overview","History","AI Insights","Documents"];
  const tabContent = { overview: overviewTab, history: historyTab, "ai-insights": aiInsightsTab, documents: documentsTab };
  const currentTab = tabs.includes(activeTab) ? activeTab : "overview";

  return `
<div style="display:flex;align-items:center;gap:12px;margin-bottom:20px;">
  <a href="/patients" class="btn btn-outline btn-sm">${icon("chevron-left",14)} Patients</a>
  <span style="color:var(--ink-300);">/</span>
  <span style="font-size:13.5px;font-weight:600;color:var(--ink-900);">${p.name}</span>
</div>

<div style="background:#fff;border:1px solid var(--line);border-radius:var(--radius-lg);box-shadow:var(--shadow-card);padding:24px 26px;margin-bottom:20px;">
  <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:16px;margin-bottom:20px;">
    <div style="display:flex;gap:16px;align-items:center;">
      ${avatar(p.name, "avatar-lg")}
      <div>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <h2 style="font-family:var(--font-display);font-size:22px;margin:0;">${p.name}</h2>
          <span class="badge badge-${p.riskLevel}">${p.riskLevel.charAt(0).toUpperCase()+p.riskLevel.slice(1)}</span>
        </div>
        <div class="text-sm text-muted" style="margin-top:4px;">ID: ${p.id} · ${p.age} years · ${p.gender==="F"?"Female":"Male"} · ${p.phone||"No phone"}</div>
        <div class="text-sm text-muted" style="margin-top:2px;">${p.department} · ${p.doctor}</div>
      </div>
    </div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;">
      <a href="/patient-queue?id=${p.id}" class="btn btn-primary">${icon("eye",15)} View in Queue</a>
      <a href="/messages" class="btn btn-gold">${icon("message-square",15)} Message</a>
      <form method="POST" action="/api/patient/${p.id}/escalate" style="display:inline;">
        <button type="submit" class="btn btn-danger-soft">${icon("arrow-up-right",15)} Escalate</button>
      </form>
    </div>
  </div>

  <div class="kpi-strip" style="margin-bottom:20px;">
    ${kpiBox("Risk Score", `<span style="color:var(--${riskColor});">${p.riskScore}/100</span>`, p.riskLevel.charAt(0).toUpperCase()+p.riskLevel.slice(1), "")}
    ${kpiBox("AI Confidence", `${p.confidence||0}%`, "", "")}
    ${kpiBox("Wait Time", p.waitMinutes ? `${p.waitMinutes} min` : "—", p.sinceTime ? `Since ${p.sinceTime}` : "", "")}
    ${kpiBox("Status", `<span class="badge badge-${p.patientStatus==="Active"?"stable":p.patientStatus==="Follow-up"?"blue":"grey"}">${p.patientStatus}</span>`, "", "")}
  </div>

  <div style="display:flex;gap:22px;border-bottom:1px solid var(--line-soft);margin-bottom:0;">
    ${tabs.map((t,i) => tab(tabLabels[i], t, t===currentTab)).join("")}
  </div>
</div>

<div id="tab-content">
  ${tabContent[currentTab]}
</div>

<script>
document.querySelectorAll('[data-tab]').forEach(function(btn){
  btn.addEventListener('click', function(){
    const t = this.dataset.tab;
    window.location.href = '/patients/${p.id}?tab=' + t;
  });
});
</script>`;
}

module.exports = { render };
