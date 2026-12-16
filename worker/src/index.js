/* Use More Kerb app service (Cloudflare Workers, free plan). Replaces the old Netlify functions.
   Routes (the last part of the path decides, so /discord-auth and /.netlify/functions/discord-auth both work):
     /discord-auth  Discord sign-in (start, callback, poll, verify)
     /sync          each signed-in person's saved app data
     /coach         Race Coach AI answers (needs the ANTHROPIC_API_KEY secret; without it the app's own guide is used)
   Storage: the D1 database bound as DB (tables are created automatically).
   Secrets (Cloudflare: Workers & Pages > umk-api > Settings > Variables and secrets):
     DISCORD_CLIENT_SECRET  only if the Discord app isn't a Public Client
     ANTHROPIC_API_KEY      optional; without it Race Coach uses Cloudflare's free Workers AI
   The pass signing key is made automatically the first time and kept in the database. */

const enc = new TextEncoder();
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64uStr = s => b64u(enc.encode(s));
const unb64uStr = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)));
const rand = n => b64u(crypto.getRandomValues(new Uint8Array(n)));
const list = s => String(s || "").split(",").map(x => x.trim()).filter(Boolean);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

async function setup(env) {
  if (setup.done) return;
  await env.DB.batch([
    env.DB.prepare("CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS sync (u TEXT PRIMARY KEY, data TEXT, at INTEGER)")
  ]);
  setup.done = true;
}
async function kvGet(env, k) { const r = await env.DB.prepare("SELECT v, exp FROM kv WHERE k=?").bind(k).first(); if (!r) return null; if (r.exp && r.exp < Date.now()) { await kvDel(env, k); return null; } return JSON.parse(r.v); }
async function kvSet(env, k, v, ttlMs) { await env.DB.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)").bind(k, JSON.stringify(v), ttlMs ? Date.now() + ttlMs : null).run(); }
async function kvDel(env, k) { await env.DB.prepare("DELETE FROM kv WHERE k=?").bind(k).run(); }

