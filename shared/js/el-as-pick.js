// 👁 Student view on any page (Roger, 28 Nov 2026: "I want to be able to choose students view in any page I'm on and turn it off and on").
// The window where the teacher picks the student whose view this page shows: the groups (only the page's course on an LS page), then the
// group's students by name with their level, and the last student seen one tap away. el-cloud.js opens it (the 👁 Student view button
// in the teacher's bar, the ⇄ in the student view's red tag and bar) and does the rest: el_as in this tab, then the same page again.
// Read-only like every student view: choosing someone only changes what this browser tab shows, never anything of the student's.
// o = {groups:[{id,name}], g, list:async gid=>[{uid,name,email,group,level}], last:{uid,name,group}|null, current:uid|null, pick(s), off()|null}
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const CSS = `
#el-aspk{position:fixed;inset:0;z-index:2147483647;background:rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;padding:16px;font:15px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;color:#0f172a}
#el-aspk .box{background:#fff;color:#0f172a;border-radius:16px;box-shadow:0 18px 50px rgba(0,0,0,.3);width:min(460px,100%);max-height:min(560px,calc(100vh - 32px));display:flex;flex-direction:column;overflow:hidden;border-top:5px solid #dc2626}
#el-aspk .hd{display:flex;align-items:center;gap:8px;padding:14px 16px 4px}
#el-aspk .hd b{flex:1;font-size:17px;color:#0f172a}
#el-aspk .x{border:0;background:#f1f5f9;color:#334155;border-radius:999px;width:32px;height:32px;font-size:15px;cursor:pointer}
#el-aspk .note{margin:0;padding:0 16px 8px;color:#475569;font-size:13px}
#el-aspk .gs{display:flex;flex-wrap:wrap;gap:6px;padding:0 16px 10px}
#el-aspk .gs button{border:1px solid #cbd5e1;background:#fff;color:#0f172a;border-radius:999px;padding:5px 12px;font:600 13px system-ui,sans-serif;cursor:pointer}
#el-aspk .gs button.on{background:#0f172a;border-color:#0f172a;color:#fff}
#el-aspk .last{margin:0 16px 8px;display:flex;align-items:center;gap:8px;border:1px dashed #fca5a5;background:#fef2f2;color:#991b1b;border-radius:10px;padding:7px 10px;font:600 13px system-ui,sans-serif;cursor:pointer;text-align:left}
#el-aspk .list{overflow:auto;padding:0 8px 8px;border-top:1px solid #e2e8f0;flex:1;min-height:80px}
#el-aspk .list button{display:flex;width:100%;align-items:center;justify-content:space-between;gap:10px;border:0;background:none;color:#0f172a;text-align:left;padding:9px 10px;border-radius:10px;font:15px system-ui,sans-serif;cursor:pointer}
#el-aspk .list button:hover,#el-aspk .list button:focus-visible{background:#f1f5f9}
#el-aspk .list button.on{background:#fee2e2;font-weight:700}
#el-aspk .lv{flex:none;font:700 12px system-ui,sans-serif;color:#334155;background:#e2e8f0;border-radius:999px;padding:2px 9px}
#el-aspk .msg{padding:14px 10px;color:#475569;font-size:14px}
#el-aspk .ft{display:flex;justify-content:flex-end;gap:8px;padding:10px 16px 14px;border-top:1px solid #e2e8f0}
#el-aspk .off{border:0;background:#dc2626;color:#fff;border-radius:999px;padding:8px 16px;font:700 14px system-ui,sans-serif;cursor:pointer}
@media (max-width:640px){#el-aspk{align-items:flex-end;padding:0}#el-aspk .box{width:100%;max-height:85vh;border-radius:18px 18px 0 0;padding-bottom:env(safe-area-inset-bottom,0px)}#el-aspk .list button{padding:12px 10px}}
@media print{#el-aspk{display:none!important}}`;

export function open(o) {
  close();
  if (!document.getElementById("el-aspk-css")) { const st = document.createElement("style"); st.id = "el-aspk-css"; st.textContent = CSS; document.head.append(st); }
  const w = document.createElement("div"); w.id = "el-aspk";
  w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true"); w.setAttribute("aria-label", "See this page as a student");
  let g = o.g || (o.groups[0] || {}).id;
  const last = o.last && o.last.uid && o.last.uid !== o.current ? o.last : null;
  w.innerHTML = `<div class="box"><div class="hd"><b>👁 See this page as a student</b><button type="button" class="x" data-k="x" title="Close (Esc)" aria-label="Close">✕</button></div>
    <p class="note">Pick a student: this page shows exactly what they see, with their answers. Read-only: nothing is saved or changed.</p>
    ${last ? `<button type="button" class="last" data-k="last">↩ Last one: ${esc(last.name || "student")}${last.group ? " · " + esc(((o.groups.find((x) => x.id === last.group) || {}).name) || last.group) : ""}</button>` : ""}
    <div class="gs" role="group" aria-label="Groups"></div><div class="list"></div>
    ${o.off ? `<div class="ft"><button type="button" class="off" data-k="off">✕ Turn off student view</button></div>` : ""}</div>`;
  const gs = w.querySelector(".gs"), list = w.querySelector(".list");
  const drawGroups = () => { gs.innerHTML = o.groups.map((x) => `<button type="button" data-g="${esc(x.id)}" class="${x.id === g ? "on" : ""}" aria-pressed="${x.id === g}">${esc(x.name)}</button>`).join(""); };
  let ask = 0;
  const drawList = async () => {
    const me = ++ask; list.innerHTML = '<p class="msg">Loading the students…</p>';
    let st = [];
    try { st = await o.list(g); } catch (e) { console.warn("student view list", e); if (me === ask) list.innerHTML = '<p class="msg">The list of students could not be read. Try again in a moment.</p>'; return; }
    if (me !== ask) return;
    list.innerHTML = st.length ? st.map((s) => `<button type="button" data-u="${esc(s.uid)}" class="${s.uid === o.current ? "on" : ""}"><span>${esc(s.name || s.email || "Student")}</span>${s.level ? `<span class="lv">${esc(s.level)}</span>` : ""}</button>`).join("")
      : '<p class="msg">Nobody in this group has signed in yet.</p>';
    list._st = st;
  };
  w.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (e.target === w || (t && t.dataset.k === "x")) { close(); return; }
    if (!t) return;
    if (t.dataset.k === "off") { close(); o.off(); return; }
    if (t.dataset.k === "last") { close(); o.pick(last); return; }
    if (t.dataset.g) { g = t.dataset.g; o.onGroup && o.onGroup(g); drawGroups(); drawList(); return; }
    if (t.dataset.u) { const s = (list._st || []).find((x) => x.uid === t.dataset.u); if (s) { close(); o.pick(s); } }
  });
  w.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); close(); } });
  document.body.append(w);
  drawGroups(); drawList();
  const f = w.querySelector(".gs button.on") || w.querySelector(".x"); if (f) f.focus();
}
export function close() { const w = document.getElementById("el-aspk"); if (w) w.remove(); }
