export function getAdminHTML() {
return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Admin — JewishMugshots.com</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet">
<style>
:root{
  --bg:#0a0a0a;--bg-card:#131313;--bg-el:#1c1c1c;--bg-input:#0f0f0f;
  --border:#242424;--border-h:#363636;
  --red:#c41e3a;--red-h:#a0182f;--red-dim:rgba(196,30,58,.12);
  --gold:#d4a017;--gold-dim:rgba(212,160,23,.15);
  --text:#f0f0f0;--text2:#9a9a9a;--text3:#555;
  --ok:#22c55e;--ok-dim:rgba(34,197,94,.12);
  --err:#ef4444;--err-dim:rgba(239,68,68,.12);
  --warn:#f59e0b;--info:#3b82f6;
  --r:8px;--rs:4px;--rl:12px;
  --sh:0 4px 32px rgba(0,0,0,.55);--sh-s:0 2px 8px rgba(0,0,0,.4);
  --tr:.18s ease;--font:'Inter',system-ui,sans-serif;--mono:'JetBrains Mono',monospace;
  --sidebar:220px;
}
*{margin:0;padding:0;box-sizing:border-box}
body{background:var(--bg);color:var(--text);font-family:var(--font);min-height:100vh}
a{color:inherit;text-decoration:none}
button{cursor:pointer;font-family:inherit;border:none;outline:none}
input,select,textarea{font-family:inherit;outline:none}

/* ── Login page ────────────────────────────────────────────────── */
#login-page{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:1rem}
.login-box{background:var(--bg-card);border:1px solid var(--border);border-radius:var(--rl);
           padding:2rem;width:100%;max-width:360px}
.login-logo{font-size:1.1rem;font-weight:700;text-align:center;margin-bottom:1.75rem}
.login-logo em{color:var(--gold);font-style:normal}
.login-err{background:var(--err-dim);border:1px solid var(--err);color:var(--err);
           font-size:.82rem;padding:.6rem .9rem;border-radius:var(--rs);margin-bottom:1rem;display:none}
.form-label{font-size:.78rem;color:var(--text2);display:block;margin-bottom:.35rem}
.form-input{width:100%;background:var(--bg-input);border:1px solid var(--border);border-radius:var(--rs);
            color:var(--text);font-size:.9rem;padding:.6rem .75rem;transition:border var(--tr)}
.form-input:focus{border-color:var(--red)}
.form-group{margin-bottom:1rem}
.btn-primary{width:100%;background:var(--red);color:#fff;font-size:.9rem;font-weight:600;
             padding:.7rem;border-radius:var(--rs);transition:background var(--tr);margin-top:.5rem}
.btn-primary:hover{background:var(--red-h)}
.btn-primary:disabled{opacity:.5;cursor:not-allowed}

/* ── Admin layout ──────────────────────────────────────────────── */
#admin-layout{display:none;min-height:100vh}
.sidebar{width:var(--sidebar);position:fixed;top:0;left:0;bottom:0;
         background:var(--bg-card);border-right:1px solid var(--border);
         display:flex;flex-direction:column;z-index:50;overflow-y:auto}
.sb-logo{padding:1.25rem 1rem 1rem;font-size:1rem;font-weight:700;border-bottom:1px solid var(--border);
         display:flex;align-items:center;gap:.5rem}
.sb-logo em{color:var(--gold);font-style:normal}
.sb-nav{flex:1;padding:.6rem .5rem}
.sb-link{display:flex;align-items:center;gap:.6rem;padding:.55rem .75rem;border-radius:var(--rs);
         font-size:.85rem;color:var(--text2);transition:all var(--tr);cursor:pointer;user-select:none;
         border:1px solid transparent}
.sb-link:hover{background:var(--bg-el);color:var(--text)}
.sb-link.active{background:var(--red-dim);color:var(--text);border-color:rgba(196,30,58,.2)}
.sb-link svg{opacity:.7;flex-shrink:0}
.sb-section{font-size:.68rem;color:var(--text3);text-transform:uppercase;letter-spacing:.07em;
            padding:.75rem .75rem .3rem;margin-top:.25rem}
.sb-bottom{padding:.75rem .5rem;border-top:1px solid var(--border)}
.sb-user{display:flex;align-items:center;gap:.6rem;padding:.5rem .75rem}
.sb-user .avatar{width:28px;height:28px;border-radius:50%;background:var(--red-dim);border:1px solid rgba(196,30,58,.3);
                  display:flex;align-items:center;justify-content:center;font-size:.7rem;font-weight:700;color:var(--red);flex-shrink:0}
.sb-user .uinfo{flex:1;overflow:hidden}
.sb-user .uname{font-size:.82rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sb-user .urole{font-size:.7rem;color:var(--text3)}
.logout-btn{width:100%;background:transparent;color:var(--text3);font-size:.8rem;text-align:left;
            padding:.45rem .75rem;border-radius:var(--rs);transition:all var(--tr);margin-top:.25rem}
.logout-btn:hover{background:var(--err-dim);color:var(--err)}

.main-content{margin-left:var(--sidebar);padding:1.5rem;min-height:100vh}
.top-bar{display:flex;align-items:center;justify-content:space-between;margin-bottom:1.5rem;flex-wrap:wrap;gap:.75rem}
.page-title{font-size:1.3rem;font-weight:700}
.page-sub{font-size:.82rem;color:var(--text2);margin-top:.15rem}
.top-actions{display:flex;gap:.5rem}

/* ── Sections ──────────────────────────────────────────────────── */
.section{display:none}
.section.active{display:block}

/* ── Stat cards ────────────────────────────────────────────────── */
.stat-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:.85rem;margin-bottom:1.5rem}
.stat-card{background:var(--bg-card);border:1px solid var(--border);border-radius:var(--r);padding:1rem 1.1rem}
.stat-card .s-label{font-size:.72rem;color:var(--text3);text-transform:uppercase;letter-spacing:.06em;margin-bottom:.4rem}
.stat-card .s-val{font-size:1.8rem;font-weight:700;line-height:1}
.stat-card .s-sub{font-size:.75rem;color:var(--text2);margin-top:.3rem}
.stat-card.red-accent{border-color:rgba(196,30,58,.2);background:linear-gradient(135deg,var(--bg-card),var(--red-dim))}
.stat-card .s-val.red{color:var(--red)}

/* ── Recent activity ───────────────────────────────────────────── */
.widget{background:var(--bg-card);border:1px solid var(--border);border-radius:var(--r);overflow:hidden;margin-bottom:1rem}
.widget-head{padding:.75rem 1rem;border-bottom:1px solid var(--border);font-size:.85rem;font-weight:600;
             display:flex;align-items:center;justify-content:space-between}
.widget-head .wh-action{font-size:.78rem;color:var(--text2);font-weight:400;cursor:pointer}
.widget-head .wh-action:hover{color:var(--text)}

/* ── Table ─────────────────────────────────────────────────────── */
.tbl-wrap{overflow-x:auto}
table{width:100%;border-collapse:collapse;font-size:.83rem}
thead th{background:var(--bg-el);padding:.6rem .85rem;text-align:left;font-size:.72rem;
         color:var(--text3);text-transform:uppercase;letter-spacing:.05em;white-space:nowrap;
         border-bottom:1px solid var(--border)}
tbody tr{border-bottom:1px solid var(--border);transition:background var(--tr)}
tbody tr:hover{background:var(--bg-el)}
tbody tr:last-child{border-bottom:none}
td{padding:.6rem .85rem;vertical-align:middle}
.td-name{font-weight:600;max-width:200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.td-mono{font-family:var(--mono);font-size:.78rem;color:var(--gold)}
.td-muted{color:var(--text2);font-size:.8rem}
.td-actions{display:flex;gap:.35rem;white-space:nowrap}
.tbl-empty{text-align:center;padding:2.5rem;color:var(--text3)}

/* ── Badges ────────────────────────────────────────────────────── */
.badge{display:inline-block;font-size:.7rem;font-weight:600;padding:.15rem .5rem;border-radius:3px;white-space:nowrap}
.badge-pub{background:var(--ok-dim);color:var(--ok);border:1px solid rgba(34,197,94,.2)}
.badge-draft{background:var(--gold-dim);color:var(--gold);border:1px solid rgba(212,160,23,.2)}
.badge-role-super{background:var(--red-dim);color:var(--red);border:1px solid rgba(196,30,58,.2)}
.badge-role{background:var(--bg-el);color:var(--text2);border:1px solid var(--border)}

/* ── Buttons ───────────────────────────────────────────────────── */
.btn{font-size:.82rem;font-weight:500;padding:.4rem .85rem;border-radius:var(--rs);transition:all var(--tr)}
.btn-sm{padding:.3rem .65rem;font-size:.78rem}
.btn-add{background:var(--red);color:#fff}.btn-add:hover{background:var(--red-h)}
.btn-edit{background:var(--bg-el);border:1px solid var(--border);color:var(--text2)}.btn-edit:hover{color:var(--text);border-color:var(--border-h)}
.btn-del{background:var(--err-dim);border:1px solid rgba(239,68,68,.2);color:var(--err)}.btn-del:hover{background:rgba(239,68,68,.2)}
.btn-ghost{background:transparent;border:1px solid var(--border);color:var(--text2)}.btn-ghost:hover{color:var(--text);border-color:var(--border-h)}
.btn-success{background:var(--ok-dim);border:1px solid rgba(34,197,94,.2);color:var(--ok)}.btn-success:hover{background:rgba(34,197,94,.2)}

/* ── Toolbar ───────────────────────────────────────────────────── */
.toolbar{display:flex;gap:.6rem;align-items:center;padding:.75rem;background:var(--bg-card);
         border:1px solid var(--border);border-radius:var(--r);margin-bottom:.85rem;flex-wrap:wrap}
.toolbar-search{flex:1;min-width:180px;position:relative}
.toolbar-search svg{position:absolute;left:.6rem;top:50%;transform:translateY(-50%);opacity:.35;pointer-events:none}
.toolbar-search input{width:100%;background:var(--bg-input);border:1px solid var(--border);border-radius:var(--rs);
                       color:var(--text);font-size:.85rem;padding:.45rem .6rem .45rem 2rem}
.toolbar-search input:focus{border-color:var(--red)}
.toolbar-sel{background:var(--bg-input);border:1px solid var(--border);border-radius:var(--rs);
             color:var(--text);font-size:.82rem;padding:.45rem .6rem;cursor:pointer}
.toolbar-sel option{background:var(--bg-card)}

/* ── Pagination ────────────────────────────────────────────────── */
.tbl-pager{display:flex;align-items:center;justify-content:space-between;padding:.65rem .85rem;
           border-top:1px solid var(--border);font-size:.8rem;color:var(--text2);flex-wrap:wrap;gap:.5rem}
.tbl-pager-btns{display:flex;gap:.35rem}
.pg-btn{background:var(--bg-el);border:1px solid var(--border);color:var(--text2);
        font-size:.78rem;padding:.3rem .65rem;border-radius:var(--rs);transition:all var(--tr)}
.pg-btn:hover:not(:disabled){background:var(--border-h);color:var(--text)}
.pg-btn:disabled{opacity:.35;cursor:not-allowed}

/* ── Modal ─────────────────────────────────────────────────────── */
.modal-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.8);z-index:200;
                display:flex;align-items:center;justify-content:center;padding:1rem;
                opacity:0;pointer-events:none;transition:opacity var(--tr)}
.modal-backdrop.open{opacity:1;pointer-events:all}
.modal{background:var(--bg-card);border:1px solid var(--border);border-radius:var(--rl);
       max-width:680px;width:100%;max-height:90vh;overflow-y:auto;
       transform:translateY(12px);transition:transform var(--tr)}
.modal-backdrop.open .modal{transform:translateY(0)}
.modal-head{position:sticky;top:0;background:var(--bg-card);border-bottom:1px solid var(--border);
            padding:.85rem 1.1rem;display:flex;align-items:center;justify-content:space-between;z-index:1}
.modal-head h3{font-size:1rem;font-weight:700}
.modal-close{background:var(--bg-el);border:1px solid var(--border);color:var(--text2);
             width:30px;height:30px;border-radius:var(--rs);display:flex;align-items:center;justify-content:center;font-size:1rem;transition:all var(--tr)}
.modal-close:hover{background:var(--err);border-color:var(--err);color:#fff}
.modal-body{padding:1.1rem}
.modal-footer{padding:.85rem 1.1rem;border-top:1px solid var(--border);display:flex;justify-content:flex-end;gap:.5rem}

/* ── Form ──────────────────────────────────────────────────────── */
.form-row{display:grid;grid-template-columns:1fr 1fr;gap:.75rem;margin-bottom:.75rem}
.form-row.triple{grid-template-columns:1fr 1fr 1fr}
.form-row.single{grid-template-columns:1fr}
.form-label{font-size:.75rem;color:var(--text2);display:block;margin-bottom:.3rem}
.form-label em{color:var(--red);font-style:normal}
.form-input,.form-select,.form-textarea{width:100%;background:var(--bg-input);border:1px solid var(--border);
                                         border-radius:var(--rs);color:var(--text);font-size:.85rem;padding:.5rem .65rem;transition:border var(--tr)}
.form-input:focus,.form-select:focus,.form-textarea:focus{border-color:var(--red)}
.form-select option{background:var(--bg-card)}
.form-textarea{resize:vertical;min-height:70px}
.form-hint{font-size:.72rem;color:var(--text3);margin-top:.25rem}
.form-sep{border:none;border-top:1px solid var(--border);margin:1rem 0}

/* ── Bookings editor ───────────────────────────────────────────── */
.booking-editor{background:var(--bg-el);border:1px solid var(--border);border-radius:var(--rs);padding:.85rem;margin-bottom:.6rem}
.booking-editor-head{display:flex;align-items:center;gap:.5rem;margin-bottom:.65rem}
.booking-editor-head .be-label{font-size:.78rem;font-weight:600;flex:1}
.charge-editor{margin-top:.65rem}
.charge-row-editor{display:grid;grid-template-columns:140px 1fr auto;gap:.4rem;align-items:center;margin-bottom:.4rem}

/* ── Upload zone ───────────────────────────────────────────────── */
.upload-zone{border:2px dashed var(--border);border-radius:var(--rs);padding:1.25rem;text-align:center;
             cursor:pointer;transition:border-color var(--tr);margin-bottom:.75rem}
.upload-zone:hover,.upload-zone.drag-over{border-color:var(--red)}
.upload-zone p{font-size:.82rem;color:var(--text2);margin-top:.35rem}
.upload-preview{display:flex;gap:.5rem;flex-wrap:wrap;margin-top:.5rem}
.upload-thumb{position:relative;width:72px;height:96px;border-radius:var(--rs);overflow:hidden;border:1px solid var(--border)}
.upload-thumb img{width:100%;height:100%;object-fit:cover}
.upload-thumb .rm{position:absolute;top:2px;right:2px;background:rgba(0,0,0,.7);color:#fff;
                   border:none;border-radius:3px;width:18px;height:18px;font-size:.7rem;display:flex;align-items:center;justify-content:center;cursor:pointer}

/* ── Log table ─────────────────────────────────────────────────── */
.log-action-CREATE{color:var(--ok)}
.log-action-UPDATE{color:var(--gold)}
.log-action-DELETE{color:var(--err)}
.log-action-LOGIN,.log-action-LOGOUT{color:var(--info)}
.log-action-IMPORT{color:var(--warn)}

/* ── Toast ─────────────────────────────────────────────────────── */
#toast{position:fixed;bottom:1.5rem;right:1.5rem;background:var(--bg-el);border:1px solid var(--border);
       color:var(--text);font-size:.83rem;padding:.6rem 1.1rem;border-radius:var(--rs);box-shadow:var(--sh);
       opacity:0;pointer-events:none;transition:all .2s;z-index:999;max-width:280px}
#toast.show{opacity:1}
#toast.ok{border-color:var(--ok);background:var(--ok-dim);color:var(--ok)}
#toast.bad{border-color:var(--err);background:var(--err-dim);color:var(--err)}

/* ── Confirm dialog ────────────────────────────────────────────── */
#confirm-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:300;
                  display:flex;align-items:center;justify-content:center;padding:1rem;
                  opacity:0;pointer-events:none;transition:opacity var(--tr)}
