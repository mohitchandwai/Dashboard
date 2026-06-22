const { icon } = require("../icons");
const { pageShell, topbar, iconBtn } = require("../components");

function field(label, name, type = "text", placeholder = "", required = true, hint = "") {
  const req = required ? "required" : "";
  return `
<div style="margin-bottom:20px;">
  <label style="display:block;font-size:12.5px;font-weight:700;color:var(--ink-700);margin-bottom:6px;">${label}${required ? ' <span style="color:var(--red);">*</span>' : ""}</label>
  <input name="${name}" type="${type}" placeholder="${placeholder}" ${req}
    style="width:100%;padding:10px 14px;border:1.5px solid var(--line);border-radius:10px;font-size:13.5px;color:var(--ink-900);outline:none;box-sizing:border-box;"
    onfocus="this.style.borderColor='var(--navy-800)'" onblur="this.style.borderColor='var(--line)'" />
  ${hint ? `<div style="font-size:11.5px;color:var(--ink-300);margin-top:4px;">${hint}</div>` : ""}
</div>`;
}

function selectField(label, name, options, required = true) {
  const req = required ? "required" : "";
  const opts = options.map(o => `<option value="${o}">${o}</option>`).join("");
  return `
<div style="margin-bottom:20px;">
  <label style="display:block;font-size:12.5px;font-weight:700;color:var(--ink-700);margin-bottom:6px;">${label}${required ? ' <span style="color:var(--red);">*</span>' : ""}</label>
  <select name="${name}" ${req} class="select" style="width:100%;min-width:unset;padding:10px 30px 10px 12px;">
    <option value="">Select…</option>${opts}
  </select>
</div>`;
}

function textareaField(label, name, placeholder = "", required = false) {
  const req = required ? "required" : "";
  return `
<div style="margin-bottom:20px;">
  <label style="display:block;font-size:12.5px;font-weight:700;color:var(--ink-700);margin-bottom:6px;">${label}${required ? ' <span style="color:var(--red);">*</span>' : ""}</label>
  <textarea name="${name}" placeholder="${placeholder}" ${req} rows="3"
    style="width:100%;padding:10px 14px;border:1.5px solid var(--line);border-radius:10px;font-size:13.5px;color:var(--ink-900);outline:none;resize:vertical;font-family:inherit;box-sizing:border-box;"></textarea>
</div>`;
}

function section(title, content) {
  return `
<div style="margin-bottom:28px;">
  <div style="font-size:14px;font-weight:700;color:var(--ink-900);padding-bottom:10px;border-bottom:1px solid var(--line-soft);margin-bottom:20px;">${title}</div>
  ${content}
</div>`;
}

function twoCol(a, b) {
  return `<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">${a}${b}</div>`;
}

