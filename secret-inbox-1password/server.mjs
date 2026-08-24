// Local Secret Inbox — a tiny browser form so a person can hand secrets to
// Claude Code WITHOUT pasting them into the chat. Runs on 127.0.0.1 only.
// Claude writes request.json (which keys it needs) → the page renders fields →
// on save, values are written to inbox.env (chmod 600) which Claude reads.
// Secret VALUES never travel through the chat transcript.
// Runtime-agnostic: works with `node server.mjs` OR `bun server.mjs`.
import http from "node:http";
import { existsSync, readFileSync, writeFileSync, unlinkSync, mkdirSync, chmodSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const DIR = join(homedir(), ".config", "claude-secret-inbox");
mkdirSync(DIR, { recursive: true });
const REQ = join(DIR, "request.json");
const INBOX = join(DIR, "inbox.env");
const PORT = Number(process.env.SECRET_INBOX_PORT) || 8765;

const PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Secret Inbox</title>
<style>
 body{font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;max-width:560px;margin:40px auto;padding:0 20px;background:#0f1115;color:#e7e9ee}
 h1{font-size:20px;margin:0 0 4px} .sub{color:#9aa0aa;font-size:13px;margin-bottom:22px}
 .card{background:#171a21;border:1px solid #262b35;border-radius:12px;padding:20px}
 label{display:block;font-size:12px;color:#9aa0aa;margin:14px 0 4px;font-family:ui-monospace,Menlo,monospace;word-break:break-all}
 input{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:8px;border:1px solid #2c323d;background:#0f1115;color:#e7e9ee;font-family:ui-monospace,Menlo,monospace;font-size:13px}
 input:focus{outline:none;border-color:#e85d2a}
 button{margin-top:20px;width:100%;padding:12px;border:0;border-radius:8px;background:#e85d2a;color:#fff;font-size:15px;font-weight:600;cursor:pointer}
 button:disabled{opacity:.5;cursor:default}
 .empty{color:#9aa0aa;text-align:center;padding:30px 0} .ok{color:#3fb950;text-align:center;padding:22px 0;font-weight:600}
 .note{background:#1d2129;border-radius:8px;padding:10px 12px;font-size:13px;color:#c7ccd6;margin-bottom:6px}
 .lock{font-size:12px;color:#9aa0aa;margin-top:16px;text-align:center}
</style></head><body>
 <h1>🔐 Secret Inbox</h1>
 <div class="sub">Values are stored locally on your machine and read only by Claude Code. They never go through the chat.</div>
 <div class="card" id="card"><div class="empty">Loading…</div></div>
 <div class="lock">Runs locally (127.0.0.1) · written to a file readable only by you</div>
<script>
let cur=null;
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
async function load(){
  let r; try{ r=await fetch('/request').then(x=>x.json()); }catch{ return; }
  const sig=JSON.stringify(r.keys||[])+(r.title||'');
  if(sig===cur && document.getElementById('saved')) return;
  if(sig===cur && document.querySelector('input[data-k]')) return;
  cur=sig;
  const card=document.getElementById('card');
  if(!r.keys||!r.keys.length){ card.innerHTML='<div class="empty">No request right now.<br>Claude asks for keys here when needed.</div>'; return; }
  let h=''; if(r.title) h+='<div style="font-weight:600;margin-bottom:8px">'+esc(r.title)+'</div>';
  if(r.note) h+='<div class="note">'+esc(r.note)+'</div>';
  for(const k of r.keys) h+='<label>'+esc(k)+'</label><input data-k="'+esc(k)+'" type="password" autocomplete="off" spellcheck="false">';
  h+='<button id="save">Save &amp; send to Claude</button>';
  card.innerHTML=h; document.getElementById('save').onclick=save;
}
async function save(){
  const b=document.getElementById('save'); b.disabled=true; b.textContent='Saving…';
  const v={}; for(const el of document.querySelectorAll('input[data-k]')) v[el.dataset.k]=el.value;
  await fetch('/save',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({values:v})});
  document.getElementById('card').innerHTML='<div class="ok" id="saved">✅ Saved — Claude can now read the keys.</div>'; cur=null;
}
load(); setInterval(load,2500);
</script></body></html>`;

http.createServer((req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  if (url.pathname === "/") { res.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return res.end(PAGE); }
  if (url.pathname === "/request") {
    const body = existsSync(REQ) ? readFileSync(REQ, "utf8") : '{"keys":[]}';
    res.writeHead(200, { "content-type": "application/json" }); return res.end(body);
  }
  if (url.pathname === "/save" && req.method === "POST") {
    let data = ""; req.on("data", (c) => (data += c)); req.on("end", () => {
      try {
        const { values } = JSON.parse(data || "{}");
        const lines = Object.entries(values || {}).filter(([, v]) => String(v).length).map(([k, v]) => `${k}=${v}`);
        writeFileSync(INBOX, lines.join("\n") + "\n", { mode: 0o600 }); chmodSync(INBOX, 0o600);
        if (existsSync(REQ)) unlinkSync(REQ);
        res.writeHead(200, { "content-type": "application/json" }); res.end(JSON.stringify({ ok: true, saved: lines.length }));
      } catch { res.writeHead(400); res.end("bad request"); }
    }); return;
  }
  res.writeHead(404); res.end("not found");
}).listen(PORT, "127.0.0.1", () => console.log("Secret Inbox: http://127.0.0.1:" + PORT));
