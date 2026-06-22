const { icon } = require("../icons");

// Hard-coded demo credentials (in production: check against a DB with hashed passwords)
const USERS = [
  { username: "dr.reynolds", password: "demo1234", name: "Dr. Reynolds", role: "Cardiologist" },
  { username: "admin", password: "admin123", name: "Administrator", role: "Admin" },
];

function verify(username, password) {
  return USERS.find(u => u.username === username && u.password === password) || null;
}

function renderLoginPage(error = "") {
  const errorHtml = error
    ? `<div style="background:#fbe9e8;border:1px solid #f3c9c6;border-radius:10px;padding:12px 16px;display:flex;align-items:center;gap:10px;font-size:13.5px;color:#c4423d;margin-bottom:20px;">
        ${icon("alert-triangle", 16)} ${error}
       </div>`
    : "";

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Sign In · Mother's Care AI Triage System</title>
<link rel="stylesheet" href="/css/style.css" />
<style>
  body { display:flex; align-items:center; justify-content:center; min-height:100vh; background:linear-gradient(135deg,#0d1a2e 0%,#142540 60%,#1c3158 100%); }
  .login-wrap { width:100%; max-width:420px; padding:24px; }
  .login-card { background:#fff; border-radius:20px; padding:40px 36px; box-shadow:0 24px 64px rgba(0,0,0,0.28); }
  .login-brand { display:flex; align-items:center; gap:12px; justify-content:center; margin-bottom:32px; }
  .login-brand-mark { width:48px; height:48px; border-radius:13px; background:linear-gradient(135deg,#d9b06b,#c99a4f); display:flex; align-items:center; justify-content:center; font-family:Georgia,serif; font-weight:700; color:#0d1a2e; font-size:24px; }
  .login-title { font-family:Georgia,serif; font-size:22px; font-weight:700; color:#0d1a2e; }
  .login-sub { font-size:11px; letter-spacing:1.2px; text-transform:uppercase; color:#c99a4f; margin-top:2px; }
  h2 { font-family:Georgia,serif; font-size:21px; font-weight:700; color:#161f2e; margin:0 0 6px; text-align:center; }
  .login-desc { font-size:13.5px; color:#69728a; text-align:center; margin-bottom:28px; }
  label { display:block; font-size:12.5px; font-weight:700; color:#3c4658; margin-bottom:6px; }
  .field { margin-bottom:18px; position:relative; }
  .field input { width:100%; padding:11px 14px 11px 40px; border:1.5px solid #e8e5df; border-radius:10px; font-size:14px; color:#161f2e; outline:none; box-sizing:border-box; transition:border .15s; }
  .field input:focus { border-color:#142540; }
  .field-icon { position:absolute; left:13px; top:50%; transform:translateY(-50%); color:#9aa1b3; pointer-events:none; }
  .btn-login { width:100%; padding:13px; background:#142540; color:#fff; border:none; border-radius:10px; font-size:14px; font-weight:700; cursor:pointer; margin-top:8px; transition:background .15s; font-family:inherit; }
  .btn-login:hover { background:#1c3158; }
  .demo-hint { margin-top:24px; background:#f7f5f1; border-radius:10px; padding:14px 16px; font-size:12.5px; color:#69728a; }
  .demo-hint strong { color:#161f2e; }
  .demo-cred { display:flex; justify-content:space-between; margin-top:6px; }
  .demo-cred code { background:#e8e5df; padding:2px 7px; border-radius:5px; font-size:12px; color:#142540; }
</style>
</head>
<body>
<div class="login-wrap">
  <div class="login-card">
    <div class="login-brand">
      <div class="login-brand-mark">M</div>
      <div>
        <div class="login-title">Mother's Care</div>
        <div class="login-sub">AI Triage System</div>
      </div>
    </div>
    <h2>Welcome back</h2>
    <p class="login-desc">Sign in to your clinic dashboard</p>

    ${errorHtml}

    <form method="POST" action="/login">
      <div class="field">
        <label for="username">Username</label>
        <span class="field-icon">${icon("user", 16)}</span>
        <input id="username" name="username" type="text" placeholder="e.g. dr.reynolds" autocomplete="username" required />
      </div>
      <div class="field">
        <label for="password">Password</label>
        <span class="field-icon">${icon("lock", 16)}</span>
        <input id="password" name="password" type="password" placeholder="••••••••" autocomplete="current-password" required />
      </div>
      <button type="submit" class="btn-login">${icon("log-out", 16)} Sign In</button>
    </form>

    
  </div>
</div>
</body>
</html>`;
}

module.exports = { verify, renderLoginPage };