function render({ db, flash, errors = {} }) {
  const errorBanner = errors._global
    ? `<div style="background:#fbe9e8;border:1px solid #f3c9c6;border-radius:10px;padding:12px 16px;display:flex;align-items:center;gap:10px;font-size:13.5px;color:var(--red);margin-bottom:20px;">${icon("alert-triangle",16)} ${errors._global}</div>`
    : "";

  const body = `
<div style="max-width:820px;">
  <div style="display:flex;align-items:center;gap:12px;margin-bottom:24px;">
    <a href="/patients" class="btn btn-outline btn-sm">${icon("chevron-left",14)} Back to Patients</a>
  </div>

  ${errorBanner}

  <div style="display:grid;grid-template-columns:1fr 320px;gap:20px;align-items:start;">
    <form method="POST" action="/api/patients/new">
      ${section("Personal Information",
        twoCol(
          field("Full Name", "name", "text", "e.g. Sarah Martinez"),
          field("Date of Birth", "dob", "date", "", true)
        ) +
        twoCol(
          selectField("Gender", "gender", ["Male","Female","Other"]),
          field("Phone Number", "phone", "tel", "+91 98765 43210")
        ) +
        field("Email Address", "email", "email", "patient@email.com", false)
      )}

      ${section("Visit Information",
        twoCol(
          selectField("Visit Type", "visitType", ["Walk-in","Emergency","Scheduled","Follow-up"]),
          selectField("Department", "department", ["Cardiology","Internal Medicine","Neurology","Endocrinology","Emergency"])
        ) +
        twoCol(
          selectField("Assigned Doctor", "doctor", ["Dr. Reynolds","Dr. Patel","Dr. Sharma","Dr. Mehta","Dr. Kapoor"]),
          selectField("Priority", "priority", ["Stable","Urgent","Critical"])
        ) +
        textareaField("Chief Complaint", "chiefComplaint", "Describe the patient's primary concern...", true)
      )}

      ${section("Medical History (Optional)",
        textareaField("Known Conditions", "knownConditions", "e.g. Hypertension, Diabetes...") +
        textareaField("Current Medications", "medications", "e.g. Metformin 500mg daily...") +
        field("Allergies", "allergies", "text", "e.g. Penicillin, Aspirin", false)
      )}

      <div style="display:flex;gap:12px;padding-top:8px;">
        <button type="submit" class="btn btn-primary" style="flex:1;">${icon("user-plus",15)} Register Patient</button>
        <a href="/patients" class="btn btn-outline" style="flex:0 0 auto;">Cancel</a>
      </div>
    </form>

    <div class="stack">
      <div class="card">
        <div class="card-title" style="margin-bottom:14px;">Walk-in Triage Flow</div>
        <div class="timeline">
          <div class="t-item"><div class="t-dot" style="background:var(--gold-500);"></div>
            <div class="t-time">Step 1</div><div class="t-title">Register Patient</div>
            <div class="t-sub">Fill in the form — takes under 2 minutes</div></div>
          <div class="t-item"><div class="t-dot"></div>
            <div class="t-time">Step 2</div><div class="t-title">AI Voice Triage</div>
            <div class="t-sub">Patient describes symptoms; AI extracts clinical terms</div></div>
          <div class="t-item"><div class="t-dot"></div>
            <div class="t-time">Step 3</div><div class="t-title">AI Risk Score</div>
            <div class="t-sub">Instant risk score (0–100) with confidence %</div></div>
          <div class="t-item"><div class="t-dot"></div>
            <div class="t-time">Step 4</div><div class="t-title">Doctor Queue</div>
            <div class="t-sub">Pre-coded AI report waiting before patient enters</div></div>
        </div>
      </div>

      <div class="callout">
        <div class="callout-icon">${icon("brain",16)}</div>
        <div>
          <div class="callout-title">AI Triage</div>
          <div class="callout-text" style="font-size:12.8px;">After registration, Mother's Care AI will automatically begin voice analysis and generate a pre-consultation risk report for the assigned doctor.</div>
        </div>
      </div>

      <div class="card">
        <div class="card-title" style="margin-bottom:12px;">Today's Stats</div>
        <div class="status-row"><span class="label">Patients registered</span><span style="font-weight:700;">128</span></div>
        <div class="status-row"><span class="label">Avg. registration time</span><span style="font-weight:700;">1m 48s</span></div>
        <div class="status-row"><span class="label">Queue size</span><span style="font-weight:700;">5</span></div>
        <div class="status-row" style="border-bottom:none;"><span class="label">Avg. wait time</span><span style="font-weight:700;">18 min</span></div>
      </div>
    </div>
  </div>
</div>`;

  return body;
}

// Build a new patient record from form data
function buildPatient(body, existingCount) {
  const errors = {};
  if (!body.name || body.name.trim().length < 2) errors.name = "Full name is required";
  if (!body.dob) errors.dob = "Date of birth is required";
  if (!body.gender) errors.gender = "Gender is required";
  if (!body.chiefComplaint || body.chiefComplaint.trim().length < 3) errors.chiefComplaint = "Chief complaint is required";
  if (Object.keys(errors).length) return { errors };

  const dob = new Date(body.dob);
  const age = Math.floor((Date.now() - dob) / (1000 * 60 * 60 * 24 * 365.25));
  const id = `MC-${78460 + existingCount}`;
  const riskMap = { Critical: 80, Urgent: 55, Stable: 25 };
  const riskLevel = (body.priority || "Stable").toLowerCase();
  const riskScore = riskMap[body.priority] || 25;

  const now = new Date();
  const timeStr = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

  return {
    patient: {
      id,
      name: body.name.trim(),
      age,
      gender: body.gender === "Female" ? "F" : body.gender === "Male" ? "M" : "O",
      riskScore,
      riskLevel,
      confidence: 0, // AI not run yet
      conditionShort: body.chiefComplaint.trim().slice(0, 30),
      conditionSub: "",
      chiefComplaint: body.chiefComplaint.trim(),
      symptoms: [],
      symptomsExtra: 0,
      doctor: body.doctor || "Dr. Reynolds",
      department: body.department || "General",
      status: "Waiting",
      patientStatus: "Active",
      waitMinutes: 0,
      sinceTime: timeStr,
      registeredAt: `${timeStr}, May 24, 2026`,
      lastVisit: "May 24, 2026",
      lastVisitTime: timeStr,
      phone: body.phone || "",
      location: "Registration Desk",
      inQueue: true,
      timeline: [{ time: timeStr, icon: "user-plus" }],
      activity: [{ time: timeStr, title: "Registered", sub: "Patient check-in completed" }],
      recommendationTitle: "AI analysis in progress",
      recommendationNote: "Voice triage starting shortly",
    }
  };
}

module.exports = { render, buildPatient };
