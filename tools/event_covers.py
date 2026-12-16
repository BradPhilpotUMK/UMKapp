"""Draw a cover picture for each of Brad's upcoming races, for the Discord events the worker keeps in sync.

Writes data/covers/<race id>.jpg (1200 x 480, Discord's 5:2 cover shape) for races in the next 130 days and
removes covers for races that have gone. Run by .github/workflows/event-covers.yml every 6 hours.

Usage: python3 tools/event_covers.py [races.json]   (default: fetch the live list from the worker)
"""
import datetime, hashlib, io, json, pathlib, re, sys, urllib.request
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "covers"
API = "https://umk-api.bradleyphilpotid.workers.dev/brad-races"
W, H, S = 1200, 480, 2          # final size and supersampling for smooth lines
PINK, GREEN, WHITE = (255, 0, 116), (43, 209, 90), (255, 255, 255)
DAYS = 400


def font(name, size):
    for p in ([ROOT / "fonts" / "f1.ttf"] if name == "display" else []) + [
        pathlib.Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"),
        pathlib.Path("/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf")]:
        if p.exists():
            return ImageFont.truetype(str(p), size)
    return ImageFont.load_default()


def hexrgb(h, default=PINK):
    try:
        h = h.lstrip("#")
        return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
    except Exception:
        return default


def norm(t):
    return re.sub(r"[^a-z0-9 ]", " ", (t or "").lower().replace("-", " ")).split()


def find_track(location, tracks, geo):
    loc = " ".join(norm(location))
    first = " ".join(norm((location or "").split(",")[0]))
    best = None
    for t in tracks:
        if t["id"] not in geo or not geo[t["id"]].get("layouts"):
            continue  # only tracks with a clean layout outline
        name = " ".join(norm(t["name"]))
        if name and (f" {name} " in f" {loc} " or (len(first) > 3 and f" {first} " in f" {name} ")):
            if not best or len(name) > len(best[1]):
                best = (t, name)
    return best[0] if best else None


def paths(net):
    out = []
    for p in net:
        pts = [(float(a), float(b)) for a, b in re.findall(r"(-?[\d.]+),(-?[\d.]+)", p)]
        if len(pts) > 1:
            out.append(pts)
    return out