#confirm-backdrop.open{opacity:1;pointer-events:all}
.confirm-box{background:var(--bg-card);border:1px solid var(--border);border-radius:var(--rl);padding:1.5rem;max-width:380px;width:100%}
.confirm-box h4{font-size:1rem;font-weight:700;margin-bottom:.5rem}
.confirm-box p{font-size:.85rem;color:var(--text2);line-height:1.5}
.confirm-box .confirm-actions{display:flex;gap:.5rem;justify-content:flex-end;margin-top:1.25rem}

@media(max-width:700px){
  .sidebar{transform:translateX(-100%);transition:transform var(--tr)}
  .sidebar.open{transform:translateX(0)}
  .main-content{margin-left:0}
  .form-row{grid-template-columns:1fr}
  .form-row.triple{grid-template-columns:1fr 1fr}
}
</style>
</head>
<body>

<!-- ── Login ─────────────────────────────────────────────────── -->
<div id="login-page">
  <div class="login-box">
    <div class="login-logo">Jewish<em>Mugshots</em> Admin</div>
    <div class="login-err" id="login-err"></div>
    <form id="login-form" onsubmit="doLogin(event)">
      <div class="form-group">
        <label class="form-label">Username</label>
        <input class="form-input" id="l-user" type="text" autocomplete="username" autofocus required>
      </div>
      <div class="form-group">
        <label class="form-label">Password</label>
        <input class="form-input" id="l-pass" type="password" autocomplete="current-password" required>
      </div>
      <button class="btn-primary" id="login-btn" type="submit">Sign in</button>
    </form>
    <p style="font-size:.75rem;color:var(--text3);text-align:center;margin-top:1rem">
      First time? <a href="#" onclick="showSetup()" style="color:var(--text2)">Create admin account</a>
    </p>
  </div>
