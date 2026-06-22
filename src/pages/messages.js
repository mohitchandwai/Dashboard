const { icon } = require("../icons");
const { avatar } = require("../components");

const AVATAR_GRADIENTS = [
  ["#5b7bd6","#3a55a8"],["#4fb286","#2f8b63"],["#d68a4f","#b5672e"],
  ["#b15bd6","#7e3aa8"],["#5bb6c9","#2f8ba0"],["#d65b7e","#a83a55"],
];
function groupAvatar(iconName, bg) {
  return `<div class="avatar avatar-sm" style="background:${bg};">${icon(iconName,15)}</div>`;
}
const GROUP_BADS = {
  "users": ["#5b7bd6","#3a55a8"], "activity": ["#5bb6c9","#2f8ba0"],
  "file-text": ["#d6a85b","#ae7e2f"],
};

function statCard(ic, tone, label, value, sub, subTone) {
  return `<div class="stat-card">
  <div class="stat-top"><div class="stat-icon tone-${tone}">${icon(ic,17)}</div></div>
  <div class="stat-label">${label}</div><div class="stat-value">${value}</div>
  <div class="stat-delta ${subTone}">${sub}</div>
</div>`;
}

function threadItem(t, activeId) {
  const isActive = t.id === activeId;
  const cls = ["thread-item", isActive?"active":"", t.unread?"unread":""].filter(Boolean).join(" ");
  const dot = t.unread ? `<span style="position:absolute;right:14px;top:14px;background:var(--red);color:#fff;font-size:10px;font-weight:700;min-width:17px;height:17px;border-radius:99px;display:flex;align-items:center;justify-content:center;">${t.unread}</span>` : "";
  const av = t.isGroup
    ? groupAvatar(t.groupIcon, `linear-gradient(135deg,${GROUP_BADS[t.groupIcon]?.[0]||"#666"},${GROUP_BADS[t.groupIcon]?.[1]||"#444"})`)
    : avatar(t.name, "avatar-sm");
  const badge = t.badge ? `<span class="badge badge-critical" style="font-size:9.5px;margin-left:4px;">${t.badge}</span>` : "";
  return `
<a class="${cls}" href="/messages?t=${t.id}" style="text-decoration:none;display:flex;gap:10px;padding:13px 14px;border-bottom:1px solid var(--line-soft);position:relative;${isActive?"background:#f7f5f1;":""}${t.unread?"border-left:3px solid var(--red);":""}">
  ${av}
  <div style="flex:1;min-width:0;">
    <div class="thread-top-row"><span class="thread-name">${t.name}</span><span class="thread-time">${t.lastTime}</span></div>
    <div class="thread-snippet">${t.snippet}${badge}</div>
    ${t.patientId ? `<div class="thread-patient">Patient: ${t.patientId}</div>` : `<div class="thread-patient">${t.role||""}</div>`}
  </div>
  ${dot}
</a>`;
}

function msgBubble(msg) {
  const isMe = msg.sender === "me";
  const av = isMe ? "" : avatar("Amanda Chen","avatar-sm");
  return `
<div class="msg-row${isMe?" me":""}">
  ${av}
  <div>
    <div class="msg-bubble">${msg.text.replace(/\n/g,"<br/><br/>")}</div>
    <div class="msg-time">${msg.time}${isMe?" ✓":""}</div>
  </div>
</div>`;
}

