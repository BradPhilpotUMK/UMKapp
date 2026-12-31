/* Seasonal themes for the Use More Kerb app, by the viewer's own local date. Loaded by gate.js on every page.
   1 to 30 Dec: Christmas (snow, fairy lights, snowy tiles, Santa hat on Coach Brad)
   31 Dec: New Year's Eve (fireworks, gold lights, live countdown to midnight, party hat)
   1 to 3 Jan: New Year's Day (confetti then fireworks, "Happy New Year" banner, party hat)
   Otherwise nothing. Test with ?theme=xmas, ?theme=nye, ?theme=ny or ?theme=off in the address. */
(function () {
  var D = document;
  function seasonOf(d) {
    var m = d.getMonth(), day = d.getDate();
    if (m === 11 && day <= 30) return "xmas";
    if (m === 11 && day === 31) return "nye";
    if (m === 0 && day <= 3) return "ny";
    return "";
  }
  var forced = (location.search.match(/[?&]theme=(xmas|nye|ny|off)\b/) || [])[1] || (/[?&]xmas=1/.test(location.search) ? "xmas" : "");
  var S = forced === "off" ? "" : forced || seasonOf(new Date());
  window.UMK_SEASON = S;
  if (!S) return;

  var party = S === "nye" || S === "ny";
  var FXKEY = party ? "umk-ny-fx" : "umk-xmas-snow";  /* separate switches, so turning snow off does not hide the fireworks */
  function fxOn() { try { return localStorage.getItem(FXKEY) !== "off"; } catch (e) { return true; } }
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  var css = D.createElement("style");
  css.textContent =
    "#xmasSnow{position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9990}" +
    "#xmasLights{position:fixed;left:0;right:0;top:env(safe-area-inset-top,0);height:30px;pointer-events:none;z-index:9991;overflow:hidden}" +
    "#xmasLights svg{display:block;width:100%;height:30px}" +
    "#xmasLights .b{animation:xtw 2.4s ease-in-out infinite}" +
    "#xmasLights .b:nth-child(3n){animation-delay:.8s}#xmasLights .b:nth-child(3n+1){animation-delay:1.6s}" +
    "@keyframes xtw{0%,100%{opacity:1}50%{opacity:.35}}" +
    ".xcap{position:absolute;left:-2px;right:-2px;top:-1px;height:16px;z-index:3;pointer-events:none;background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 16' preserveAspectRatio='none'%3E%3Cpath d='M0 0h120v6c-6 0-7 7-13 7s-6-5-12-5-6 8-13 8-7-6-13-6-6 4-12 4-7-7-14-7-6 6-12 6-6-5-11-5-7 3-12 3-5-2-8-2z' fill='%23fff'/%3E%3C/svg%3E\") top/100% 100% no-repeat;filter:drop-shadow(0 2px 2px rgba(0,0,0,.25));opacity:.95}" +
    ".xban{position:relative;overflow:hidden;display:flex;align-items:center;gap:12px;margin:14px 0 4px;padding:14px 14px 14px 16px;border-radius:18px;color:#fff;border:1px solid rgba(255,255,255,.18);box-shadow:0 10px 30px rgba(0,0,0,.35)}" +
    ".xban.xmas{background:linear-gradient(120deg,#7a0e1c 0%,#4b0a20 45%,#0b3d1f 100%)}" +
    ".xban.nye{background:linear-gradient(120deg,#1a1430 0%,#2b1a4a 50%,#3a2a08 100%);border-color:rgba(245,197,66,.45)}" +
    ".xban.ny{background:linear-gradient(120deg,#0b3d1f 0%,#22163d 50%,#4b0a2a 100%);border-color:rgba(245,197,66,.35)}" +
    ".xban:before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 12% 30%,rgba(255,255,255,.18) 0 2px,transparent 3px),radial-gradient(circle at 40% 80%,rgba(255,255,255,.14) 0 1.5px,transparent 2.5px),radial-gradient(circle at 70% 20%,rgba(255,255,255,.16) 0 2px,transparent 3px),radial-gradient(circle at 88% 70%,rgba(255,255,255,.12) 0 1.5px,transparent 2.5px);pointer-events:none}" +
    ".xban .art{flex:none;width:54px;height:62px}" +
    ".xban .tx{flex:1;min-width:0;position:relative}" +
    ".xban b{display:block;font-family:var(--display,inherit);font-size:20px;line-height:1.05;text-transform:uppercase;letter-spacing:.01em}" +
    ".xban small{display:block;margin-top:4px;font-size:13.5px;opacity:.9}" +
    ".xban .cd{display:inline-block;margin-top:7px;font-weight:800;font-size:12.5px;letter-spacing:.06em;background:rgba(255,255,255,.14);border-radius:99px;padding:4px 10px;font-variant-numeric:tabular-nums;color:#fff}" +
    ".xban.nye .cd,.xban.ny .cd{background:rgba(245,197,66,.2);color:#ffe08a}" +
    ".xban a.cd{text-decoration:none}" +
    ".xban button{position:relative;flex:none;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.25);color:#fff;border-radius:12px;padding:8px 10px;font:inherit;font-size:12px;font-weight:700;line-height:1.15;text-align:center}" +
    ".xban .star{transform-origin:center;transform-box:fill-box;animation:xstar 3s ease-in-out infinite}" +
    "@keyframes xstar{0%,100%{transform:scale(1) rotate(0)}50%{transform:scale(1.15) rotate(10deg)}}" +
    "@media (prefers-reduced-motion: reduce){#xmasLights .b,.xban .star{animation:none}}";
  D.head.appendChild(css);

  /* ---------- shared canvas + frame loop ---------- */
  var cv = null, raf = 0;
  function canvas() {
    cv = D.createElement("canvas"); cv.id = "xmasSnow"; cv.setAttribute("aria-hidden", "true");
    D.body.appendChild(cv);
    var ctx = cv.getContext("2d"), o = { ctx: ctx, W: 0, H: 0 }, dpr = Math.min(devicePixelRatio || 1, 2);
    function size() { o.W = innerWidth; o.H = innerHeight; if (!cv) return; cv.width = o.W * dpr; cv.height = o.H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener("resize", size);
    return o;
  }
  var stepFn = null, last = 0;
  function tick(t) {
    raf = requestAnimationFrame(tick);
    if (t - last < 32) return;  /* about 30 frames a second, easy on the battery */
    var dt = last ? Math.min(3, (t - last) / 16.7) : 1; last = t; stepFn(dt);
  }
  function loop(step) { stepFn = step; last = 0; raf = requestAnimationFrame(tick); }
  D.addEventListener("visibilitychange", function () {
    if (!cv) return;
    if (D.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf) { last = 0; raf = requestAnimationFrame(tick); }
  });

  /* ---------- Christmas: falling snow ---------- */
  function startSnow() {
    var o = canvas(), F = [], n = Math.round(Math.min(90, Math.max(35, o.W * o.H / 9000)));
    function flake(any) { var r = Math.random() * 2.4 + .8; return { x: Math.random() * o.W, y: any ? Math.random() * o.H : -6, r: r, vy: .35 + r * .32 + Math.random() * .3, ph: Math.random() * 6.28, sw: .4 + Math.random() * .8, a: .45 + Math.random() * .5 }; }
    for (var i = 0; i < n; i++) F.push(flake(true));
    loop(function (dt) {
      var c = o.ctx; c.clearRect(0, 0, o.W, o.H); c.fillStyle = "#fff";
      for (var i = 0; i < F.length; i++) {
        var f = F[i]; f.y += f.vy * dt; f.ph += .02 * dt; f.x += Math.sin(f.ph) * f.sw * .5 * dt;
        if (f.y > o.H + 6) { F[i] = flake(false); continue; }
        if (f.x > o.W + 6) f.x = -6; else if (f.x < -6) f.x = o.W + 6;
        c.globalAlpha = f.a; c.beginPath(); c.arc(f.x, f.y, f.r, 0, 6.283); c.fill();
      }
    });
  }

  /* ---------- New Year: fireworks, plus a confetti shower on New Year's Day ---------- */
  var COLS = ["#F5C542", "#FF0074", "#2BD15A", "#FFFFFF", "#3A9BFF", "#FFB347"];
  function pick() { return COLS[Math.floor(Math.random() * COLS.length)]; }
  function startFireworks() {
    var o = canvas(), P = [], R = [], C = [], next = 500, clock = 0;
    if (S === "ny") for (var k = 0; k < 140; k++) C.push({ x: Math.random() * o.W, y: -Math.random() * o.H * .8 - 10, vy: 1.2 + Math.random() * 1.6, vx: (Math.random() - .5) * .8, r: Math.random() * 6.28, vr: (Math.random() - .5) * .25, w: 5 + Math.random() * 5, h: 3 + Math.random() * 4, c: pick() });
    function launch() { var tx = o.W * (.15 + Math.random() * .7); R.push({ x: tx + (Math.random() - .5) * 60, y: o.H + 10, tx: tx, ty: o.H * (.12 + Math.random() * .3), c: pick() }); }
    function burst(x, y, c) {
      var n = 46 + Math.floor(Math.random() * 20), c2 = pick();
      for (var i = 0; i < n; i++) { var a = Math.PI * 2 * i / n, s = 1.6 + Math.random() * 2.2; P.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, c: i % 3 ? c : c2 }); }
    }
    loop(function (dt) {
      var c = o.ctx; c.clearRect(0, 0, o.W, o.H);
      clock += dt * 16.7;
      if (clock > next) { launch(); if (Math.random() < .35) setTimeout(launch, 250); clock = 0; next = 1400 + Math.random() * 2600; }
      for (var i = R.length - 1; i >= 0; i--) {
        var r = R[i], dy = r.ty - r.y; r.y += Math.max(-9, dy * .06) * dt; r.x += (r.tx - r.x) * .05 * dt;
        c.globalAlpha = .9; c.fillStyle = r.c; c.beginPath(); c.arc(r.x, r.y, 2.2, 0, 6.283); c.fill();
        if (Math.abs(dy) < 6) { burst(r.x, r.y, r.c); R.splice(i, 1); }
      }
      for (var j = P.length - 1; j >= 0; j--) {
        var p = P[j]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += .035 * dt; p.vx *= .985; p.vy *= .985; p.life -= .011 * dt;
        if (p.life <= 0) { P.splice(j, 1); continue; }
        c.globalAlpha = p.life; c.fillStyle = p.c; c.beginPath(); c.arc(p.x, p.y, 1.9, 0, 6.283); c.fill();
      }
      for (var q = C.length - 1; q >= 0; q--) {
        var f = C[q]; f.y += f.vy * dt; f.x += f.vx * dt + Math.sin(f.y / 30) * .4; f.r += f.vr * dt;
        if (f.y > o.H + 12) { C.splice(q, 1); continue; }  /* one shower only, then just fireworks */
        c.save(); c.globalAlpha = .9; c.translate(f.x, f.y); c.rotate(f.r); c.fillStyle = f.c; c.fillRect(-f.w / 2, -f.h / 2, f.w, f.h); c.restore();
      }
    });
  }
  function startFx() { if (cv || !fxOn() || reduce) return; if (party) startFireworks(); else startSnow(); }
  function stopFx() { if (!cv) return; cancelAnimationFrame(raf); raf = 0; cv.remove(); cv = null; }

  /* ---------- string of lights along the top of the home page ---------- */
  function lights() {
    var w = 1200, cols = party ? ["#F5C542", "#FFFFFF", "#F5C542", "#FF0074", "#FFE08A"] : ["#FF0074", "#2BD15A", "#F5C542", "#FFFFFF", "#3A9BFF"], s = "", wire = "M0 4";
    for (var x = 0; x <= w; x += 60) wire += " Q" + (x + 30) + " 22 " + (x + 60) + " 4";
    for (var i = 0, x2 = 30; x2 < w; x2 += 60, i++) {
      var c = cols[i % cols.length];
      s += '<g class="b"><rect x="' + (x2 - 2.5) + '" y="11" width="5" height="4" rx="1" fill="#333"/><ellipse cx="' + x2 + '" cy="20" rx="4.6" ry="6.5" fill="' + c + '"/><ellipse cx="' + x2 + '" cy="20" rx="11" ry="11" fill="' + c + '" opacity=".22"/></g>';
    }
    var el = D.createElement("div"); el.id = "xmasLights"; el.setAttribute("aria-hidden", "true");
    el.innerHTML = '<svg viewBox="0 0 ' + w + ' 30" preserveAspectRatio="xMidYMin slice"><path d="' + wire + '" fill="none" stroke="#1b1b1b" stroke-width="1.6"/>' + s + "</svg>";
    D.body.appendChild(el);
  }

  /* ---------- hats for Coach Brad on the Race Coach tile ---------- */
  var SANTA = '<g class="xhat"><path d="M52 44C60 6 120-14 168 2c14 5 22 16 26 30-10-8-22-12-34-12-30 0-68 12-108 24z" fill="#D7192B"/><path d="M168 2c14 5 22 16 26 30" stroke="#9e0f1d" stroke-width="3" fill="none"/>' +
    '<path d="M44 40c40-14 80-22 120-20 6 0 9 4 9 9s-4 9-9 9c-38-2-76 6-114 20-6 2-11-1-12-6s1-10 6-12z" fill="#fff"/><circle cx="196" cy="34" r="12" fill="#fff"/></g>';
  var PARTY = '<g class="xhat" transform="rotate(14 128 30)"><path d="M100 34 L132 -40 L162 30 Z" fill="#FF0074" stroke="#0a0a0a" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M110 12 L150 4 M104 26 L157 18 M118 -6 L143 -11 M125 -22 L137 -25" stroke="#F5C542" stroke-width="7" stroke-linecap="round"/>' +
    '<circle cx="132" cy="-44" r="11" fill="#2BD15A" stroke="#0a0a0a" stroke-width="3"/><path d="M96 34 Q131 44 166 30" stroke="#F5C542" stroke-width="6" fill="none" stroke-linecap="round"/></g>';
  window.UMK_XMAS_HAT = party ? PARTY : SANTA;

  function cdText() {
    var now = new Date(), y = now.getFullYear();
    if (S === "xmas") {
      var days = Math.round((new Date(y, 11, 25) - new Date(y, now.getMonth(), now.getDate())) / 864e5);
      return "\u{1F384} " + (days > 1 ? days + " sleeps to Christmas" : days === 1 ? "Christmas Eve! 1 sleep to go" : days === 0 ? "It's Christmas Day!" : "See you on track in " + (y + 1));
    }
    if (S === "nye") {
      var ms = new Date(y + 1, 0, 1) - now;
      if (ms <= 0) return "\u{1F386} Happy New Year!";
      var h = Math.floor(ms / 36e5), m = Math.floor(ms % 36e5 / 6e4), s = Math.floor(ms % 6e4 / 1e3);
      return "\u{1F942} " + (h ? h + "h " : "") + (h || m ? m + "m " : "") + (h ? "" : s + "s ") + "to " + (y + 1);
    }
    return "\u{1F3C1} Plan your " + y + " season \u203A";
  }

  function hub() {
    var nr = D.getElementById("nextRow");
    if (!nr) return;
    if (S === "xmas") D.querySelectorAll(".tiles .tile").forEach(function (t) { if (!t.querySelector(".xcap")) { var c = D.createElement("i"); c.className = "xcap"; c.setAttribute("aria-hidden", "true"); t.appendChild(c); } });
    var art = D.querySelector('a.tile[href="setup/"] svg.art');
    if (art && !art.querySelector(".xhat")) { art.setAttribute("viewBox", party ? "44 -40 186 222" : "44 -22 186 204"); var g = art.querySelector("g"); if (g) g.insertAdjacentHTML("beforeend", window.UMK_XMAS_HAT); }
    if (D.querySelector(".xban")) return;
    var y = new Date().getFullYear(), art2, title, sub;
    if (S === "xmas") {
      art2 = '<svg class="art" viewBox="0 0 52 62" aria-hidden="true"><path d="M26 6L6 40h12L4 54h44L34 40h12z" fill="#1f9d4c"/><path d="M26 6L14 26h8L10 40h32L30 26h8z" fill="#2BD15A"/><rect x="22" y="54" width="8" height="7" rx="1" fill="#6b3b1f"/>' +
        '<circle cx="18" cy="34" r="2.6" fill="#FF0074"/><circle cx="33" cy="30" r="2.6" fill="#F5C542"/><circle cx="25" cy="44" r="2.6" fill="#fff"/><circle cx="36" cy="48" r="2.6" fill="#FF0074"/><circle cx="14" cy="49" r="2.6" fill="#F5C542"/>' +
        '<path class="star" d="M26 1l2.2 4.6 5 .6-3.7 3.4 1 5-4.5-2.5-4.5 2.5 1-5-3.7-3.4 5-.6z" fill="#F5C542"/></svg>';
      title = "Merry Christmas from Team UMK"; sub = "Thanks for racing with us this year";
    } else {
      /* chequered flag with a sparkle: karting's own firework */
      var sq = "";
      for (var r = 0; r < 4; r++) for (var cI = 0; cI < 6; cI++) if ((r + cI) % 2 === 0) sq += '<rect x="' + (9 + cI * 6) + '" y="' + (7 + r * 6) + '" width="6" height="6"/>';
      art2 = '<svg class="art" viewBox="0 0 54 62" aria-hidden="true"><path d="M8 6v54" stroke="#ddd" stroke-width="3" stroke-linecap="round"/><rect x="9" y="7" width="36" height="24" fill="#fff"/><g fill="#111">' + sq + "</g>" +
        '<path class="star" d="M44 36l2 4.4 4.8.6-3.5 3.3.9 4.7-4.2-2.3-4.2 2.3.9-4.7-3.5-3.3 4.8-.6z" fill="#F5C542"/><circle cx="24" cy="44" r="2" fill="#FF0074"/><circle cx="32" cy="52" r="1.6" fill="#2BD15A"/><circle cx="18" cy="54" r="1.4" fill="#fff"/></svg>';
      if (S === "nye") { title = "Happy New Year's Eve from Team UMK"; sub = "Thanks for racing with us in " + y + ". Here's to an even faster " + (y + 1) + "!"; }
      else { title = "Happy New Year from Team UMK"; sub = "Fresh season, fresh tyres. Let's make " + y + " the fastest one yet."; }
    }
    var b = D.createElement("div"); b.className = "xban " + S;
    var cd = S === "ny" ? '<a class="cd" href="planner/">' + cdText() + "</a>" : '<span class="cd">' + cdText() + "</span>";
    b.innerHTML = art2 + '<div class="tx"><b>' + title + "</b><small>" + sub + "</small>" + cd + '</div><button type="button" class="xsw"></button>';
    nr.insertAdjacentElement("afterend", b);
    var sw = b.querySelector(".xsw"), word = party ? "Fireworks" : "Snow", ico = party ? "\u{1F386}" : "\u2744\uFE0F";
    function lab() { sw.innerHTML = ico + "<br>" + word + (fxOn() ? " on" : " off"); }
    lab();
    sw.onclick = function () { try { localStorage.setItem(FXKEY, fxOn() ? "off" : "on"); } catch (e) {} if (fxOn()) startFx(); else stopFx(); lab(); };
    if (S === "nye") {
      var cdEl = b.querySelector(".cd");
      setInterval(function () {
        cdEl.textContent = cdText();
        if (!forced && seasonOf(new Date()) !== "nye") location.reload();  /* midnight: switch to the New Year's Day theme */
      }, 1000);
    }
  }

  function go() {
    startFx();
    if (D.getElementById("nextRow")) { lights(); hub(); setTimeout(hub, 1500); }
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", go); else go();
})();