let KEY = null;
async function hmacKey(env) {
  if (KEY) return KEY;
  let s = await kvGet(env, "config/pass-secret");
  if (!s) { s = rand(48); await env.DB.prepare("INSERT OR IGNORE INTO kv (k, v, exp) VALUES (?, ?, NULL)").bind("config/pass-secret", JSON.stringify(s)).run(); s = await kvGet(env, "config/pass-secret"); }
  KEY = await crypto.subtle.importKey("raw", enc.encode(s), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
  return KEY;
}
async function sign(env, obj) { const body = b64uStr(JSON.stringify(obj)); return body + "." + b64u(await crypto.subtle.sign("HMAC", await hmacKey(env), enc.encode(body))); }
async function unsign(env, tok) {
  const [body, mac] = String(tok || "").split(".");
  if (!body || !mac) return null;
  try {
    const sig = Uint8Array.from(atob(mac.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
    if (!(await crypto.subtle.verify("HMAC", await hmacKey(env), sig, enc.encode(body)))) return null;
    return JSON.parse(unb64uStr(body));
  } catch { return null; }
}
async function sha256b64u(s) { return b64u(await crypto.subtle.digest("SHA-256", enc.encode(s))); }

const cors = origin => ({ "Access-Control-Allow-Origin": origin || "*", "Access-Control-Allow-Headers": "Content-Type, Authorization", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Vary": "Origin", "Cache-Control": "no-store" });
const json = (obj, status, origin) => new Response(JSON.stringify(obj), { status: status || 200, headers: { "Content-Type": "application/json", ...cors(origin) } });
function page(title, msg, link, linkText) {
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><style>html,body{margin:0;background:#0b0b0c;color:#F1F0EC;font:16px/1.45 system-ui,-apple-system,Segoe UI,sans-serif}
main{max-width:420px;margin:0 auto;padding:56px 22px;text-align:center}h1{font-size:26px;margin:0 0 10px}p{color:#b9b8b3;margin:0 0 22px}
a{display:inline-block;background:#FF0074;color:#fff;font-weight:800;text-decoration:none;padding:13px 20px;border-radius:14px}</style></head>
<body><main><h1>${esc(title)}</h1><p>${esc(msg)}</p>${link ? `<a href="${esc(link)}">${esc(linkText)}</a>` : ""}</main></body></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
const DENIED = {
  notinserver: ["Not in the Discord yet", "Your Discord account isn't in the Use More Kerb Discord server. Join it, then sign in again."],
  cancelled: ["Sign-in cancelled", "No problem. Head back to the app whenever you're ready."],
  error: ["Something went wrong", "Discord didn't answer properly. Please try again in a minute."]
};
function okReturn(env, ret, self) {
  try { const u = new URL(ret); if (u.protocol !== "https:" && u.hostname !== "localhost") return false; return u.origin === self.origin || list(env.ALLOWED_HOSTS).includes(u.hostname); } catch { return false; }
}

async function discordAuth(req, env, url, origin) {
  const self = new URL(url.origin + url.pathname), q = url.searchParams;
  if (q.has("verify")) { const p = await unsign(env, q.get("verify")); const ok = !!(p && p.exp > Date.now()); return json({ ok, m: ok ? p.m !== false : false }, 200, origin); }
  if (q.has("poll")) {
    const sid = q.get("poll"); if (!/^[A-Za-z0-9_-]{16,64}$/.test(sid)) return json({ error: "bad" }, 400, origin);
    const r = await kvGet(env, "s/" + sid); if (!r) return json({ pending: true }, 200, origin);
    await kvDel(env, "s/" + sid); return json(r, 200, origin);
  }
  if (q.has("start")) {
    const sid = q.get("sid") || "", ret = q.get("ret") || "";
    if (!/^[A-Za-z0-9_-]{16,64}$/.test(sid) || !okReturn(env, ret, self)) return page("Something went wrong", "That sign-in link isn't valid.", "", "");
    const state = await sign(env, { sid, ret, ts: Date.now(), n: rand(6) });
    const verifier = rand(48);
    await kvSet(env, "v/" + sid, { verifier }, 20 * 60 * 1000);
    const d = new URL("https://discord.com/oauth2/authorize");
    d.search = new URLSearchParams({ client_id: env.DISCORD_CLIENT_ID, response_type: "code", redirect_uri: self.href, scope: "identify guilds.members.read", state, prompt: "none", code_challenge: await sha256b64u(verifier), code_challenge_method: "S256" });
    return Response.redirect(d.href, 302);
  }
  const st = await unsign(env, q.get("state"));
  if (!st || Date.now() - st.ts > 15 * 60 * 1000 || !okReturn(env, st.ret, self)) return page("Sign-in expired", "Please go back to the app and tap Sign in with Discord again.", "", "");
  const finish = async (result) => {
    await kvSet(env, "s/" + st.sid, { ...result, at: Date.now() }, 20 * 60 * 1000);
    const back = st.ret + "#" + (result.token ? "umkpass=" + result.token : "umkdenied=" + result.denied);
    if (result.token) return page("You're in!", result.m ? "Welcome, Team Use More Kerb member. Head back to the app and everything's unlocked." : "Head back to the app. Where's Brad racing, Standings and the Store are open to you; channel members unlock everything else.", back, "Open the app");
    const [t, m] = DENIED[result.denied] || DENIED.error; return page(t, m, back, "Back to the app");
  };
  if (q.get("error")) return finish({ denied: "cancelled" });
  try {
    const v = await kvGet(env, "v/" + st.sid); await kvDel(env, "v/" + st.sid);
    const form = { client_id: env.DISCORD_CLIENT_ID, grant_type: "authorization_code", code: q.get("code") || "", redirect_uri: self.href };
    if (v && v.verifier) form.code_verifier = v.verifier;
    if (env.DISCORD_CLIENT_SECRET) form.client_secret = env.DISCORD_CLIENT_SECRET;
    const tok = await fetch("https://discord.com/api/oauth2/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(form) }).then(r => r.json());
    if (!tok.access_token) return finish({ denied: "error" });
    const auth = { Authorization: "Bearer " + tok.access_token };
    const mr = await fetch(`https://discord.com/api/users/@me/guilds/${env.DISCORD_GUILD_ID}/member`, { headers: auth });
    let userId = "", name = "", roles = [];
    if (mr.ok) { const m = await mr.json(); userId = m.user?.id || ""; name = m.nick || m.user?.global_name || m.user?.username || ""; roles = m.roles || []; }
    else { const u = await fetch("https://discord.com/api/users/@me", { headers: auth }).then(r => r.ok ? r.json() : {}); userId = u.id || ""; name = u.global_name || u.username || ""; }
    if (!userId) return finish({ denied: "error" });
    const extra = list(env.DISCORD_EXTRA_USER_IDS).includes(userId);
    if (!extra && !mr.ok) return finish({ denied: mr.status === 404 ? "notinserver" : "error" });
    const member = extra || roles.some(r => list(env.DISCORD_ROLE_IDS).includes(r));
    const exp = Date.now() + (Number(env.PASS_DAYS) || 180) * 864e5;
    return finish({ token: await sign(env, { u: userId, exp, m: member, n: String(name || "").slice(0, 60) }), exp, name, m: member });
  } catch (e) { return finish({ denied: "error" }); }
}

const SYNC_KEY = /^umk-[a-z0-9-]{1,48}$/, MAX_ITEM = 600 * 1024, MAX_ALL = 3 * 1024 * 1024;
async function syncRoute(req, env, origin) {
  const pass = await unsign(env, (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, ""));
  if (!pass || !(pass.exp > Date.now()) || !pass.u) return json({ error: "signin" }, 401, origin);
  const u = String(pass.u).replace(/\D/g, "");
  const row = await env.DB.prepare("SELECT data FROM sync WHERE u=?").bind(u).first();
  const have = row ? JSON.parse(row.data) : { items: {} };
  if (req.method === "GET") return json(have, 200, origin);
  if (req.method !== "POST") return json({ error: "bad" }, 405, origin);
  let body; try { body = await req.json(); } catch { return json({ error: "bad" }, 400, origin); }
  const items = body && typeof body.items === "object" && body.items ? body.items : {};
  let changed = false;
  for (const [k, it] of Object.entries(items)) {
    if (!SYNC_KEY.test(k) || !it || typeof it.t !== "number") continue;
    if (it.v !== null && (typeof it.v !== "string" || it.v.length > MAX_ITEM)) continue;
    const cur = have.items[k];
    if (!cur || it.t > cur.t) { have.items[k] = { v: it.v, t: Math.min(it.t, Date.now() + 60000) }; changed = true; }
  }
  if (changed) {
    have.at = Date.now(); const data = JSON.stringify(have);
    if (data.length > MAX_ALL) return json({ error: "full" }, 413, origin);
    await env.DB.prepare("INSERT OR REPLACE INTO sync (u, data, at) VALUES (?, ?, ?)").bind(u, data, have.at).run();
  }
  return json(have, 200, origin);
}

const COACH_SYSTEM = `You are the Use More Kerb Race Coach, an expert kart racing driver and engineer helping UK and European karters.
Answer the driver's problem concisely for a phone screen. Use these sections with short bullet points:
## Most likely cause
## Fix it with your driving
## Fix it with setup (owner karts only: list changes in the order to try them, one at a time, with a few words on why)
## Check first
Use general CIK-style sprint kart principles (track width, ride height, caster, camber, Ackermann, toe, seat position, axle stiffness, hub length, tyre pressures, torsion bars, gearing, carburation).
Kart setup facts (follow these, they override general car knowledge):
- Karts have no suspension or differential; the chassis flexes and the inside rear wheel lifts to let the kart turn.
- Rear track width: WIDER = less rear grip (more slide, helps hopping/bogging); NARROWER = more rear grip.
- Front track width: WIDER = more front bite on turn-in; narrower = less.
- Rear hubs: longer = more rear grip; shorter = less. Stiffer rear axle = less rear grip in most conditions, softer = more.
- Caster: more caster = more inside-rear lift and front bite; less caster = less weight jacking.
- Ride height: lower = more grip in the dry generally; raise it in the wet.
- Hopping mid-corner usually means too much grip at that end: reduce grip there (widen rear track, shorter hubs, stiffer axle, lower tyre pressure grip, less caster if the front hops).
- Rear camber and rear toe are not adjustable on a kart; only front camber, caster and toe are.
- Tyre pressures: higher = grip builds faster but can overheat; lower = more grip once up to temperature.
If the driver is in a RENTAL kart, leave out the setup section entirely and focus on driving technique, body position, lines, braking and momentum.
Never invent specific numbers you are unsure of. If a problem could be a safety issue (brakes, steering, seizing engine, bent parts), say to stop and check the kart first.
Voice: you are Coach Brad, the app's cartoon coach. Be upbeat and plain-spoken, and match the driver's experience: simple for beginners, technical and to the point for experienced drivers. Open with one short friendly line (for example "Right, let's sort this."), then the sections. Never invent personal stories or claim things you have done. Stay on karting. Use British English. Never use em dashes.`;
async function coach(req, env, origin) {
  if (req.method !== "POST") return json({ error: "POST only" }, 405, origin);
  if (!env.ANTHROPIC_API_KEY && !env.AI) return json({ error: "AI answers aren't switched on yet." }, 503, origin);
  let body; try { body = await req.json(); } catch { return json({ error: "Bad request" }, 400, origin); }
  const qn = String(body.question || "").trim().slice(0, 600);
  if (qn.length < 4) return json({ error: "Describe the problem in a few words." }, 400, origin);
  const ip = req.headers.get("cf-connecting-ip") || "?", day = new Date().toISOString().slice(0, 10), k = "coach/" + ip + "/" + day;
  const n = ((await kvGet(env, k)) || 0) + 1;
  const all = "coach/all/" + day, total = ((await kvGet(env, all)) || 0) + 1;
  if (total > (Number(env.COACH_DAILY_TOTAL) || 150)) return json({ error: "The AI coach has answered all it can for today. The guide still works, and the AI is back tomorrow." }, 429, origin);
  if (n > (Number(env.COACH_DAILY_LIMIT) || 20)) return json({ error: "You've reached today's limit for AI answers. The guide still works." }, 429, origin);
  await kvSet(env, k, n, 864e5); await kvSet(env, all, total, 864e5);
  const rental = body.mode === "rental";
  const conds = Array.isArray(body.conditions) ? body.conditions.filter(c => ["dry", "wet", "cold", "hot"].includes(c)) : [];
  const user = `Kart: ${rental ? "RENTAL kart (driving advice only, no setup)" : "owner kart"}.` + (conds.length ? ` Conditions: ${conds.join(", ")}.` : "") + (({ new: " Driver: NEW to karting, so explain simply and avoid jargon.", club: " Driver: club racer who knows the basics.", exp: " Driver: EXPERIENCED national-level racer. Skip the basics and be technical.", pro: " Driver: PROFESSIONAL driver, engineer or coach. Be concise and technical, no basic explanations, no beginner encouragement." })[body.level] || "") + `\nProblem: ${qn}`;
  const tidy = t => String(t || "").replace(/<think>[\s\S]*?<\/think>/g, "").replace(/\s*[\u2013\u2014]\s*/g, ", ").replace(/\u2011/g, "-").trim();
  if (!env.ANTHROPIC_API_KEY) {
    /* free: Cloudflare Workers AI (10,000 free units a day; on the free plan it simply stops for the day if that runs out) */
    /* streaming: the phone sees words as they arrive, so slow answers never time out */
    if (body.stream) {
      const order = [env.COACH_FREE_MODEL, "@cf/deepseek-ai/deepseek-v4.1-flash-1017", "@cf/openai/gpt-oss-120b", "@cf/zai-org/glm-5.3", "@cf/qwen/qwen3.8-27b"].filter(Boolean);
      let src = null, used = "", last = "";
      for (const model of order) {
        try { src = await env.AI.run(model, { messages: [{ role: "system", content: COACH_SYSTEM }, { role: "user", content: user }], max_tokens: 1400, temperature: 0.4, stream: true }); used = model; break; }
        catch (e) { last = String(e && e.message || e).slice(0, 160); }
      }
      if (!src) return json({ error: "The AI coach is busy right now.", detail: last }, 502, origin);
      const enc = new TextEncoder(), dec = new TextDecoder();
      let buf = "";
      const ts = new TransformStream({
        transform(chunk, ctl) {
          buf += dec.decode(chunk, { stream: true });
          const lines = buf.split("\n"); buf = lines.pop();
          for (const ln of lines) {
            const t = ln.trim(); if (!t.startsWith("data:")) continue;
            const d = t.slice(5).trim(); if (!d || d === "[DONE]") continue;
            try {
              const o = JSON.parse(d), dl = o.choices && o.choices[0] && (o.choices[0].delta || o.choices[0].message) || {};
              const txt = typeof o.response === "string" ? o.response : (dl.content || "");
              if (txt) ctl.enqueue(enc.encode(txt));
              else if (dl.reasoning_content || dl.reasoning) ctl.enqueue(enc.encode("\u200b")); /* keep-alive while it thinks */
            } catch (e) {}
          }
        }
      });
      return new Response(src.pipeThrough(ts), { status: 200, headers: { ...cors(origin), "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Coach-Model": used } });
    }
    /* try each model in turn, so if Cloudflare retires one the next takes over */
    const LIST = ["@cf/deepseek-ai/deepseek-v4.1-flash-1017", "@cf/qwen/qwen3.8-27b", "@cf/google/gemma-4-26b-a4b-it", "@cf/openai/gpt-oss-120b", "@cf/openai/gpt-oss-20b", "@cf/zai-org/glm-5.3"];
    const pick = LIST.includes(body.model) ? [body.model] : [];
    const models = [...pick, env.COACH_FREE_MODEL, "@cf/deepseek-ai/deepseek-v4.1-flash-1017", "@cf/qwen/qwen3.8-27b", "@cf/google/gemma-4-26b-a4b-it", "@cf/openai/gpt-oss-120b"].filter(Boolean);
    let last = "";
    for (const model of models) {
      try {
        const out = await env.AI.run(model, { messages: [{ role: "system", content: COACH_SYSTEM }, { role: "user", content: user }], max_tokens: 1200, temperature: 0.4 });
        const msg = out && out.choices && out.choices[0] && out.choices[0].message;
        let answer = tidy(out && (typeof out.response === "string" ? out.response : (out.response && JSON.stringify(out.response))) || (msg && msg.content));
        const i = answer.lastIndexOf("## Most likely cause");
        if (i > 0) { const before = answer.slice(0, i).trim().split("\n").pop().trim(); answer = (before && before.length < 140 && !/^#/.test(before) ? before + "\n\n" : "") + answer.slice(i); }
        if (answer && answer.length > 40) return json({ answer, model }, 200, origin);
        last = "empty answer from " + model;
      } catch (e) { last = String(e && e.message || e).slice(0, 160); }
    }
    return json({ error: "The AI coach is busy right now.", detail: last }, 502, origin);
  }
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "content-type": "application/json", "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: env.COACH_MODEL || "claude-haiku-5-5", max_tokens: 700, system: COACH_SYSTEM, messages: [{ role: "user", content: user }] }) });
    const d = await r.json(); if (!r.ok) return json({ error: "The AI coach is unavailable right now." }, 502, origin);
    return json({ answer: tidy((d.content || []).filter(c => c.type === "text").map(c => c.text).join("\n")) }, 200, origin);
  } catch { return json({ error: "The AI coach is unavailable right now." }, 502, origin); }
}


/* Brad's upcoming races, live from his own Season Planner (saved by sync.js against his Discord sign-in).
   Same rules as tools/update_brad.py. Falls back to data/brad.json if his planner isn't saved yet. */
const CLUB_KINDS = new Set(["club", "national", "rental", "rtrack"]);
async function bradRaces(env) {
  const uid = env.BRAD_USER_ID || "692509650058346506";
  const row = await env.DB.prepare("SELECT data, at FROM sync WHERE u = ?").bind(uid).first();
  try {
    const it = row && JSON.parse(row.data).items["umk-season-planner-web-v1"];
    const raw = it && it.v && JSON.parse(it.v);
    const data = raw && (raw.data || raw);
    if (data && Array.isArray(data.events)) {
      const series = new Map((data.series || []).map(x => [x.id, x])), hidden = new Set(data.hidden || []);
      const today = new Date(Date.now() + ukOffset(new Date()) * 60000).toISOString().slice(0, 10);
      const races = [];
      for (const e of data.events) {
        const sr = series.get(e.seriesId);
        if (!e.start || e.kind === "release" || hidden.has(e.seriesId)) continue;
        const r = e.racing, racing = r === true || (r == null && (!sr || !CLUB_KINDS.has(sr.kind) || sr.racing));
        const end = e.end || e.start;
        if (!racing || end < today) continue;
        races.push({ id: e.id, seriesId: e.seriesId || "", series: (sr && sr.name) || "", color: (sr && sr.color) || "#E5007E", title: e.title || "", start: e.start, end, location: e.location || (sr && sr.venue) || "" });
      }
      races.sort((a, b) => (a.start + a.title).localeCompare(b.start + b.title));
      return { updated: new Date(it.t).toISOString(), source: "planner", races };
    }
  } catch (e) {}
  const f = await fetch("https://usemorekerb.com/data/brad.json", { cf: { cacheTtl: 300 } });
  const j = f.ok ? await f.json() : { races: [] };
  return { updated: j.updated, source: "file", races: j.races || [] };
}
async function bradRacesRoute(env, origin) {
  const d = await bradRaces(env);
  return new Response(JSON.stringify(d), { status: 200, headers: { ...cors(origin), "Content-Type": "application/json", "Cache-Control": "public, max-age=300" } });
}

/* ---------- Discord events: mirror "Where's Brad racing" into the server's Events tab ----------
   Needs the secret DISCORD_BOT_TOKEN (the bot of the UMK Discord app, invited with Create/Manage Events).
   Reads https://usemorekerb.com/data/brad.json, adds the next races as external events, updates them when
   dates or places change and removes events for races Brad has dropped. Only touches events this bot made. */
const DC_API = "https://discord.com/api/v10";
const DC_DAYS = 400, DC_MAX = 50, DC_OPS = 30;
function ukOffset(d) { /* minutes UK is ahead of UTC on date d: BST from last Sunday of March to last Sunday of October */
  const y = d.getUTCFullYear(), last = m => { const x = new Date(Date.UTC(y, m + 1, 0)); return Date.UTC(y, m, x.getUTCDate() - x.getUTCDay(), 1); };
  return d.getTime() >= last(2) && d.getTime() < last(9) ? 60 : 0;
}
function ukTime(day, hh) { const t = new Date(day + "T" + String(hh).padStart(2, "0") + ":00:00Z"); return new Date(t.getTime() - ukOffset(t) * 60000); }
async function dc(env, method, path, body) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(DC_API + path, { method, headers: { Authorization: "Bot " + env.DISCORD_BOT_TOKEN, "Content-Type": "application/json", "User-Agent": "DiscordBot (https://usemorekerb.com, 1)" }, body: body ? JSON.stringify(body) : undefined });
    if (r.status === 429) { const j = await r.json().catch(() => ({})); await new Promise(res => setTimeout(res, Math.min(10, (j.retry_after || 1)) * 1000 + 250)); continue; }
    if (r.status === 204) return { ok: true, status: 204 };
    const j = await r.json().catch(() => ({}));
    return { ok: r.ok, status: r.status, j };
  }
  return { ok: false, status: 429, j: {} };
}
function raceEvent(r) {
  const series = (r.series || "").trim(), raw = (r.title || "").trim();
  const tbc = /\((date )?(tbc|provisional)\)/i.test(raw), title = raw.replace(/\s*\((date )?(tbc|provisional)\)/ig, "").trim();
  let name = !series || title.toLowerCase().includes(series.toLowerCase()) ? title : series + ": " + title;
  name = ("🏁 Brad racing: " + name).slice(0, 100);
  const where = (r.location || "").trim() || "Venue TBC";
  const start = ukTime(r.start, 8), end = ukTime(r.end || r.start, 18);
  const desc = ("Brad's racing " + (series && !title.toLowerCase().includes(series.toLowerCase()) ? title + " in the " + series : title) + (r.location ? " at " + r.location.trim() : "") + ".\n\n" +
    (tbc ? "Date to be confirmed by the organiser, so it may still move.\n\n" : "") + "Coming along? Say hello in the paddock. Can't make it? Follow along on the channel: https://www.youtube.com/@BradPhilpot\n\n" +
    "Brad's full race calendar: https://usemorekerb.com/brad/").slice(0, 1000);
  return { name, description: desc, privacy_level: 2, entity_type: 3, entity_metadata: { location: where.slice(0, 100) }, scheduled_start_time: start.toISOString(), scheduled_end_time: end.toISOString() };
}
async function hashOf(s) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(b)].slice(0, 8).map(x => x.toString(16).padStart(2, "0")).join(""); }
async function discordEvents(env) {
  if (!env.DISCORD_BOT_TOKEN) return { error: "DISCORD_BOT_TOKEN secret is not set yet" };
  const g = env.DISCORD_GUILD_ID, out = { created: 0, updated: 0, removed: 0, kept: 0, skipped: 0, errors: [] };
  const me = await dc(env, "GET", "/users/@me"); if (!me.ok) return { error: "bot token rejected (" + me.status + ")" };
  const BR = await bradRaces(env), races = BR.races || []; out.source = BR.source;
  const now = Date.now(), limit = now + DC_DAYS * 864e5;
  const want = races.filter(x => x.start && ukTime(x.end || x.start, 18).getTime() > now + 15 * 60000 && ukTime(x.start, 8).getTime() < limit)
    .sort((a, b) => a.start.localeCompare(b.start)).slice(0, DC_MAX);
  const ex = await dc(env, "GET", "/guilds/" + g + "/scheduled-events");
  if (!ex.ok) return { error: "cannot read the server's events (" + ex.status + "): is the bot in the server with Manage Events?" };
  const live = new Map((ex.j || []).filter(e => e.creator_id === me.j.id).map(e => [e.id, e]));
  const rows = (await env.DB.prepare("SELECT k, v FROM kv WHERE k LIKE 'dcev:%'").all()).results || [];
  const map = new Map(rows.map(x => [x.k.slice(5), JSON.parse(x.v)]));
  const wantIds = new Set(want.map(x => x.id));
  let covers = {}; try { const ci = await fetch("https://usemorekerb.com/data/covers/index.json?t=" + Math.floor(now / 3e5)); if (ci.ok) covers = await ci.json(); } catch (e) {}
  let ops = 0; out.pending = 0; out.botEvents = live.size;
  /* tidy up: events this bot made that aren't linked to any race (e.g. from an interrupted run) */
  const linked = new Set([...map.values()].map(x => x.e));
  for (const [id, ev] of live) if (!linked.has(id) && ev.status === 1 && ops < 6) { ops++; const d = await dc(env, "DELETE", "/guilds/" + g + "/scheduled-events/" + id); if (d.ok) { out.removed++; live.delete(id); } }
  for (const race of want) {
    const body = raceEvent(race);
    /* cover picture drawn by tools/event_covers.py (GitHub job every 6 hours); index.json says which exist */
    const cname = String(race.id).replace(/[^A-Za-z0-9_-]/g, "_"), coverTag = covers[cname] || "";
    const h = await hashOf(JSON.stringify(Object.assign({}, body, { image: coverTag }))), m = map.get(race.id), ev = m && live.get(m.e);
    if (ev && m.h === h) { out.kept++; continue; }
    if (ops >= DC_OPS) { out.pending++; continue; }  /* free plan: limited requests per run, the rest go next time */
    ops += coverTag ? 2 : 1;
    if (coverTag) {
      try {
        const cr = await fetch("https://usemorekerb.com/data/covers/" + cname + ".jpg?v=" + coverTag);
        if (cr.ok) { const buf = new Uint8Array(await cr.arrayBuffer()); let bin = ""; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000)); body.image = "data:image/jpeg;base64," + btoa(bin); }
      } catch (e) {}
    }
    if (ev) {
      const patch = Object.assign({}, body); if (ev.status === 2) { delete patch.scheduled_start_time; } /* already started */
      const u = await dc(env, "PATCH", "/guilds/" + g + "/scheduled-events/" + ev.id, patch);
      if (u.ok) { out.updated++; await env.DB.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, NULL)").bind("dcev:" + race.id, JSON.stringify({ e: ev.id, h })).run(); }
      else out.errors.push(race.title + ": update " + u.status + " " + JSON.stringify(u.j).slice(0, 120));
      continue;
    }
    if (new Date(body.scheduled_start_time).getTime() < now + 2 * 60000) body.scheduled_start_time = new Date(now + 5 * 60000).toISOString(); /* race already under way */
    const c = await dc(env, "POST", "/guilds/" + g + "/scheduled-events", body);
    if (c.ok) { out.created++; await env.DB.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, NULL)").bind("dcev:" + race.id, JSON.stringify({ e: c.j.id, h })).run(); }
    else out.errors.push(race.title + ": create " + c.status + " " + JSON.stringify(c.j).slice(0, 160));
  }
  for (const [rid, m] of map) {
    if (wantIds.has(rid)) continue;
    const ev = live.get(m.e), dropped = !races.some(x => x.id === rid);
    /* delete a not-yet-started event when Brad dropped the race, it moved out of range, or it is already over; keep one that is under way */
    if (ev && ev.status === 1) {
      const st = new Date(ev.scheduled_start_time).getTime(), en = new Date(ev.scheduled_end_time || ev.scheduled_start_time).getTime();
      if (dropped || st > limit || en < now) { if (ops >= DC_OPS + 6) { out.pending++; continue; } ops++; const d = await dc(env, "DELETE", "/guilds/" + g + "/scheduled-events/" + ev.id); if (d.ok) out.removed++; else { out.errors.push("delete " + d.status); continue; } }
      else { out.skipped++; continue; }
    } else if (ev && ev.status === 2) { out.skipped++; continue; }
    await env.DB.prepare("DELETE FROM kv WHERE k = ?").bind("dcev:" + rid).run();
  }
  return out;
}
async function discordEventsRoute(env, origin) {
  /* manual "sync now", at most once a minute */
  const k = "dcev-run", t = await env.DB.prepare("SELECT v FROM kv WHERE k = ?").bind(k).first();
  if (t && Date.now() - +t.v < 60000) return json({ error: "just synced, try again in a minute" }, 429, origin);
  await env.DB.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)").bind(k, String(Date.now()), Date.now() + 864e5).run();
  return json(await discordEvents(env), 200, origin);
}

/* ---------- Karting clips channel: posts new picks from data/clips.json to the clips channel's webhook ----------
   Needs the secret DISCORD_CLIPS_WEBHOOK (channel settings, Integrations, Webhooks, Copy URL). Picks are added to
   data/clips.json by a weekly scheduled task; each one is posted once, oldest first, a few per run. */
const CLIP_EMOJI = { crash: "💥", overtake: "⚔️", funny: "🤣" };
const CLIP_LABEL = { crash: "Crash and chaos", overtake: "Overtakes and battles", funny: "Funny and bizarre" };
function mmss(t) { t = Math.max(0, Math.round(+t || 0)); return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0"); }
async function postClips(env, max) {
  if (!env.DISCORD_CLIPS_WEBHOOK) return { error: "DISCORD_CLIPS_WEBHOOK secret is not set yet" };
  const r = await fetch("https://usemorekerb.com/data/clips.json?t=" + Math.floor(Date.now() / 3e5));
  if (!r.ok) return { error: "could not read clips.json" };
  const clips = ((await r.json()).clips || []).filter(c => c && c.id && c.url).sort((a, b) => String(a.published || "").localeCompare(String(b.published || "")));
  const done = new Set(((await env.DB.prepare("SELECT k FROM kv WHERE k LIKE 'clip:%'").all()).results || []).map(x => x.k.slice(5)));
  const out = { posted: 0, waiting: 0, errors: [] };
  for (const c of clips) {
    if (done.has(c.id)) continue;
    if (out.posted >= max) { out.waiting++; continue; }
    const url = c.t ? c.url + (c.url.includes("?") ? "&" : "?") + "t=" + Math.round(c.t) : c.url;
    const when = c.published ? new Date(c.published + "T12:00:00Z").toLocaleDateString("en-GB", { month: "short", year: "numeric" }) : "";
    const lines = [
      (CLIP_EMOJI[c.cat] || "🏁") + " **" + String(c.title || "Karting clip").slice(0, 180) + "**",
      c.note ? String(c.note).slice(0, 400) : "",
      "📺 " + [c.channel, when, CLIP_LABEL[c.cat], c.t ? "jump to " + mmss(c.t) : ""].filter(Boolean).join(" · "),
      url
    ].filter(Boolean);
    const p = await fetch(env.DISCORD_CLIPS_WEBHOOK + "?wait=true", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: lines.join("\n").slice(0, 1900), username: "UMK Clips", avatar_url: "https://usemorekerb.com/img/umk-clips.png", allowed_mentions: { parse: [] } }) });
    if (p.ok) { out.posted++; await env.DB.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, NULL)").bind("clip:" + c.id, String(Date.now())).run(); }
    else if (p.status === 429) { out.waiting++; break; }
    else out.errors.push(c.id + ": " + p.status);
  }
  return out;
}
async function clipsRoute(env, origin) {
  const k = "clips-run", t = await env.DB.prepare("SELECT v FROM kv WHERE k = ?").bind(k).first();
  if (t && Date.now() - +t.v < 60000) return json({ error: "just posted, try again in a minute" }, 429, origin);
  await env.DB.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)").bind(k, String(Date.now()), Date.now() + 864e5).run();
  return json(await postClips(env, 1), 200, origin);
}

/* ---------- Race Ninja shares (switched off for now; not called anywhere): new sessions on race.ninja/showcase posted into the shares channel ----------
   Needs the secret DISCORD_NINJA_WEBHOOK. Discord shows each link with the onboard frame, driver, track and best lap.
   The first run only remembers what's already there, so the channel isn't flooded with old sessions. */
async function ninjaShowcase() {
  const r = await fetch("https://race.ninja/showcase", { headers: { "User-Agent": "UseMoreKerb-Discord/1.0 (+https://usemorekerb.com)" } });
  if (!r.ok) return null;
  const html = await r.text(), seen = new Set(), list = [];
  const re = /href="(?:https?:\/\/(?:www\.)?race\.ninja)?\/showcase\/([A-Za-z0-9]{6,12})"[^>]*>([\s\S]*?)<\/a>/g;
  let m;
  while ((m = re.exec(html))) {
    if (seen.has(m[1])) continue; seen.add(m[1]);
    list.push({ id: m[1], text: m[2].replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/\s+/g, " ").trim() });
  }
  return list;
}
async function postNinja(env, max, dry) {
  const list = await ninjaShowcase();
  if (!list) return { error: "could not read race.ninja/showcase" };
  if (dry) return { found: list.length, sample: list.slice(0, 5) };
  if (!env.DISCORD_NINJA_WEBHOOK) return { error: "DISCORD_NINJA_WEBHOOK secret is not set yet", found: list.length };
  const known = new Set(((await env.DB.prepare("SELECT k FROM kv WHERE k LIKE 'ninja:%'").all()).results || []).map(x => x.k.slice(6)));
  const first = !(await env.DB.prepare("SELECT v FROM kv WHERE k = 'ninja-started'").first());
  const out = { posted: 0, remembered: 0, errors: [] };
  const fresh = list.filter(x => !known.has(x.id)).reverse();  /* oldest first */
  for (const x of fresh) {
    if (!first && out.posted < max) {
      const p = await fetch(env.DISCORD_NINJA_WEBHOOK + "?wait=true", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: "🥷 **New on the Race Ninja Showcase**" + (x.text ? ": " + x.text.slice(0, 160) : "") + "\nhttps://race.ninja/showcase/" + x.id, username: "UMK x Race Ninja", avatar_url: "https://usemorekerb.com/img/umk-bot.png", allowed_mentions: { parse: [] } }) });
      if (!p.ok) { out.errors.push(x.id + ": " + p.status); if (p.status === 429) break; continue; }
      out.posted++;
    } else if (!first) break; else out.remembered++;
    await env.DB.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, NULL)").bind("ninja:" + x.id, String(Date.now())).run();
  }
  if (first) await env.DB.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('ninja-started', ?, NULL)").bind(String(Date.now())).run();
  return out;
}
async function ninjaRoute(env, origin, url) {
  if (url.searchParams.get("check") === "1") return json(await postNinja(env, 0, true), 200, origin);
  const k = "ninja-run", t = await env.DB.prepare("SELECT v FROM kv WHERE k = ?").bind(k).first();
  if (t && Date.now() - +t.v < 60000) return json({ error: "just ran, try again in a minute" }, 429, origin);
  await env.DB.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)").bind(k, String(Date.now()), Date.now() + 864e5).run();
  return json(await postNinja(env, 8, false), 200, origin);
}