</div>

<!-- ── Admin layout ───────────────────────────────────────────── -->
<div id="admin-layout">
  <nav class="sidebar" id="sidebar">
    <div class="sb-logo">Jewish<em>Mugshots</em></div>
    <div class="sb-nav">
      <div class="sb-section">Main</div>
      <div class="sb-link active" onclick="nav('dashboard')">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
        Dashboard
      </div>
      <div class="sb-link" onclick="nav('posts')">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        Posts
      </div>
      <div class="sb-link" onclick="nav('import')">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/></svg>
        Bulk Import
      </div>
      <div class="sb-section">Logs</div>
      <div class="sb-link" onclick="nav('audit')">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
        Audit Log
      </div>
      <div class="sb-link" onclick="nav('access')">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
        Access Log
      </div>
      <div class="sb-section">Settings</div>
      <div class="sb-link" onclick="nav('admins')">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
        Admin Users
      </div>
      <div class="sb-link" onclick="nav('settings')">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
        Settings
      </div>
    </div>
    <div class="sb-bottom">
      <div class="sb-user">
        <div class="avatar" id="sb-avatar">A</div>
        <div class="uinfo"><div class="uname" id="sb-username">Admin</div><div class="urole" id="sb-role">admin</div></div>
      </div>
      <button class="logout-btn" onclick="doLogout()">↩ Sign out</button>
    </div>
  </nav>

  <div class="main-content">

    <!-- Dashboard -->
    <div class="section active" id="sec-dashboard">
      <div class="top-bar">
        <div><div class="page-title">Dashboard</div><div class="page-sub">Overview of site activity</div></div>
        <div class="top-actions">
          <button class="btn btn-add" onclick="openAddPost()">+ New Post</button>
        </div>
      </div>
      <div class="stat-grid" id="stat-grid">
        <div class="stat-card"><div class="s-label">Total Posts</div><div class="s-val" id="st-total">—</div></div>
        <div class="stat-card"><div class="s-label">Published</div><div class="s-val" id="st-pub">—</div></div>
        <div class="stat-card red-accent"><div class="s-label">States</div><div class="s-val red" id="st-states">—</div></div>
        <div class="stat-card"><div class="s-label">Added Today</div><div class="s-val" id="st-today">—</div></div>
        <div class="stat-card"><div class="s-label">Admin Users</div><div class="s-val" id="st-admins">—</div></div>
      </div>
      <div class="widget">
        <div class="widget-head">Recent Activity <span class="wh-action" onclick="nav('audit')">View all →</span></div>
        <div class="tbl-wrap"><table id="dash-audit-tbl">
          <thead><tr><th>Action</th><th>Resource</th><th>By</th><th>Time</th></tr></thead>
          <tbody id="dash-audit-body"><tr><td class="tbl-empty" colspan="4">Loading…</td></tr></tbody>
        </table></div>
      </div>
    </div>

    <!-- Posts -->
    <div class="section" id="sec-posts">
      <div class="top-bar">
        <div><div class="page-title">Posts</div><div class="page-sub" id="posts-sub">All records</div></div>
        <div class="top-actions">
          <button class="btn btn-add" onclick="openAddPost()">+ New Post</button>
        </div>
      </div>
      <div class="toolbar">
        <div class="toolbar-search">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <input id="p-search" type="text" placeholder="Search name…" oninput="debouncePosts()">
        </div>
        <select class="toolbar-sel" id="p-state" onchange="onAdminStateChange()">
          <option value="">All States</option>
        </select>
        <select class="toolbar-sel" id="p-county" onchange="loadAdminPosts(1)">
          <option value="">All Counties</option>
        </select>
        <select class="toolbar-sel" id="p-pub" onchange="loadAdminPosts(1)">
          <option value="">Any status</option>
          <option value="1">Published</option>
          <option value="0">Draft</option>
        </select>
      </div>
      <div class="widget">
        <div class="tbl-wrap">
          <table>
            <thead><tr><th>#</th><th>Name</th><th>State / County</th><th>Bookings</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead>
            <tbody id="posts-body"><tr><td class="tbl-empty" colspan="7">Loading…</td></tr></tbody>
          </table>
        </div>
        <div class="tbl-pager">
          <span id="posts-pager-info">—</span>
          <div class="tbl-pager-btns" id="posts-pager-btns"></div>
        </div>
      </div>
    </div>

    <!-- Import -->
    <div class="section" id="sec-import">
      <div class="top-bar">
        <div><div class="page-title">Bulk Import</div><div class="page-sub">Import multiple posts from JSON</div></div>
      </div>
      <div class="widget">
        <div class="widget-head">JSON Format</div>
        <div style="padding:.85rem 1rem;font-size:.8rem;color:var(--text2);line-height:1.6">
          <p>Paste a JSON array. Each object supports: <code style="color:var(--gold);background:var(--bg-el);padding:.1rem .3rem;border-radius:3px">name</code>,
          <code style="color:var(--gold);background:var(--bg-el);padding:.1rem .3rem;border-radius:3px">state</code>,
          <code style="color:var(--gold);background:var(--bg-el);padding:.1rem .3rem;border-radius:3px">county</code>,
          <code style="color:var(--gold);background:var(--bg-el);padding:.1rem .3rem;border-radius:3px">height</code>,
          <code style="color:var(--gold);background:var(--bg-el);padding:.1rem .3rem;border-radius:3px">weight</code>,
          <code style="color:var(--gold);background:var(--bg-el);padding:.1rem .3rem;border-radius:3px">source_url</code>,
          <code style="color:var(--gold);background:var(--bg-el);padding:.1rem .3rem;border-radius:3px">bookings[]</code></p>
        </div>
      </div>
      <div class="widget">
        <div class="widget-head">Import JSON</div>
        <div style="padding:.85rem 1rem">
          <textarea class="form-textarea form-input" id="import-json" style="min-height:200px;font-family:var(--mono);font-size:.8rem" placeholder='[{"name":"John Smith","state":"NJ","county":"Ocean","height":"5\'10","weight":"185","bookings":[{"booking_ref":"15-241266","booking_date":"2024-06-21","age_at_booking":20,"charges":[{"charge_code":"2C:20-3A","charge_description":"THEFT BY UNLAW TAKING-MOVE"}]}]}]'></textarea>
          <div style="display:flex;gap:.5rem;margin-top:.75rem;align-items:center">
            <button class="btn btn-add" onclick="doImport()">Import</button>
            <span id="import-result" style="font-size:.82rem;color:var(--text2)"></span>
          </div>
        </div>
      </div>
    </div>

    <!-- Audit log -->
    <div class="section" id="sec-audit">
      <div class="top-bar">
        <div><div class="page-title">Audit Log</div><div class="page-sub">All admin actions</div></div>
      </div>
      <div class="widget">
        <div class="tbl-wrap">
          <table>
            <thead><tr><th>Action</th><th>Resource</th><th>ID</th><th>By</th><th>IP</th><th>Details</th><th>Time</th></tr></thead>
            <tbody id="audit-body"><tr><td class="tbl-empty" colspan="7">Loading…</td></tr></tbody>
          </table>
        </div>
        <div class="tbl-pager">
          <span id="audit-info">—</span>
          <div class="tbl-pager-btns" id="audit-btns"></div>
        </div>
      </div>
    </div>

    <!-- Access log -->
    <div class="section" id="sec-access">
      <div class="top-bar">
        <div><div class="page-title">Access Log</div><div class="page-sub">HTTP request history</div></div>
        <div class="top-actions">
          <button class="btn btn-del btn-sm" onclick="purgeAccessLogs()">Purge &gt;30d</button>
        </div>
      </div>
      <div class="widget">
        <div class="tbl-wrap">
          <table>
            <thead><tr><th>IP</th><th>Country</th><th>Method</th><th>Path</th><th>Status</th><th>UA</th><th>Time</th></tr></thead>
            <tbody id="access-body"><tr><td class="tbl-empty" colspan="7">Loading…</td></tr></tbody>
          </table>
        </div>
        <div class="tbl-pager">
          <span id="access-info">—</span>
          <div class="tbl-pager-btns" id="access-btns"></div>
        </div>
      </div>
    </div>

    <!-- Admin users -->
    <div class="section" id="sec-admins">
      <div class="top-bar">
        <div><div class="page-title">Admin Users</div><div class="page-sub">Superadmin only</div></div>
        <div class="top-actions">
          <button class="btn btn-add" onclick="openAddAdmin()">+ Add Admin</button>
        </div>
      </div>
      <div class="widget">
        <div class="tbl-wrap">
          <table>
            <thead><tr><th>Username</th><th>Role</th><th>Last Login</th><th>Created</th><th>Actions</th></tr></thead>
            <tbody id="admins-body"><tr><td class="tbl-empty" colspan="5">Loading…</td></tr></tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Settings -->
    <div class="section" id="sec-settings">
      <div class="top-bar"><div><div class="page-title">Settings</div><div class="page-sub">Your account</div></div></div>
      <div class="widget" style="max-width:420px">
        <div class="widget-head">Change Password</div>
        <div style="padding:.85rem 1rem">
          <div class="form-group"><label class="form-label">Current Password</label>
            <input class="form-input" id="cp-cur" type="password"></div>
          <div class="form-group"><label class="form-label">New Password <em>*</em></label>
            <input class="form-input" id="cp-new" type="password">
            <div class="form-hint">Minimum 10 characters</div></div>
          <div class="form-group"><label class="form-label">Confirm New Password</label>
            <input class="form-input" id="cp-conf" type="password"></div>
          <button class="btn btn-add" onclick="changePassword()">Update Password</button>
        </div>
      </div>
    </div>

  </div><!-- /main-content -->