function patientContextPanel(p, db) {
  if (!p) return `<div class="context-panel"><div class="text-sm text-muted" style="padding-top:24px;">No patient context for this thread.</div></div>`;
  const activity = (p.activity||[]).slice(0,4).map(t=>`
<div class="t-item"><div class="t-dot"></div>
  <div class="t-time">${t.time}</div>
  <div class="t-title">${t.title}</div>
  <div class="t-sub">${t.sub}</div>
</div>`).join("");
  const riskColor = p.riskLevel==="critical"?"red":p.riskLevel==="urgent"?"orange":"green";
  return `
<div class="context-panel">
  <div class="card-head" style="margin-bottom:14px;">
    <span class="card-title">Patient Context</span>
    <a class="card-link" href="/patients?id=${p.id}">View Full Profile</a>
  </div>
  <div style="display:flex;gap:12px;align-items:center;margin-bottom:16px;">
    ${avatar(p.name,"avatar-lg")}
    <div>
      <div style="font-weight:700;display:flex;align-items:center;gap:7px;">${p.name}<span class="badge badge-${p.riskLevel}" style="font-size:10px;">${p.riskLevel.charAt(0).toUpperCase()+p.riskLevel.slice(1)}</span></div>
      <div class="text-sm text-muted">${p.age} Years • ${p.gender==="F"?"Female":"Male"} • ID: ${p.id}</div>
    </div>
  </div>
  <div class="kpi-strip" style="margin-bottom:16px;">
    <div class="kpi-box"><div class="kpi-label">Risk Score</div><div class="kpi-value" style="color:var(--${riskColor});">${p.riskScore}/100</div><div class="kpi-delta ${p.riskLevel==="stable"?"up":"down"}" style="color:var(--${riskColor});">${p.riskLevel.charAt(0).toUpperCase()+p.riskLevel.slice(1)}</div></div>
    <div class="kpi-box"><div class="kpi-label">AI Confidence</div><div class="kpi-value">${p.confidence}%</div></div>
    <div class="kpi-box"><div class="kpi-label">Wait Time</div><div class="kpi-value">${p.waitMinutes||"—"} min</div>${p.sinceTime?`<div class="text-sm text-muted" style="font-size:10px;">Since ${p.sinceTime}</div>`:""}</div>
  </div>
  <div class="field-row" style="padding:8px 0;"><div><div class="text-sm text-muted">Primary Condition</div><div style="font-weight:700;font-size:12.8px;">${p.chiefComplaint}</div></div></div>
  <div class="field-row" style="padding:8px 0;"><div><div class="text-sm text-muted">Location</div><div style="font-weight:700;font-size:12.8px;">${p.location}</div></div></div>
  <div class="field-row" style="padding:8px 0;border-bottom:none;"><div><div class="text-sm text-muted">Attending</div><div style="font-weight:700;font-size:12.8px;">${p.doctor}</div></div></div>
  <div class="callout" style="margin:16px 0;">
    <div class="callout-icon">${icon("brain",16)}</div>
    <div><div class="callout-title">AI Recommendation</div><div class="callout-text">${p.recommendationTitle}</div><div class="callout-note">${p.recommendationNote}</div></div>
  </div>
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
    <span class="card-title" style="font-size:13px;">Recent Activity</span>
    <a class="card-link" href="/patients?id=${p.id}">View Timeline</a>
  </div>
  <div class="timeline" style="margin-bottom:18px;">${activity}</div>
  <div class="card-title" style="font-size:13px;margin-bottom:10px;">Quick Actions</div>
  <div class="qa-grid">
    <a href="/patients?id=${p.id}" class="btn btn-outline btn-block">${icon("user",14)} View Patient</a>
    <a href="/patient-queue?id=${p.id}" class="btn btn-gold btn-block">${icon("phone",14)} Start Consultation</a>
    <form method="POST" action="/api/patient/${p.id}/escalate" style="display:contents;">
      <button class="btn btn-danger-soft btn-block">${icon("arrow-up-right",14)} Escalate Priority</button>
    </form>
    <button class="btn btn-outline btn-block">${icon("file-text",14)} Add Note</button>
  </div>
</div>`;
}