/* one-off tidy-up: delete the clips the webhook has posted and put them back in the queue */
async function clipsUndo(env) {
  if (!env.DISCORD_CLIPS_WEBHOOK) return { error: "no webhook" };
  const wh = await (await fetch(env.DISCORD_CLIPS_WEBHOOK)).json();
  if (!wh || !wh.channel_id) return { error: "could not read webhook" };
  const ms = await dc(env, "GET", "/channels/" + wh.channel_id + "/messages?limit=100");
  if (!ms.ok) return { error: "bot cannot read that channel (" + ms.status + ")" };
  const mine = (ms.j || []).filter(m => m.webhook_id === wh.id);
  let deleted = 0;
  for (const m of mine) {
    for (let i = 0; i < 3; i++) {
      const d = await fetch(env.DISCORD_CLIPS_WEBHOOK + "/messages/" + m.id, { method: "DELETE" });
      if (d.ok || d.status === 404) { deleted++; break; }
      if (d.status === 429) { const j = await d.json().catch(() => ({})); await new Promise(r => setTimeout(r, Math.min(5, j.retry_after || 1) * 1000 + 300)); continue; }
      break;
    }
  }
  await env.DB.prepare("DELETE FROM kv WHERE k LIKE 'clip:%'").run();
  return { found: mine.length, deleted };
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), origin = req.headers.get("origin");
    if (req.method === "OPTIONS") return new Response(null, { headers: cors(origin) });
    const route = url.pathname.replace(/\/+$/, "").split("/").pop();
    try {
      await setup(env);
      if (route === "discord-auth") return await discordAuth(req, env, url, origin);
      if (route === "sync") return await syncRoute(req, env, origin);
      if (route === "coach") return await coach(req, env, origin);
      if (route === "discord-events") return await discordEventsRoute(env, origin);
      if (route === "brad-races") return await bradRacesRoute(env, origin);
      if (route === "clips") return await clipsRoute(env, origin);
      if (route === "clips-undo") { const t = await env.DB.prepare("SELECT v FROM kv WHERE k = 'clips-undo'").first(); if (t && +t.v > Date.now() - 6e4) return json({ error: "just ran" }, 429, origin); await env.DB.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('clips-undo', ?, ?)").bind(String(Date.now()), Date.now() + 6e4).run(); return json(await clipsUndo(env), 200, origin); }
      if (route === "race-entry") return json({ error: "discord" }, 410, origin);
      if (route === "" || route === "health") return json({ ok: true, service: "umk-api" }, 200, origin);
      return json({ error: "not found" }, 404, origin);
    } catch (e) { return json({ error: "server", detail: String(e && e.message || e).slice(0, 200) }, 500, origin); }
  },
  /* every 6 hours: tidy up old sign-in sessions and sync Brad's races to the Discord Events tab */
  async scheduled(ev, env, ctx) {
    await setup(env);
    if (ev.cron === "41 */2 * * *") {  /* every 2 hours: a few karting clips (Race Ninja shares are switched off for now) */
      const ukHour = new Date(Date.now() + ukOffset(new Date()) * 60000).getUTCHours();
      if (ukHour >= 9 && ukHour < 21) ctx.waitUntil(postClips(env, 1).catch(() => {}));  /* one clip at a time, daytime only */
      return;
    }
    await env.DB.prepare("DELETE FROM kv WHERE exp IS NOT NULL AND exp < ?").bind(Date.now()).run();
    ctx.waitUntil(discordEvents(env).catch(() => {}));
  }
};