</div><!-- /admin-layout -->

<!-- ── Post add/edit modal ─────────────────────────────────────── -->
<div class="modal-backdrop" id="post-modal">
  <div class="modal">
    <div class="modal-head">
      <h3 id="pm-title">New Post</h3>
      <button class="modal-close" onclick="closeModal('post-modal')">✕</button>
    </div>
    <div class="modal-body">
      <input type="hidden" id="pm-id">
      <div class="form-row">
        <div><label class="form-label">Full Name <em>*</em></label>
          <input class="form-input" id="pm-name" placeholder="e.g. Shalom Yosef Mandel"></div>
        <div>
          <label class="form-label">Published</label>
          <select class="form-select" id="pm-pub">
            <option value="1">Published</option>
            <option value="0">Draft</option>
          </select>
        </div>
      </div>
      <div class="form-row triple">
        <div><label class="form-label">Height</label><input class="form-input" id="pm-height" placeholder="5'10"></div>
        <div><label class="form-label">Weight</label><input class="form-input" id="pm-weight" placeholder="185"></div>
        <div><label class="form-label">City</label><input class="form-input" id="pm-city"></div>
      </div>
      <div class="form-row">
        <div><label class="form-label">State <em>*</em></label>
          <input class="form-input" id="pm-state" placeholder="NJ"></div>
        <div><label class="form-label">County <em>*</em></label>
          <input class="form-input" id="pm-county" placeholder="Ocean"></div>
      </div>
      <div class="form-row single">
        <div><label class="form-label">Source URL</label>
          <input class="form-input" id="pm-src" type="url" placeholder="https://recentlybooked.com/…"></div>
      </div>
      <div class="form-row single">
        <div><label class="form-label">Notes</label>
          <textarea class="form-textarea" id="pm-notes" placeholder="Internal notes…"></textarea></div>
      </div>

      <hr class="form-sep">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:.6rem">
        <div style="font-size:.82rem;font-weight:600">Bookings</div>
        <button class="btn btn-ghost btn-sm" onclick="addBookingEditor()">+ Add Booking</button>
      </div>
      <div id="bookings-editor"></div>

      <hr class="form-sep">
      <div style="font-size:.82rem;font-weight:600;margin-bottom:.5rem">Images</div>
      <div class="upload-zone" id="upload-zone" onclick="document.getElementById('img-file').click()"
           ondragover="e=>{e.preventDefault();this.classList.add('drag-over')}"
           ondragleave="this.classList.remove('drag-over')"
           ondrop="handleDrop(event)">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="opacity:.4;margin:0 auto"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
        <p>Click to upload or drag & drop (JPEG, PNG, WebP · max 5MB)</p>
      </div>
      <input type="file" id="img-file" accept="image/*" multiple style="display:none" onchange="handleFileSelect(event)">
      <div class="upload-preview" id="upload-preview"></div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-ghost" onclick="closeModal('post-modal')">Cancel</button>
      <button class="btn btn-add" id="pm-save" onclick="savePost()">Save Post</button>
    </div>
  </div>
