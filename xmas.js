/* Christmas theme for the Use More Kerb app. Loaded by gate.js on every page; only does anything in December
   (or with ?xmas=1 in the address for testing). Snow can be switched off from the banner on the home page. */
(function () {
  var D = document, now = new Date(), q = location.search;
  var on = now.getMonth() === 11 || /[?&]xmas=1/.test(q);
  if (!on || /[?&]xmas=0/.test(q)) return;
  window.UMK_XMAS = true;
  var SNOWKEY = "umk-xmas-snow";
  function snowOn() { try { return localStorage.getItem(SNOWKEY) !== "off"; } catch (e) { return true; } }
  var reduce = matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- styles ---------- */
  var css = D.createElement("style");
  css.textContent =
    "#xmasSnow{position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9990}" +
    "#xmasLights{position:fixed;left:0;right:0;top:env(safe-area-inset-top,0);height:30px;pointer-events:none;z-index:9991;overflow:hidden}" +
    "#xmasLights svg{display:block;width:100%;height:30px}" +
    "#xmasLights .b{animation:xtw 2.4s ease-in-out infinite}" +
    "#xmasLights .b:nth-child(3n){animation-delay:.8s}#xmasLights .b:nth-child(3n+1){animation-delay:1.6s}" +
    "@keyframes xtw{0%,100%{opacity:1}50%{opacity:.35}}" +
    ".xcap{position:absolute;left:-2px;right:-2px;top:-1px;height:16px;z-index:3;pointer-events:none;background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 16' preserveAspectRatio='none'%3E%3Cpath d='M0 0h120v6c-6 0-7 7-13 7s-6-5-12-5-6 8-13 8-7-6-13-6-6 4-12 4-7-7-14-7-6 6-12 6-6-5-11-5-7 3-12 3-5-2-8-2z' fill='%23fff'/%3E%3C/svg%3E\") top/100% 100% no-repeat;filter:drop-shadow(0 2px 2px rgba(0,0,0,.25));opacity:.95}" +
    ".xban{position:relative;overflow:hidden;display:flex;align-items:center;gap:12px;margin:14px 0 4px;padding:14px 14px 14px 16px;border-radius:18px;color:#fff;" +
    "background:linear-gradient(120deg,#7a0e1c 0%,#4b0a20 45%,#0b3d1f 100%);border:1px solid rgba(255,255,255,.18);box-shadow:0 10px 30px rgba(0,0,0,.35)}" +
    ".xban:before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 12% 30%,rgba(255,255,255,.18) 0 2px,transparent 3px),radial-gradient(circle at 40% 80%,rgba(255,255,255,.14) 0 1.5px,transparent 2.5px),radial-gradient(circle at 70% 20%,rgba(255,255,255,.16) 0 2px,transparent 3px),radial-gradient(circle at 88% 70%,rgba(255,255,255,.12) 0 1.5px,transparent 2.5px);pointer-events:none}" +
    ".xban .tree{flex:none;width:52px;height:62px}" +
    ".xban .tx{flex:1;min-width:0;position:relative}" +
    ".xban b{display:block;font-family:var(--display,inherit);font-size:20px;line-height:1.05;text-transform:uppercase;letter-spacing:.01em}" +
    ".xban small{display:block;margin-top:4px;font-size:13.5px;opacity:.9}" +
    ".xban .cd{display:inline-block;margin-top:7px;font-weight:800;font-size:12.5px;letter-spacing:.06em;background:rgba(255,255,255,.14);border-radius:99px;padding:4px 10px}" +
    ".xban button{position:relative;flex:none;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.25);color:#fff;border-radius:12px;padding:8px 10px;font:inherit;font-size:12px;font-weight:700;line-height:1.15;text-align:center}" +
    ".xban .star{transform-origin:26px 8px;animation:xstar 3s ease-in-out infinite}" +
    "@keyframes xstar{0%,100%{transform:scale(1) rotate(0)}50%{transform:scale(1.15) rotate(10deg)}}" +
    "@media (prefers-reduced-motion: reduce){#xmasLights .b,.xban .star{animation:none}}";
  D.head.appendChild(css);

  /* ---------- falling snow ---------- */
  var cv, raf = 0;
  function startSnow() {
    if (cv || !snowOn()) return;
    cv = D.createElement("canvas"); cv.id = "xmasSnow"; cv.setAttribute("aria-hidden", "true");
    D.body.appendChild(cv);
    var ctx = cv.getContext("2d"), W, H, dpr = Math.min(devicePixelRatio || 1, 2), F = [], last = 0;
    function size() { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener("resize", size);
    var n = reduce ? 0 : Math.round(Math.min(90, Math.max(35, W * H / 9000)));
    for (var i = 0; i < n; i++) F.push(flake(true));
    function flake(any) {
      var r = Math.random() * 2.4 + .8;
      return { x: Math.random() * W, y: any ? Math.random() * H : -6, r: r, vy: .35 + r * .32 + Math.random() * .3, ph: Math.random() * 6.28, sw: .4 + Math.random() * .8, a: .45 + Math.random() * .5 };
    }
    function tick(t) {
      raf = requestAnimationFrame(tick);
      if (t - last < 32) return; /* about 30 frames a second, easy on the battery */
      var dt = Math.min(3, (t - last) / 16.7); last = t;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < F.length; i++) {
        var f = F[i];
        f.y += f.vy * dt; f.ph += .02 * dt; f.x += Math.sin(f.ph) * f.sw * .5 * dt;
        if (f.y > H + 6) { F[i] = flake(false); continue; }
        if (f.x > W + 6) f.x = -6; else if (f.x < -6) f.x = W + 6;
        ctx.globalAlpha = f.a; ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
      }
    }
    if (n) raf = requestAnimationFrame(tick);
    D.addEventListener("visibilitychange", function () { if (!cv) return; if (D.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf && n) { last = 0; raf = requestAnimationFrame(tick); } });
  }
  function stopSnow() { if (!cv) return; cancelAnimationFrame(raf); raf = 0; cv.remove(); cv = null; }

  /* ---------- fairy lights along the top ---------- */
  function lights() {
    var w = 1200, cols = ["#FF0074", "#2BD15A", "#F5C542", "#FFFFFF", "#3A9BFF"], s = "", wire = "M0 4";
    for (var x = 0; x <= w; x += 60) wire += " Q" + (x + 30) + " 22 " + (x + 60) + " 4";
    for (var i = 0, x2 = 30; x2 < w; x2 += 60, i++) {
      var c = cols[i % cols.length];
      s += '<g class="b"><rect x="' + (x2 - 2.5) + '" y="11" width="5" height="4" rx="1" fill="#333"/><ellipse cx="' + x2 + '" cy="20" rx="4.6" ry="6.5" fill="' + c + '"/><ellipse cx="' + x2 + '" cy="20" rx="11" ry="11" fill="' + c + '" opacity=".22"/></g>';
    }
    var el = D.createElement("div"); el.id = "xmasLights"; el.setAttribute("aria-hidden", "true");
    el.innerHTML = '<svg viewBox="0 0 ' + w + ' 30" preserveAspectRatio="xMidYMin slice"><path d="' + wire + '" fill="none" stroke="#1b1b1b" stroke-width="1.6"/>' + s + "</svg>";
    D.body.appendChild(el);
  }

  /* ---------- home page: snow on the tiles, banner with countdown, Santa hat on Coach Brad's tile ---------- */
  var HAT = '<g class="xhat"><path d="M52 44C60 6 120-14 168 2c14 5 22 16 26 30-10-8-22-12-34-12-30 0-68 12-108 24z" fill="#D7192B"/><path d="M168 2c14 5 22 16 26 30" stroke="#9e0f1d" stroke-width="3" fill="none"/>' +
    '<path d="M44 40c40-14 80-22 120-20 6 0 9 4 9 9s-4 9-9 9c-38-2-76 6-114 20-6 2-11-1-12-6s1-10 6-12z" fill="#fff"/><circle cx="196" cy="34" r="12" fill="#fff"/></g>';
  window.UMK_XMAS_HAT = HAT;
  function hub() {
    var nr = D.getElementById("nextRow");
    if (!nr) return false;
    D.querySelectorAll(".tiles .tile").forEach(function (t) { if (!t.querySelector(".xcap")) { var c = D.createElement("i"); c.className = "xcap"; c.setAttribute("aria-hidden", "true"); t.appendChild(c); } });
    var art = D.querySelector('a.tile[href="setup/"] svg.art');
    if (art && !art.querySelector(".xhat")) { art.setAttribute("viewBox", "44 -22 186 204"); var g = art.querySelector("g"); if (g) g.insertAdjacentHTML("beforeend", HAT); }
    if (!D.querySelector(".xban")) {
      var y = now.getFullYear(), xm = new Date(y, 11, 25), days = Math.ceil((xm - new Date(y, now.getMonth(), now.getDate())) / 864e5);
      var cd = days > 1 ? days + " sleeps to Christmas" : days === 1 ? "Christmas Eve! 1 sleep to go" : days === 0 ? "It's Christmas Day!" : "See you on track in " + (y + 1);
      var b = D.createElement("div"); b.className = "xban";
      b.innerHTML = '<svg class="tree" viewBox="0 0 52 62" aria-hidden="true"><path d="M26 6L6 40h12L4 54h44L34 40h12z" fill="#1f9d4c"/><path d="M26 6L14 26h8L10 40h32L30 26h8z" fill="#2BD15A"/><rect x="22" y="54" width="8" height="7" rx="1" fill="#6b3b1f"/>' +
        '<circle cx="18" cy="34" r="2.6" fill="#FF0074"/><circle cx="33" cy="30" r="2.6" fill="#F5C542"/><circle cx="25" cy="44" r="2.6" fill="#fff"/><circle cx="36" cy="48" r="2.6" fill="#FF0074"/><circle cx="14" cy="49" r="2.6" fill="#F5C542"/>' +
        '<path class="star" d="M26 1l2.2 4.6 5 .6-3.7 3.4 1 5-4.5-2.5-4.5 2.5 1-5-3.7-3.4 5-.6z" fill="#F5C542"/></svg>' +
        '<div class="tx"><b>Merry Christmas from Team UMK</b><small>Thanks for racing with us this year</small><span class="cd">\u{1F384} ' + cd + "</span></div>" +
        '<button type="button" class="xsw"></button>';
      nr.insertAdjacentElement("afterend", b);
      var sw = b.querySelector(".xsw");
      var lab = function () { sw.innerHTML = snowOn() ? "❄️<br>Snow on" : "❄️<br>Snow off"; };
      lab();
      sw.onclick = function () { try { localStorage.setItem(SNOWKEY, snowOn() ? "off" : "on"); } catch (e) {} if (snowOn()) startSnow(); else stopSnow(); lab(); };
    }
    return true;
  }

  function go() {
    startSnow();
    var home = !!D.getElementById("nextRow");
    if (home) { lights(); hub(); setTimeout(hub, 1500); }
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", go); else go();
})();