function render({ db, activeThreadId, flash }) {
  const dash = db.getDashboard().messages;
  const threads = db.getThreads();
  const activeThread = db.getThreadById(activeThreadId) || threads[0];
  const contextPatient = activeThread?.patientId ? db.getPatientById(activeThread.patientId) : null;

  const stats = [
    statCard("alert-triangle","red","Critical<br/>Conversations",dash.criticalConversations,"Requires immediate response","down"),
    statCard("mail","gold","Unread<br/>Messages",dash.unreadMessages,"Across all conversations","flat"),
    statCard("message-square","blue","Active<br/>Conversations",dash.activeConversations,"Currently in progress","flat"),
    statCard("clock","green","Avg. Response<br/>Time",`${dash.avgResponseTime} min`,dash.avgResponseDelta,"up"),
    statCard("send","navy","Messages Sent<br/>Today",dash.messagesSentToday,dash.messagesSentDelta,"up"),
  ].join("");

  const threadListHtml = threads.map(t => threadItem(t, activeThread?.id)).join("");
  const messages = (activeThread?.messages || []).map(msgBubble).join("");
  const isGroup = activeThread?.isGroup;
  const av = isGroup
    ? groupAvatar(activeThread.groupIcon, `linear-gradient(135deg,${GROUP_BADS[activeThread.groupIcon]?.[0]||"#666"},${GROUP_BADS[activeThread.groupIcon]?.[1]||"#444"})`)
    : avatar(activeThread?.name || "", "avatar-sm");

  const contextPatientCard = activeThread?.patientId ? `
<div class="chat-context-card">
  <div>
    <div style="font-weight:700;font-size:13px;">Patient: ${contextPatient?.name||activeThread.patientId} • ${contextPatient?.age||""} / ${contextPatient?.gender||""} • ID: ${activeThread.patientId}</div>
    <div class="text-sm text-muted" style="margin-top:2px;">${contextPatient?.chiefComplaint||""}</div>
  </div>
  ${contextPatient ? `<div style="text-align:right;flex-shrink:0;"><div class="text-sm text-muted">Risk Score</div><div style="font-weight:700;color:var(--${contextPatient.riskLevel==="critical"?"red":contextPatient.riskLevel==="urgent"?"orange":"green"});">${contextPatient.riskScore}/100 <span style="font-size:11px;">(${contextPatient.riskLevel.charAt(0).toUpperCase()+contextPatient.riskLevel.slice(1)})</span></div></div>` : ""}
  <a class="btn btn-outline btn-sm" href="/patients?id=${activeThread.patientId}" style="flex-shrink:0;background:#fff;">View Patient ${icon("arrow-up-right",13)}</a>
</div>` : "";

  const flashHtml = flash ? `<div style="background:#e3f3e7;border:1px solid #bfe3cb;border-radius:10px;padding:10px 14px;margin:8px 16px 0;font-size:13px;color:#1f8a4f;">${icon("check-circle",14)} ${flash}</div>` : "";

  return `
<div class="grid" style="grid-template-columns:repeat(5,1fr);gap:18px;margin-bottom:18px;">${stats}</div>

<div class="messages-shell">
  <div class="thread-list">
    <div class="thread-tabs">
      <span class="thread-tab active">All</span>
      <span class="thread-tab">Direct</span>
      <span class="thread-tab">Groups</span>
    </div>
    <div class="thread-items">${threadListHtml}</div>
    <div class="thread-foot">
      <button class="btn btn-primary btn-block">${icon("plus",15)} New Message</button>
    </div>
  </div>

  <div class="chat-area">
    <div class="chat-head">
      <div class="chat-head-info">
        ${av}
        <div>
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-weight:700;font-size:13.5px;">${activeThread?.name||""}</span>
            ${activeThread?.badge ? `<span class="badge badge-critical" style="font-size:10px;">${activeThread.badge}</span>` : ""}
          </div>
          <div class="text-sm text-muted">${activeThread?.role||""} ${activeThread?.onDuty ? '• <span style="color:var(--green);">On Duty</span>' : ""}</div>
        </div>
      </div>
      <div class="chat-head-actions">
        <button class="icon-btn">${icon("phone",16)}</button>
        <button class="icon-btn">${icon("video",16)}</button>
        <button class="icon-btn">${icon("more-horizontal",16)}</button>
      </div>
    </div>
    ${contextPatientCard}
    ${flashHtml}
    <div class="chat-body">${messages}</div>
    ${activeThread?.pinned ? `<div class="chat-pin-note">${icon("map-pin",12)} You pinned this conversation • ${activeThread.messages?.at(-1)?.time||""}</div>` : ""}
    <form method="POST" action="/api/messages/${activeThread?.id}/send" class="chat-input-row">
      <input class="chat-input" type="text" name="text" placeholder="Type your message..." autocomplete="off" required />
      <button type="button" class="icon-btn">${icon("paperclip",16)}</button>
      <button type="button" class="icon-btn">${icon("smile",16)}</button>
      <button type="button" class="icon-btn">${icon("calendar",16)}</button>
      <button type="submit" class="icon-btn" style="background:var(--navy-900);color:#fff;border-color:var(--navy-900);">${icon("send",16)}</button>
    </form>
  </div>

  ${patientContextPanel(contextPatient, db)}
</div>`;
}

module.exports = { render, scripts: () => "" };
