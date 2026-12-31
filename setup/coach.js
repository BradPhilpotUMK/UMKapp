/* Coach Brad: cartoon Brad in his green/pink helmet with the chin camera. coachSVG(mood) returns an SVG string.
   Moods: happy, think, wow, wink, cheer. */
(function () {
  // deterministic pixel camo blocks
  function camo() {
    var out = "", seed = 7, cols = ["#E040C8", "#9B3FE0", "#0E8F3A", "#7CFF9E", "#E040C8"];
    function r() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var i = 0; i < 46; i++) {
      var x = 22 + Math.floor(r() * 16) * 10, y = 18 + Math.floor(r() * 14) * 10, w = 10 * (1 + Math.floor(r() * 3)), h = 10 * (1 + Math.floor(r() * 2));
      out += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + cols[i % cols.length] + '"/>';
    }
    return out;
  }
  var CAMO = camo();
  var SEASON = (function () {
    var f = (location.search.match(/[?&]theme=(xmas|nye|ny|off)\b/) || [])[1] || (/[?&]xmas=1/.test(location.search) ? "xmas" : "");
    if (f) return f === "off" ? "" : f;
    var d = new Date(), m = d.getMonth(), day = d.getDate();
    return m === 11 && day <= 30 ? "xmas" : m === 11 ? "nye" : m === 0 && day <= 3 ? "ny" : "";
  })();
  var XMAS = !!SEASON, PARTY = SEASON === "nye" || SEASON === "ny";
  var PHAT = '<g class="xhat" transform="rotate(14 128 30)"><path d="M100 34 L132 -40 L162 30 Z" fill="#FF0074" stroke="#0a0a0a" stroke-width="3" stroke-linejoin="round"/><path d="M110 12 L150 4 M104 26 L157 18 M118 -6 L143 -11 M125 -22 L137 -25" stroke="#F5C542" stroke-width="7" stroke-linecap="round"/><circle cx="132" cy="-44" r="11" fill="#2BD15A" stroke="#0a0a0a" stroke-width="3"/><path d="M96 34 Q131 44 166 30" stroke="#F5C542" stroke-width="6" fill="none" stroke-linecap="round"/></g>';
  var HAT = '<g class="xhat"><path d="M52 44C60 6 120-14 168 2c14 5 22 16 26 30-10-8-22-12-34-12-30 0-68 12-108 24z" fill="#D7192B"/><path d="M168 2c14 5 22 16 26 30" stroke="#9e0f1d" stroke-width="3" fill="none"/><path d="M44 40c40-14 80-22 120-20 6 0 9 4 9 9s-4 9-9 9c-38-2-76 6-114 20-6 2-11-1-12-6s1-10 6-12z" fill="#fff"/><circle cx="196" cy="34" r="12" fill="#fff"/></g>';
  var EYES = {
    happy: '<path d="M70 104q9-10 18 0M112 104q9-10 18 0" stroke="#1a1a1a" stroke-width="5" fill="none" stroke-linecap="round"/>',
    think: '<ellipse cx="80" cy="103" rx="6" ry="7.5" fill="#1a1a1a"/><ellipse cx="121" cy="103" rx="6" ry="7.5" fill="#1a1a1a"/><circle cx="82.5" cy="100" r="2.2" fill="#fff"/><circle cx="123.5" cy="100" r="2.2" fill="#fff"/><path d="M68 90l20 3M112 92l20-5" stroke="#3a2a20" stroke-width="4" stroke-linecap="round"/>',
    wow: '<circle cx="80" cy="103" r="8.5" fill="#1a1a1a"/><circle cx="121" cy="103" r="8.5" fill="#1a1a1a"/><circle cx="83" cy="99.5" r="3" fill="#fff"/><circle cx="124" cy="99.5" r="3" fill="#fff"/><path d="M69 87q11-6 22 0M110 87q11-6 22 0" stroke="#3a2a20" stroke-width="4" fill="none" stroke-linecap="round"/>',
    wink: '<ellipse class="blink" cx="80" cy="103" rx="6.5" ry="8" fill="#1a1a1a"/><circle cx="83" cy="100" r="2.4" fill="#fff"/><path d="M112 104q9-8 18 0" stroke="#1a1a1a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M69 91q11-5 22 0" stroke="#3a2a20" stroke-width="4" fill="none" stroke-linecap="round"/>',
    cheer: '<path d="M70 106q9-12 18 0M112 106q9-12 18 0" stroke="#1a1a1a" stroke-width="5.5" fill="none" stroke-linecap="round"/><circle cx="66" cy="116" r="6" fill="#ff7aa8" opacity=".55"/><circle cx="135" cy="116" r="6" fill="#ff7aa8" opacity=".55"/>'
  };
  window.coachSVG = function (mood) {
    mood = EYES[mood] ? mood : "happy";
    var eyes = mood === "happy" ? '<g class="eyes"><ellipse cx="80" cy="103" rx="6.5" ry="8" fill="#1a1a1a"/><ellipse cx="121" cy="103" rx="6.5" ry="8" fill="#1a1a1a"/><circle cx="83" cy="100" r="2.4" fill="#fff"/><circle cx="124" cy="100" r="2.4" fill="#fff"/></g><path d="M69 90q11-5 22 0M110 90q11-5 22 0" stroke="#3a2a20" stroke-width="4" fill="none" stroke-linecap="round"/>' : EYES[mood];
    return '<svg class="coachsvg mood-' + mood + '" viewBox="' + (PARTY ? '-4 -36 212 266' : XMAS ? '-4 -16 212 246' : '0 0 200 230') + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<defs>' +
      '<clipPath id="cbShell"><path d="M100 14C52 14 22 48 22 96c0 26 6 46 18 62 10 13 30 20 60 20s50-7 60-20c12-16 18-36 18-62 0-48-30-82-78-82z"/></clipPath>' +
      '<linearGradient id="cbVisor" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#2FE07A"/><stop offset=".45" stop-color="#3A6BFF"/><stop offset="1" stop-color="#C040E0"/></linearGradient>' +
      '<linearGradient id="cbShine" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '</defs>' +
      // shoulders / race suit
      '<path d="M18 230c2-34 20-52 50-58h64c30 6 48 24 50 58z" fill="#151515"/>' +
      '<path d="M40 230c3-22 12-36 26-44l10 44z" fill="#2BD15A"/><path d="M160 230c-3-22-12-36-26-44l-10 44z" fill="#E040C8"/>' +
      '<path d="M76 172h48l-6 22H82z" fill="#0c0c0c"/>' +
      '<text x="100" y="214" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="15" fill="#fff" letter-spacing="1">UMK</text>' +
      // helmet shell
      '<path d="M100 14C52 14 22 48 22 96c0 26 6 46 18 62 10 13 30 20 60 20s50-7 60-20c12-16 18-36 18-62 0-48-30-82-78-82z" fill="#2BD15A"/>' +
      '<g clip-path="url(#cbShell)">' + CAMO +
      // chin bar dark
      '<path d="M22 128h156v60H22z" fill="#161616"/>' +
      '<rect x="40" y="136" width="14" height="10" fill="#2BD15A"/><rect x="146" y="140" width="12" height="10" fill="#E040C8"/><rect x="60" y="150" width="10" height="10" fill="#9B3FE0"/><rect x="132" y="156" width="10" height="8" fill="#2BD15A"/>' +
      '<path d="M22 20h156v14H22z" fill="#000" opacity=".15"/>' +
      '</g>' +
      // eye port (face)
      '<path d="M50 82c0-6 4-9 10-9h80c6 0 10 3 10 9v28c0 10-6 16-16 16H66c-10 0-16-6-16-16z" fill="#141414"/>' +
      '<path d="M56 86c0-5 3-7 8-7h72c5 0 8 2 8 7v22c0 8-5 12-12 12H68c-7 0-12-4-12-12z" fill="#E9B48C"/>' +
      '<path d="M56 108c0 8 5 12 12 12h64c7 0 12-4 12-12v-4c-6 6-12 7-20 7H76c-8 0-14-1-20-7z" fill="#d79c74"/>' +
      eyes +
      // raised visor
      '<path d="M38 70c6-20 30-32 62-32s56 12 62 32l-6 8c-10-12-30-18-56-18s-46 6-56 18z" fill="url(#cbVisor)" stroke="#111" stroke-width="3"/>' +
      '<path d="M54 56c12-8 28-11 46-11" stroke="url(#cbShine)" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<circle cx="36" cy="80" r="7" fill="#111"/><circle cx="164" cy="80" r="7" fill="#111"/><circle cx="36" cy="80" r="3" fill="#2BD15A"/><circle cx="164" cy="80" r="3" fill="#E040C8"/>' +
      // chin vents
      '<path d="M86 150h28M88 158h24" stroke="#2BD15A" stroke-width="3.5" stroke-linecap="round"/>' +
      // chin camera
      '<g class="cam"><rect x="22" y="136" width="30" height="24" rx="5" fill="#0b0b0b" stroke="#333" stroke-width="2"/><circle cx="30" cy="148" r="8" fill="#222" stroke="#555" stroke-width="2"/><circle cx="30" cy="148" r="4" fill="#3A6BFF"/><circle cx="28.5" cy="146.5" r="1.5" fill="#fff"/><circle class="rec" cx="46" cy="141" r="2.6" fill="#ff3030"/><path d="M52 150h10" stroke="#0b0b0b" stroke-width="5" stroke-linecap="round"/></g>' +
      // helmet outline
      '<path d="M100 14C52 14 22 48 22 96c0 26 6 46 18 62 10 13 30 20 60 20s50-7 60-20c12-16 18-36 18-62 0-48-30-82-78-82z" fill="none" stroke="#0a0a0a" stroke-width="4"/>' +
      '<path d="M70 26c-18 6-30 18-36 34" stroke="#fff" stroke-opacity=".45" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      (mood === "think" ? '<g class="dots"><circle cx="176" cy="30" r="5" fill="#fff"/><circle cx="188" cy="16" r="7" fill="#fff"/></g>' : "") +
      (mood === "cheer" ? '<g fill="#F5C542"><path d="M176 30l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/><path d="M20 26l2 5 5 1-4 3 1 5-4-2-4 2 1-5-4-3 5-1z"/></g>' : "") +
      (PARTY ? PHAT : XMAS ? HAT : '') +
      '</svg>';
  };
})();