def draw_track(img, track, geo, box, accent):
    g = geo[track["id"]]
    ps = paths([g["layouts"][0]["d"]])
    xs = [x for p in ps for x, _ in p]; ys = [y for p in ps for _, y in p]
    x0, y0, x1, y1 = min(xs), min(ys), max(xs), max(ys)
    bx0, by0, bx1, by1 = box
    sc = min((bx1 - bx0) / (x1 - x0), (by1 - by0) / (y1 - y0))
    ox = bx0 + ((bx1 - bx0) - (x1 - x0) * sc) / 2 - x0 * sc
    oy = by0 + ((by1 - by0) - (y1 - y0) * sc) / 2 - y0 * sc
    pts = [[((x * sc + ox) * S, (y * sc + oy) * S) for x, y in p] for p in ps]
    glow = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    for p in pts:
        gd.line(p, fill=accent + (200,), width=34 * S // 2, joint="curve")
    glow = glow.filter(ImageFilter.GaussianBlur(18 * S))
    line = Image.new("RGBA", (W * S, H * S), (0, 0, 0, 0))
    ld = ImageDraw.Draw(line)
    for p in pts:
        ld.line(p, fill=(10, 10, 12, 255), width=22 * S, joint="curve")
    for p in pts:
        ld.line(p, fill=WHITE + (255,), width=12 * S, joint="curve")
        for q in (p[0], p[-1]):
            r = 6 * S
            ld.ellipse((q[0] - r, q[1] - r, q[0] + r, q[1] + r), fill=WHITE + (255,))
    big = Image.alpha_composite(glow, line).resize((W, H), Image.LANCZOS)
    img.alpha_composite(big)


def draw_flag(img):
    lay = Image.new("RGBA", (700, 520), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    c = 52
    for i in range(10):
        for j in range(7):
            if (i + j) % 2 == 0:
                d.rectangle((60 + i * c, 60 + j * c, 60 + (i + 1) * c, 60 + (j + 1) * c), fill=(255, 255, 255, 230))
            else:
                d.rectangle((60 + i * c, 60 + j * c, 60 + (i + 1) * c, 60 + (j + 1) * c), fill=(20, 20, 22, 230))
    d.rectangle((40, 40, 56, 500), fill=(220, 220, 220, 255))
    lay = lay.rotate(10, resample=Image.BICUBIC, expand=True)
    lay = lay.resize((int(lay.width * .72), int(lay.height * .72)), Image.LANCZOS)
    img.alpha_composite(lay, (10, -10))


def date_line(a, b):
    d1 = datetime.date.fromisoformat(a); d2 = datetime.date.fromisoformat(b or a)
    f = lambda d: d.strftime("%a ") + str(d.day)
    if d1 == d2:
        return f"{f(d1)} {d1:%B %Y}"
    if d1.month == d2.month:
        return f"{f(d1)} to {f(d2)} {d2:%B %Y}"
    return f"{f(d1)} {d1:%b} to {f(d2)} {d2:%b %Y}"


def wrap(draw, text, fnt, width, lines=2):
    words, out, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=fnt) <= width:
            cur = t
        else:
            if cur:
                out.append(cur)
            cur = w
    if cur:
        out.append(cur)
    return out if len(out) <= lines else None


def cover(race, logos, tracks, geo):
    img = Image.new("RGBA", (W, H), (10, 12, 11, 255))
    tile = Image.open(ROOT / "img" / "carbon-weave.png").convert("RGBA").resize((96, 96))
    for x in range(0, W, 96):
        for y in range(0, H, 96):
            img.alpha_composite(tile, (x, y))
    img.alpha_composite(Image.new("RGBA", (W, H), (0, 0, 0, 150)))
    track = find_track(race.get("location"), tracks, geo)
    accent = hexrgb(track.get("accent")) if track else hexrgb(race.get("color"))
    sw, sh = W // 8, H // 8  # soft radial glow, drawn small and scaled up so it has no edge
    a = Image.new("L", (sw, sh), 0)
    for yy in range(sh):
        for xx in range(sw):
            dd = (((xx - sw * .2) / (sw * .55)) ** 2 + ((yy - sh * .45) / (sh * .9)) ** 2) ** .5
            a.putpixel((xx, yy), int(110 * max(0, 1 - dd) ** 1.6))
    glow = Image.new("RGBA", (sw, sh), accent + (0,)); glow.putalpha(a)
    img.alpha_composite(glow.resize((W, H), Image.BICUBIC))
    if track:
        draw_track(img, track, geo, (50, 40, 540, 410), accent)
    else:
        draw_flag(img)
    d = ImageDraw.Draw(img)
    # kerb stripes along the bottom and a thin one along the top
    for y0, hgt in ((H - 30, 30), (0, 10)):
        for i in range(-2, 40):
            x = i * 44
            d.polygon([(x, y0 + hgt), (x + 22, y0 + hgt), (x + 22 + hgt * .5, y0), (x + hgt * .5, y0)], fill=PINK if i % 2 else GREEN)
    # right-hand panel. Discord's event list shows only a middle strip of the cover (about y 120 to 360),
    # so everything that matters is laid out and centred inside that strip.
    X, R = 590, W - 50
    series = (race.get("series") or "").strip()
    title = (race.get("title") or "").strip()
    tbc = bool(re.search(r"\((date )?(tbc|provisional)\)", title, re.I))
    title = re.sub(r"\s*\((date )?(tbc|provisional)\)", "", title, flags=re.I).strip()
    sub = series if series and series.lower() not in title.lower() else ""
    tf, lines = None, None
    for size in (64, 58, 52, 46, 40):
        f = font("display", size)
        if d.textlength(title.upper(), font=f) <= R - X:
            tf, lines = f, [title.upper()]; break
    if not lines:
        for size in (44, 40, 36, 32):
            tf = font("display", size)
            lines = wrap(d, title.upper(), tf, R - X, 2)
            if lines: break
    lines = lines or [title.upper()[:26]]
    th = sum(int(tf.size * 1.1) for _ in lines)
    total = 74 + 12 + th + 8 + 34 + 6 + 30
    y = max(108, 234 - total // 2)
    logo = logos.get(race.get("seriesId") or "")
    tx = X
    if logo and (ROOT / logo).exists():
        lg = Image.open(ROOT / logo).convert("RGBA").resize((66, 66), Image.LANCZOS)
        m = Image.new("L", (66, 66), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, 65, 65), 13, fill=255)
        badge = Image.new("RGBA", (74, 74), (255, 255, 255, 255))
        mm = Image.new("L", (74, 74), 0); ImageDraw.Draw(mm).rounded_rectangle((0, 0, 73, 73), 16, fill=255)
        badge.putalpha(mm); badge.paste(lg, (4, 4), m)
        img.alpha_composite(badge, (X, y))
        tx = X + 90
    d.text((tx, y + (6 if sub else 22)), "BRAD IS RACING", font=font("body", 24), fill=GREEN)
    if sub:
        sf = font("body", 24)
        while d.textlength(sub, font=sf) > R - tx and sf.size > 15:
            sf = font("body", sf.size - 2)
        d.text((tx, y + 40), sub, font=sf, fill=(255, 255, 255, 210))
    y += 74 + 12
    for ln in lines:
        d.text((X, y), ln, font=tf, fill=WHITE)
        y += int(tf.size * 1.1)
    y += 8
    dl = date_line(race["start"], race.get("end"))
    df = font("body", 28)
    room = R - X - (150 if tbc else 0)
    if d.textlength(dl, font=df) > room:  # shorter month names when space is tight
        d1 = datetime.date.fromisoformat(race["start"]); d2 = datetime.date.fromisoformat(race.get("end") or race["start"])
        dl = (f"{d1:%a} {d1.day} to {d2:%a} {d2.day} {d2:%b %Y}" if d1.month == d2.month else f"{d1:%a} {d1.day} {d1:%b} to {d2:%a} {d2.day} {d2:%b %Y}") if d1 != d2 else f"{d1:%a} {d1.day} {d1:%b %Y}"
    d.text((X, y), dl, font=df, fill=WHITE)
    if tbc:
        px = X + d.textlength(dl, font=df) + 14
        tag = font("body", 20)
        tw = d.textlength("DATE TBC", font=tag)
        d.rounded_rectangle((px, y + 2, px + tw + 20, y + 32), 8, fill=PINK)
        d.text((px + 10, y + 6), "DATE TBC", font=tag, fill=WHITE)
    y += 38
    loc = (race.get("location") or "").strip()
    if loc:
        lf = font("body", 26)
        while d.textlength(loc, font=lf) > R - X - 30 and lf.size > 16:
            lf = font("body", lf.size - 2)
        d.ellipse((X, y + 6, X + 16, y + 22), fill=PINK)
        d.text((X + 26, y), loc, font=lf, fill=(255, 255, 255, 215))
    umk = Image.open(ROOT / "img" / "umk.png").convert("RGBA")
    umk = umk.resize((int(umk.width * 34 / umk.height), 34), Image.LANCZOS)
    img.alpha_composite(umk, (W - umk.width - 40, H - 30 - 34 - 18))
    return img.convert("RGB")


def main():
    if len(sys.argv) > 1:
        races = json.load(open(sys.argv[1]))["races"]
    else:
        try:
            req = urllib.request.Request(API, headers={"User-Agent": "umk-covers"})
            races = json.load(urllib.request.urlopen(req, timeout=60))["races"]
        except Exception as e:  # worker unreachable: use the website's copy
            print("live list unavailable:", e)
            races = json.load(open(ROOT / "data" / "brad.json"))["races"]
    master = json.load(open(ROOT / "data" / "races.json"))
    logos = {s["id"]: s.get("logoUrl") for s in master["series"] if s.get("logoUrl")}
    tracks = json.load(open(ROOT / "data" / "tracks.json"))
    geo = json.load(open(ROOT / "data" / "tracks-geo.json"))
    today = datetime.date.today()
    want = [r for r in races if (r.get("end") or r["start"]) >= today.isoformat() and r["start"] <= (today + datetime.timedelta(days=DAYS)).isoformat()]
    OUT.mkdir(parents=True, exist_ok=True)
    keep = set()
    for r in want:
        name = re.sub(r"[^A-Za-z0-9_-]", "_", r["id"]) + ".jpg"
        keep.add(name)
        buf = io.BytesIO()
        cover(r, logos, tracks, geo).save(buf, "JPEG", quality=86)
        p = OUT / name
        if not p.exists() or p.read_bytes() != buf.getvalue():
            p.write_bytes(buf.getvalue())
            print("drew", name, "|", r.get("title"))
    for p in OUT.glob("*.jpg"):
        if p.name not in keep:
            p.unlink()
            print("removed", p.name)
    # list of covers and a fingerprint of each, so the worker only downloads the ones it needs
    idx = {p.stem: hashlib.sha1(p.read_bytes()).hexdigest()[:12] for p in sorted(OUT.glob("*.jpg"))}
    (OUT / "index.json").write_text(json.dumps(idx, indent=1) + "\n")


if __name__ == "__main__":
    main()