</div>

<!-- ── Admin add modal ─────────────────────────────────────────── -->
<div class="modal-backdrop" id="admin-modal">
  <div class="modal" style="max-width:420px">
    <div class="modal-head"><h3>New Admin User</h3>
      <button class="modal-close" onclick="closeModal('admin-modal')">✕</button></div>
    <div class="modal-body">
      <div class="form-group"><label class="form-label">Username</label>
        <input class="form-input" id="am-user" type="text"></div>
      <div class="form-group"><label class="form-label">Password <em>*</em></label>
        <input class="form-input" id="am-pass" type="password">
        <div class="form-hint">Minimum 10 characters</div></div>
      <div class="form-group"><label class="form-label">Role</label>
        <select class="form-select" id="am-role">
          <option value="admin">Admin</option>
          <option value="superadmin">Superadmin</option>
        </select></div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-ghost" onclick="closeModal('admin-modal')">Cancel</button>
      <button class="btn btn-add" onclick="saveAdmin()">Create</button>
    </div>
  </div>
</div>

<!-- ── Confirm dialog ──────────────────────────────────────────── -->
<div id="confirm-backdrop">
  <div class="confirm-box">
    <h4 id="confirm-title">Confirm</h4>
    <p id="confirm-msg">Are you sure?</p>
    <div class="confirm-actions">
      <button class="btn btn-ghost" onclick="resolveConfirm(false)">Cancel</button>
      <button class="btn btn-del" onclick="resolveConfirm(true)">Delete</button>
    </div>
  </div>
</div>

<div id="toast"></div>

<script>
// ── State ─────────────────────────────────────────────────────────
let session = null;
let postsPage = 1;
let auditPage = 1;
let accessPage = 1;
let postDebounce;
let pendingUploads = []; // {file, postId? — added after save}
let editingPostId = null;
let confirmResolve = null;

// ── Boot ──────────────────────────────────────────────────────────
(async () => {
  const r = await fetch('/api/auth/check');
  const { authenticated, user } = await r.json();
  if (authenticated) {
    session = user;
    showAdmin();
  }
})();

// ── Auth ──────────────────────────────────────────────────────────
async function doLogin(e) {
  e.preventDefault();
  const btn = document.getElementById('login-btn');
  btn.disabled = true; btn.textContent = 'Signing in…';
  try {
    const res = await post('/api/auth/login', {
      username: document.getElementById('l-user').value,
      password: document.getElementById('l-pass').value
    });
    if (res.success) { session = res.data; showAdmin(); }
    else showLoginErr(res.error || 'Login failed');
  } catch { showLoginErr('Network error'); }
  btn.disabled = false; btn.textContent = 'Sign in';
}

function showLoginErr(msg) {
  const el = document.getElementById('login-err');
  el.textContent = msg; el.style.display = 'block';
}

async function doLogout() {
  await fetch('/api/auth/logout', { method: 'POST' });
  location.reload();
}

function showAdmin() {
  document.getElementById('login-page').style.display = 'none';
  document.getElementById('admin-layout').style.display = 'block';
  document.getElementById('sb-username').textContent = session?.username || 'Admin';
  document.getElementById('sb-avatar').textContent = (session?.username||'A')[0].toUpperCase();
  document.getElementById('sb-role').textContent = session?.role || 'admin';
  loadDashboard();
  loadAdminStates();
}

async function showSetup() {
  const user = prompt('Choose a username:');
  if (!user) return;
  const pass = prompt('Choose a password (min 10 chars):');
  if (!pass || pass.length < 10) { alert('Password too short'); return; }
  const res = await post('/api/auth/setup', { username: user, password: pass });
  if (res.success) { toast('Account created! Log in now.', 'ok'); }
  else toast(res.error, 'bad');
}

// ── Navigation ────────────────────────────────────────────────────
function nav(section) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.sb-link').forEach(l => l.classList.remove('active'));
  document.getElementById('sec-' + section).classList.add('active');
  event?.currentTarget?.classList.add('active');
  if (section === 'dashboard') loadDashboard();
  if (section === 'posts')     loadAdminPosts(1);
  if (section === 'audit')     loadAuditLog(1);
  if (section === 'access')    loadAccessLog(1);
  if (section === 'admins')    loadAdmins();
}

// ── Dashboard ─────────────────────────────────────────────────────
async function loadDashboard() {
  try {
    const { data } = await get('/api/admin/stats');
    document.getElementById('st-total').textContent  = data.total_posts;
    document.getElementById('st-pub').textContent    = data.published;
    document.getElementById('st-states').textContent = data.states;
    document.getElementById('st-today').textContent  = data.added_today;
    document.getElementById('st-admins').textContent = data.admins;

    const tbody = document.getElementById('dash-audit-body');
    tbody.innerHTML = data.recent_activity.length
      ? data.recent_activity.map(r => \`<tr>
          <td><span class="log-action-\${r.action}" style="font-weight:600;font-size:.8rem">\${r.action}</span></td>
          <td class="td-muted">\${r.resource||'—'} \${r.resource_id?'#'+r.resource_id:''}</td>
          <td class="td-muted">\${esc(r.admin_username||'—')}</td>
          <td class="td-muted">\${fmtAgo(r.created_at)}</td>
        </tr>\`).join('')
      : '<tr><td class="tbl-empty" colspan="4">No activity yet</td></tr>';
  } catch (e) { toast('Failed to load stats', 'bad'); }
}

// ── Posts ─────────────────────────────────────────────────────────
async function loadAdminStates() {
  try {
    const { data } = await get('/api/states');
    const sel = document.getElementById('p-state');
    data.forEach(s => {
      const o = document.createElement('option');
      o.value = s.state; o.textContent = s.state;
      sel.appendChild(o);
    });
  } catch {}
}

async function onAdminStateChange() {
  const state = document.getElementById('p-state').value;
  const sel   = document.getElementById('p-county');
  sel.innerHTML = '<option value="">All Counties</option>';
  if (state) {
    const { data } = await get('/api/counties?state=' + encodeURIComponent(state));
    data.forEach(c => {
      const o = document.createElement('option');
      o.value = c.county; o.textContent = c.county;
      sel.appendChild(o);
    });
  }
  loadAdminPosts(1);
}

function debouncePosts() { clearTimeout(postDebounce); postDebounce = setTimeout(() => loadAdminPosts(1), 300); }

async function loadAdminPosts(page) {
  postsPage = page;
  const q      = document.getElementById('p-search').value.trim();
  const state  = document.getElementById('p-state').value;
  const county = document.getElementById('p-county').value;
  const params = new URLSearchParams({ page, limit: 50 });
  if (q)      params.set('q', q);
  if (state)  params.set('state', state);
  if (county) params.set('county', county);

  const tbody = document.getElementById('posts-body');
  tbody.innerHTML = '<tr><td class="tbl-empty" colspan="7">Loading…</td></tr>';

  try {
    const { data } = await get('/api/admin/posts?' + params);
    const { posts, pagination } = data;
    document.getElementById('posts-sub').textContent = pagination.total.toLocaleString() + ' records';

    tbody.innerHTML = posts.length
      ? posts.map(p => \`<tr>
          <td class="td-mono">\${p.id}</td>
          <td class="td-name" title="\${esc(p.name)}">\${esc(p.name)}</td>
          <td class="td-muted">\${esc(p.state)} / \${esc(p.county)}</td>
          <td class="td-muted">—</td>
          <td><span class="badge \${p.published?'badge-pub':'badge-draft'}">\${p.published?'Published':'Draft'}</span></td>
          <td class="td-muted">\${fmtDate(p.created_at)}</td>
          <td class="td-actions">
            <button class="btn btn-edit btn-sm" onclick="openEditPost(\${p.id})">Edit</button>
            <button class="btn btn-del btn-sm" onclick="deletePost(\${p.id},'\${esc(p.name)}')">Del</button>
          </td>
        </tr>\`).join('')
      : '<tr><td class="tbl-empty" colspan="7">No posts found</td></tr>';

    renderPager('posts-pager-info', 'posts-pager-btns', pagination, loadAdminPosts);
  } catch { tbody.innerHTML = '<tr><td class="tbl-empty" colspan="7">Error loading posts</td></tr>'; }
}

// ── Post modal ────────────────────────────────────────────────────
function openAddPost() {
  editingPostId = null;
  pendingUploads = [];
  document.getElementById('pm-title').textContent = 'New Post';
  document.getElementById('pm-id').value = '';
  clearPostForm();
  document.getElementById('bookings-editor').innerHTML = '';
  document.getElementById('upload-preview').innerHTML = '';
  openModal('post-modal');
}

async function openEditPost(id) {
  editingPostId = id;
  pendingUploads = [];
  document.getElementById('pm-title').textContent = 'Edit Post #' + id;
  document.getElementById('pm-id').value = id;
  document.getElementById('upload-preview').innerHTML = '';

  try {
    const { data } = await get('/api/admin/posts/' + id);
    document.getElementById('pm-name').value   = data.name || '';
    document.getElementById('pm-height').value = data.height || '';
    document.getElementById('pm-weight').value = data.weight || '';
    document.getElementById('pm-city').value   = data.city || '';
    document.getElementById('pm-state').value  = data.state || '';
    document.getElementById('pm-county').value = data.county || '';
    document.getElementById('pm-src').value    = data.source_url || '';
    document.getElementById('pm-notes').value  = data.notes || '';
    document.getElementById('pm-pub').value    = String(data.published ?? 1);

    const be = document.getElementById('bookings-editor');
    be.innerHTML = '';
    (data.bookings || []).forEach(bk => {
      addBookingEditor(bk);
    });

    // Show existing images
    const preview = document.getElementById('upload-preview');
    (data.images || []).forEach(img => {
      const div = document.createElement('div');
      div.className = 'upload-thumb';
      div.innerHTML = \`<img src="/media/\${encodeURIComponent(img.image_key)}" alt="">
        <button class="rm" onclick="deleteExistingImage(\${img.id},this.parentNode)">✕</button>\`;
      preview.appendChild(div);
    });

    openModal('post-modal');
  } catch { toast('Failed to load post', 'bad'); }
}

function clearPostForm() {
  ['pm-name','pm-height','pm-weight','pm-city','pm-state','pm-county','pm-src','pm-notes'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('pm-pub').value = '1';
}

let bookingIdx = 0;
function addBookingEditor(data) {
  const idx  = bookingIdx++;
  const div  = document.createElement('div');
  div.className = 'booking-editor';
  div.dataset.idx = idx;
  div.innerHTML = \`
    <div class="booking-editor-head">
      <span class="be-label">Booking \${idx+1}</span>
      <button class="btn btn-del btn-sm" onclick="this.closest('.booking-editor').remove()">Remove</button>
    </div>
    <div class="form-row triple">
      <div><label class="form-label">Booking Ref</label>
        <input class="form-input" data-field="booking_ref" placeholder="15-241266" value="\${esc(data?.booking_ref||'')}"></div>
      <div><label class="form-label">Date</label>
        <input class="form-input" type="date" data-field="booking_date" value="\${data?.booking_date||''}"></div>
      <div><label class="form-label">Age at Booking</label>
        <input class="form-input" type="number" data-field="age_at_booking" placeholder="20" value="\${data?.age_at_booking||''}"></div>
    </div>
    <div class="charge-editor">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:.4rem">
        <span style="font-size:.75rem;color:var(--text3)">CHARGES</span>
        <button class="btn btn-ghost btn-sm" onclick="addCharge(this.closest('.booking-editor').querySelector('.charge-list'))">+ Charge</button>
      </div>
      <div class="charge-list">
        \${(data?.charges||[]).map(c => chargeRow(c)).join('')}
      </div>
    </div>
  \`;
  document.getElementById('bookings-editor').appendChild(div);
}

function chargeRow(c) {
  return \`<div class="charge-row-editor">
    <input class="form-input" data-field="charge_code" placeholder="2C:20-3A" value="\${esc(c?.charge_code||'')}">
    <input class="form-input" data-field="charge_description" placeholder="Charge description" value="\${esc(c?.charge_description||'')}">
    <button class="btn btn-del btn-sm" onclick="this.closest('.charge-row-editor').remove()">✕</button>
  </div>\`;
}

function addCharge(list) {
  const div = document.createElement('div');
  div.innerHTML = chargeRow(null);
  list.appendChild(div.firstElementChild);
}

function collectBookings() {
  return Array.from(document.querySelectorAll('#bookings-editor .booking-editor')).map(be => ({
    booking_ref:    be.querySelector('[data-field="booking_ref"]')?.value?.trim() || null,
    booking_date:   be.querySelector('[data-field="booking_date"]')?.value?.trim() || null,
    age_at_booking: parseInt(be.querySelector('[data-field="age_at_booking"]')?.value||'') || null,
    charges: Array.from(be.querySelectorAll('.charge-row-editor')).map(cr => ({
      charge_code:        cr.querySelector('[data-field="charge_code"]')?.value?.trim() || null,
      charge_description: cr.querySelector('[data-field="charge_description"]')?.value?.trim() || ''
    })).filter(c => c.charge_description)
  }));
}

async function savePost() {
  const name   = document.getElementById('pm-name').value.trim();
  const state  = document.getElementById('pm-state').value.trim();
  const county = document.getElementById('pm-county').value.trim();
  if (!name || !state || !county) { toast('Name, state, county required', 'bad'); return; }

  const btn = document.getElementById('pm-save');
  btn.disabled = true; btn.textContent = 'Saving…';

  const payload = {
    name, state, county,
    height:     document.getElementById('pm-height').value.trim() || null,
    weight:     document.getElementById('pm-weight').value.trim() || null,
    city:       document.getElementById('pm-city').value.trim() || null,
    source_url: document.getElementById('pm-src').value.trim() || null,
    notes:      document.getElementById('pm-notes').value.trim() || null,
    published:  parseInt(document.getElementById('pm-pub').value),
    bookings:   collectBookings()
  };

  try {
    let postId = editingPostId;
    if (editingPostId) {
      await put('/api/admin/posts/' + editingPostId, payload);
      toast('Post updated', 'ok');
    } else {
      const res = await post('/api/admin/posts', payload);
      postId = res.data.id;
      toast('Post created', 'ok');
    }

    // Upload pending images
    for (const f of pendingUploads) {
      const fd = new FormData();
      fd.append('image', f);
      await fetch('/api/admin/posts/' + postId + '/image', { method: 'POST', body: fd });
    }

    closeModal('post-modal');
    loadAdminPosts(postsPage);
    loadDashboard();
  } catch (e) { toast(e.message || 'Save failed', 'bad'); }

  btn.disabled = false; btn.textContent = 'Save Post';
}

async function deletePost(id, name) {
  if (!await confirm(\`Delete post: \${name}?\nThis cannot be undone.\`)) return;
  try {
    await del('/api/admin/posts/' + id);
    toast('Post deleted', 'ok');
    loadAdminPosts(postsPage);
  } catch { toast('Delete failed', 'bad'); }
}

// ── Images ────────────────────────────────────────────────────────
function handleFileSelect(e) {
  Array.from(e.target.files).forEach(addPendingFile);
  e.target.value = '';
}
function handleDrop(e) {
  e.preventDefault();
  document.getElementById('upload-zone').classList.remove('drag-over');
  Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/')).forEach(addPendingFile);
}
function addPendingFile(file) {
  if (file.size > 5*1024*1024) { toast(file.name + ' exceeds 5MB', 'bad'); return; }
  pendingUploads.push(file);
  const preview = document.getElementById('upload-preview');
  const url = URL.createObjectURL(file);
  const div = document.createElement('div');
  div.className = 'upload-thumb';
  const idx = pendingUploads.length - 1;
  div.innerHTML = \`<img src="\${url}" alt=""><button class="rm" onclick="removePending(\${idx},this.parentNode)">✕</button>\`;
  preview.appendChild(div);
}
function removePending(idx, el) { pendingUploads[idx] = null; el.remove(); }
async function deleteExistingImage(id, el) {
  try {
    await del('/api/admin/images/' + id);
    el.remove();
  } catch { toast('Failed to delete image', 'bad'); }
}

// ── Import ────────────────────────────────────────────────────────
async function doImport() {
  const raw = document.getElementById('import-json').value.trim();
  if (!raw) { toast('Paste JSON first', 'bad'); return; }
  let parsed;
  try { parsed = JSON.parse(raw); } catch { toast('Invalid JSON', 'bad'); return; }

  const el = document.getElementById('import-result');
  el.textContent = 'Importing…';
  try {
    const { data } = await post('/api/admin/import', parsed);
    el.textContent = \`✓ \${data.created} imported, \${data.failed} failed\`;
    if (data.errors?.length) {
      data.errors.slice(0,3).forEach(e => toast(e.name + ': ' + e.error, 'bad'));
    }
  } catch (e) { el.textContent = 'Error: ' + e.message; }
}

// ── Admin users ───────────────────────────────────────────────────
async function loadAdmins() {
  const tbody = document.getElementById('admins-body');
  try {
    const { data } = await get('/api/admin/admins');
    tbody.innerHTML = data.map(a => \`<tr>
      <td style="font-weight:600">\${esc(a.username)}</td>
      <td><span class="badge \${a.role==='superadmin'?'badge-role-super':'badge-role'}">\${a.role}</span></td>
      <td class="td-muted">\${a.last_login ? fmtDate(a.last_login) : 'Never'}</td>
      <td class="td-muted">\${fmtDate(a.created_at)}</td>
      <td>\${session.role==='superadmin' && a.id !== session.admin_id
        ? \`<button class="btn btn-del btn-sm" onclick="deleteAdmin(\${a.id},'\${esc(a.username)}')">Remove</button>\`
        : '—'}</td>
    </tr>\`).join('');
  } catch { tbody.innerHTML = '<tr><td class="tbl-empty" colspan="5">Requires superadmin</td></tr>'; }
}

function openAddAdmin() { openModal('admin-modal'); }
async function saveAdmin() {
  const user = document.getElementById('am-user').value.trim();
  const pass = document.getElementById('am-pass').value;
  const role = document.getElementById('am-role').value;
  if (!user || !pass) { toast('All fields required', 'bad'); return; }
  try {
    await post('/api/admin/admins', { username: user, password: pass, role });
    toast('Admin created', 'ok');
    closeModal('admin-modal');
    loadAdmins();
  } catch (e) { toast(e.message, 'bad'); }
}

async function deleteAdmin(id, name) {
  if (!await confirm('Remove admin: ' + name + '?')) return;
  try { await del('/api/admin/admins/' + id); toast('Admin removed', 'ok'); loadAdmins(); }
  catch { toast('Failed', 'bad'); }
}

// ── Password change ───────────────────────────────────────────────
async function changePassword() {
  const cur  = document.getElementById('cp-cur').value;
  const nw   = document.getElementById('cp-new').value;
  const conf = document.getElementById('cp-conf').value;
  if (nw !== conf) { toast('Passwords do not match', 'bad'); return; }
  if (nw.length < 10) { toast('Min 10 characters', 'bad'); return; }
  try {
    await post('/api/admin/admins/change-password', { current_password: cur, new_password: nw });
    toast('Password updated', 'ok');
    ['cp-cur','cp-new','cp-conf'].forEach(id => document.getElementById(id).value = '');
  } catch (e) { toast(e.message, 'bad'); }
}

// ── Logs ──────────────────────────────────────────────────────────
async function loadAuditLog(page) {
  auditPage = page;
  const tbody = document.getElementById('audit-body');
  try {
    const { data } = await get('/api/admin/logs/audit?page=' + page + '&limit=50');
    tbody.innerHTML = data.logs.map(r => \`<tr>
      <td><span class="log-action-\${r.action}" style="font-weight:600;font-size:.8rem">\${r.action}</span></td>
      <td class="td-muted">\${r.resource||'—'}</td>
      <td class="td-mono">\${r.resource_id||'—'}</td>
      <td class="td-muted">\${esc(r.admin_username||'—')}</td>
      <td class="td-mono" style="font-size:.75rem">\${r.ip_address||'—'}</td>
      <td class="td-muted" style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="\${esc(r.details||'')}">\${esc((r.details||'').slice(0,60))}</td>
      <td class="td-muted">\${fmtDate(r.created_at)}</td>
    </tr>\`).join('') || '<tr><td class="tbl-empty" colspan="7">No logs</td></tr>';
    renderPager('audit-info', 'audit-btns', { total: data.total, page, limit: 50, pages: Math.ceil(data.total/50) }, loadAuditLog);
  } catch { tbody.innerHTML = '<tr><td class="tbl-empty" colspan="7">Error</td></tr>'; }
}

async function loadAccessLog(page) {
  accessPage = page;
  const tbody = document.getElementById('access-body');
  try {
    const { data } = await get('/api/admin/logs/access?page=' + page + '&limit=50');
    tbody.innerHTML = data.logs.map(r => \`<tr>
      <td class="td-mono" style="font-size:.75rem">\${r.ip_address||'—'}</td>
      <td class="td-muted">\${r.country||'—'}</td>
      <td style="font-size:.78rem;color:var(--gold)">\${r.method}</td>
      <td class="td-muted" style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">\${esc(r.path)}</td>
      <td><span style="color:\${r.status_code>=400?'var(--err)':r.status_code>=300?'var(--warn)':'var(--ok)'};font-size:.82rem;font-weight:600">\${r.status_code}</span></td>
      <td class="td-muted" style="max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.75rem" title="\${esc(r.user_agent||'')}">\${esc((r.user_agent||'').slice(0,40))}</td>
      <td class="td-muted">\${fmtDate(r.created_at)}</td>
    </tr>\`).join('') || '<tr><td class="tbl-empty" colspan="7">No logs</td></tr>';
    renderPager('access-info', 'access-btns', { total: data.total, page, limit: 50, pages: Math.ceil(data.total/50) }, loadAccessLog);
  } catch { tbody.innerHTML = '<tr><td class="tbl-empty" colspan="7">Error</td></tr>'; }
}

async function purgeAccessLogs() {
  if (!await confirm('Delete access logs older than 30 days?')) return;
  try {
    await fetch('/api/admin/logs/access?days=30', { method: 'DELETE' });
    toast('Old logs purged', 'ok');
    loadAccessLog(1);
  } catch { toast('Failed', 'bad'); }
}

// ── API helpers ───────────────────────────────────────────────────
async function get(path) {
  const r = await fetch(path);
  const d = await r.json();
  if (!r.ok) throw new Error(d.error || r.statusText);
  return d;
}
async function post(path, body) {
  const r = await fetch(path, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body) });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error || r.statusText);
  return d;
}
async function put(path, body) {
  const r = await fetch(path, { method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body) });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error || r.statusText);
  return d;
}
async function del(path) {
  const r = await fetch(path, { method:'DELETE' });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error || r.statusText);
  return d;
}

// ── Modal helpers ─────────────────────────────────────────────────
function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    ['post-modal','admin-modal'].forEach(id => closeModal(id));
    resolveConfirm(false);
  }
});
document.querySelectorAll('.modal-backdrop').forEach(el => el.addEventListener('click', e => {
  if (e.target === el) closeModal(el.id);
}));

// ── Confirm ───────────────────────────────────────────────────────
function confirm(msg) {
  return new Promise(resolve => {
    confirmResolve = resolve;
    document.getElementById('confirm-msg').textContent = msg;
    document.getElementById('confirm-backdrop').classList.add('open');
  });
}
function resolveConfirm(val) {
  document.getElementById('confirm-backdrop').classList.remove('open');
  if (confirmResolve) { confirmResolve(val); confirmResolve = null; }
}

// ── Pagination renderer ───────────────────────────────────────────
function renderPager(infoId, btnsId, pg, cb) {
  document.getElementById(infoId).textContent =
    'Showing ' + ((pg.page-1)*pg.limit+1) + '–' + Math.min(pg.page*pg.limit, pg.total) + ' of ' + pg.total;
  const el = document.getElementById(btnsId);
  el.innerHTML =
    \`<button class="pg-btn" onclick="(\${cb.name})(\${pg.page-1})" \${pg.page<=1?'disabled':''}>← Prev</button>\` +
    \`<span style="padding:0 .5rem;font-size:.8rem;color:var(--text3)">\${pg.page}/\${pg.pages||1}</span>\` +
    \`<button class="pg-btn" onclick="(\${cb.name})(\${pg.page+1})" \${pg.page>=pg.pages?'disabled':''}>Next →</button>\`;
}

// ── Toast ─────────────────────────────────────────────────────────
let toastTimer;
function toast(msg, type='') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'show ' + (type==='ok'?'ok':type==='bad'?'bad':'');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.className = '', 2800);
}

// ── Helpers ───────────────────────────────────────────────────────
function esc(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function fmtDate(iso){ if(!iso)return'—'; try{ return new Date(iso+(iso.length===10?'T00:00:00':'')).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'}); }catch{return iso;} }
function fmtAgo(iso){ if(!iso)return'—'; const d=(Date.now()-new Date(iso))/1000; if(d<60)return'just now'; if(d<3600)return Math.floor(d/60)+'m ago'; if(d<86400)return Math.floor(d/3600)+'h ago'; return Math.floor(d/86400)+'d ago'; }
</script>
</body>
</html>`;
}
