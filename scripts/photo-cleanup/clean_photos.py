"""
Clean phone photos of frames: pure-white background, neutral lenses, blue-coating glare removed.

    pip install rembg onnxruntime pillow numpy opencv-python-headless
    python scripts/photo-cleanup/clean_photos.py scripts/photo-cleanup/manifest.json

manifest.json:
    { "jobs": [ { "src": "public/product/photo.jpeg",
                  "master": "edited-photos/name.jpg",           # optional: full-size edited photo
                  "web": "public/img/skecho/model/v0-0",        # optional: writes .webp (1600x1200) + -sm.webp
                  "repair": false,                              # true: pale/translucent coloured rims were cut off
                  "blueFrame": false,                           # true: frame itself is blue (don't treat blue as glare)
                  "translucent": false } ] }                    # true: clear / crystal frame (outline rebuilt from rim edges)
"""
import json
import os
import sys

import cv2
import numpy as np
from PIL import Image, ImageFilter

E = lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))
_session = None


def smoothstep(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def hue_sat_val(N):
    mx = N.max(2)
    mn = N.min(2)
    d = mx - mn
    s = d / np.maximum(mx, 1e-4)
    R, G, B = N[..., 0], N[..., 1], N[..., 2]
    h = np.zeros_like(mx)
    m = (mx == B) & (d > 1e-4)
    h[m] = 60 * (4 + (R - G)[m] / d[m])
    m = (mx == G) & (mx != B) & (d > 1e-4)
    h[m] = 60 * (2 + (B - R)[m] / d[m])
    m = (mx == R) & (mx != G) & (mx != B) & (d > 1e-4)
    h[m] = (60 * ((G - B)[m] / d[m])) % 360
    return h, s, mx


def model_mask(im):
    global _session
    from rembg import new_session, remove

    if _session is None:
        _session = new_session("isnet-general-use")
    return np.asarray(remove(im, session=_session, only_mask=True)).astype(np.float32) / 255


def clean_mask(m):
    b = (m > 0.5).astype(np.uint8)
    b = cv2.morphologyEx(b, cv2.MORPH_OPEN, E(11))
    n, lab, st, _ = cv2.connectedComponentsWithStats(b)
    if n > 1:  # keep the frame, drop table-edge lines and specks
        areas = st[1:, cv2.CC_STAT_AREA]
        keep = [k + 1 for k, a in enumerate(areas) if a > 0.04 * areas.max()]
        b = np.isin(lab, keep).astype(np.uint8)
    ff = b.copy()
    h, w = b.shape
    mk = np.zeros((h + 2, w + 2), np.uint8)
    cv2.floodFill(ff, mk, (0, 0), 2)  # fill holes (lens openings)
    return np.where(ff == 2, 0, 1).astype(np.uint8)


def bg_model(img, b):
    """smooth model of the table colour, estimated from pixels far from the frame"""
    h, w, _ = img.shape
    s = 4
    sm = cv2.resize(img, (w // s, h // s), interpolation=cv2.INTER_AREA)
    ob = cv2.dilate(b, E(61))
    wt = ((1 - cv2.resize(ob.astype(np.float32), (w // s, h // s), interpolation=cv2.INTER_AREA)) > 0.99).astype(np.float32)
    num = cv2.GaussianBlur(sm * wt[..., None], (0, 0), 35)
    den = cv2.GaussianBlur(wt, (0, 0), 35)
    B = num / np.maximum(den[..., None], 1e-4)
    num2 = cv2.GaussianBlur(sm * wt[..., None], (0, 0), 120)
    den2 = cv2.GaussianBlur(wt, (0, 0), 120)
    B2 = num2 / np.maximum(den2[..., None], 1e-4)
    a = np.clip(den / 0.05, 0, 1)[..., None]
    return cv2.resize(a * B + (1 - a) * B2, (w, h), interpolation=cv2.INTER_CUBIC)


def repair_mask(img, b, B):
    """translucent tinted rims the model missed: chroma differs from the table, next to the mask"""
    r = img / np.maximum(B, 0.05)
    chroma = cv2.GaussianBlur(np.abs(r[..., 0] - r[..., 2]) + np.abs(r[..., 1] - r[..., 2]), (0, 0), 2)
    cand = ((chroma > 0.10) & (cv2.dilate(b, E(81)) > 0)).astype(np.uint8)
    cand = cv2.morphologyEx(cand, cv2.MORPH_OPEN, E(7))
    n, lab, st, _ = cv2.connectedComponentsWithStats(cand)
    touch = cv2.dilate(b, E(9))
    keep = [k for k in range(1, n) if (touch[lab == k] > 0).any()]
    cand = np.isin(lab, keep).astype(np.uint8)
    return cv2.morphologyEx(np.maximum(b, cand), cv2.MORPH_CLOSE, E(15))


def glare_mask(N, b2, spots_only=False):
    h, s, v = hue_sat_val(N)
    R, G, B = N[..., 0], N[..., 1], N[..., 2]
    A = ((B > 0.90) & ((B - R) > 0.28) & (h > 195) & (h < 258) & (s > 0.28)) & (b2 > 0)  # vivid blue glare
    C = ((s > 0.30) & (v > 0.65) & (h > 155) & (h < 207) & (b2 > 0)).astype(np.uint8)  # small cyan marks
    Cc = cv2.morphologyEx(C, cv2.MORPH_CLOSE, E(15))
    n, lab, st, _ = cv2.connectedComponentsWithStats(Cc)
    small = [k for k in range(1, n) if st[k, cv2.CC_STAT_AREA] < 5000]
    C = np.isin(lab, small) & (Cc > 0)
    g = (A | C).astype(np.uint8)
    g = cv2.morphologyEx(g, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(g)
    keep = [k for k in range(1, n) if st[k, cv2.CC_STAT_AREA] >= 25]
    if spots_only:  # blue frames: a long bright-blue shape is the rim itself, never glare
        keep = [k for k in keep if max(st[k, cv2.CC_STAT_WIDTH], st[k, cv2.CC_STAT_HEIGHT]) < 70 and st[k, cv2.CC_STAT_AREA] < 3000]
    spots = np.isin(lab, keep).astype(np.uint8)
    wide = np.zeros_like(spots)  # long thin streaks get a wider clean-up zone
    for k in keep:
        w, h = st[k, cv2.CC_STAT_WIDTH], st[k, cv2.CC_STAT_HEIGHT]
        if max(w, h) > 80 and max(w, h) / max(1, min(w, h)) > 4:
            wide[lab == k] = 1
    return np.maximum(cv2.dilate(spots, E(13)), cv2.dilate(wide, E(33)))


def fill(N, g):
    N8 = cv2.inpaint((N * 255).astype(np.uint8), (g * 255).astype(np.uint8), 6, cv2.INPAINT_TELEA)
    return N8.astype(np.float32) / 255


def specks(N, b2, blue_frame):
    """leftover compact tinted specks: inside neutral lenses, and (non-blue frames) on the frame itself"""
    H, W = N.shape[:2]
    h2, s2, v2 = hue_sat_val(N)
    sm = cv2.resize((s2 * 255).astype(np.uint8), None, fx=0.25, fy=0.25, interpolation=cv2.INTER_AREA)
    smed = cv2.resize(cv2.medianBlur(sm, 21), (W, H), interpolation=cv2.INTER_LINEAR).astype(np.float32) / 255
    cands = [((smed < 0.10) & (s2 > 0.19) & (v2 > 0.60) & (h2 > 150) & (h2 < 262) & (b2 > 0)).astype(np.uint8)]
    if not blue_frame:
        R, G, B = N[..., 0], N[..., 1], N[..., 2]
        bn = (B - (R + G) / 2).astype(np.float32)
        q = cv2.resize(bn, None, fx=0.25, fy=0.25, interpolation=cv2.INTER_AREA)
        med = cv2.medianBlur((np.clip(q, -1, 1) * 127 + 128).astype(np.uint8), 21).astype(np.float32)
        med = cv2.resize((med - 128) / 127, (W, H), interpolation=cv2.INTER_LINEAR)
        cands.append(((bn > 0.085) & (bn - med > 0.085) & (v2 > 0.68) & (h2 > 170) & (h2 < 262) & (b2 > 0)).astype(np.uint8))
    g = np.zeros((H, W), np.uint8)
    for c in cands:
        c = cv2.morphologyEx(c, cv2.MORPH_CLOSE, E(5))
        n, lab, st, _ = cv2.connectedComponentsWithStats(c)
        dt = cv2.distanceTransform(c, cv2.DIST_L2, 3)
        ok = [k for k in range(1, n) if 12 <= st[k, cv2.CC_STAT_AREA] < 4000 and dt[lab == k].max() <= 24]
        g |= np.isin(lab, ok).astype(np.uint8)
    return cv2.dilate(g, E(9))


def find_seams(N, fat):
    """long straight table-edge lines that continue outside the frame: returns a mask of them"""
    H, W = N.shape[:2]
    lum = (0.299 * N[..., 0] + 0.587 * N[..., 1] + 0.114 * N[..., 2])
    g8 = cv2.GaussianBlur((lum * 255).astype(np.uint8), (0, 0), 1.2)
    edges = cv2.Canny(g8, 12, 36)
    near = cv2.dilate(edges, E(5)) > 0
    outside = cv2.dilate(fat, E(41)) == 0
    seam = np.zeros((H, W), np.uint8)
    lines = cv2.HoughLinesP(edges, 1, np.pi / 360, 120, minLineLength=300, maxLineGap=35)
    for l in (lines if lines is not None else []):
        x0, y0, x1, y1 = [float(v) for v in np.asarray(l).reshape(-1)[:4]]
        d = np.array([x1 - x0, y1 - y0]); L = np.hypot(*d)
        if L < 1:
            continue
        d /= L
        ts = np.arange(-3000, 3000, 2.0)
        xs = (x0 + d[0] * ts).astype(int); ys = (y0 + d[1] * ts).astype(int)
        ok = (xs >= 0) & (xs < W) & (ys >= 0) & (ys < H)
        xs, ys = xs[ok], ys[ok]
        support = int(np.count_nonzero(near[ys, xs] & outside[ys, xs]))
        if support >= 120:                       # the line is also visible on the bare table -> it is the table edge
            cv2.line(seam, (int(xs[0]), int(ys[0])), (int(xs[-1]), int(ys[-1])), 1, 9)
    return seam


def edge_outline(img, b):
    """full outline of clear / translucent frames from rim edges (the model mask cuts pieces off them).
    returns (binary outline, soft alpha that keeps rims but drops the table shadow, flat-fielded image)"""
    B = bg_model(img, b)
    N = np.clip(img / np.maximum(B, 0.05), 0, 1)
    lum = (0.299 * N[..., 0] + 0.587 * N[..., 1] + 0.114 * N[..., 2]).astype(np.float32)
    g = cv2.GaussianBlur(lum, (0, 0), 1.5)
    mag = np.hypot(cv2.Sobel(g, cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(g, cv2.CV_32F, 0, 1, ksize=3))
    zone = cv2.dilate(b, E(111))
    cand0 = ((mag > 0.05) & (zone > 0)).astype(np.uint8)
    seam = find_seams(N, cv2.dilate(b, E(31)))
    cand = cand0 & (cv2.dilate(seam, E(7)) == 0)
    cand = cv2.morphologyEx(cand, cv2.MORPH_CLOSE, E(21))
    n, lab, st, _ = cv2.connectedComponentsWithStats(cand)
    touch = cv2.dilate(b, E(61))
    keep = [k for k in range(1, n) if (touch[lab == k] > 0).any() and st[k, cv2.CC_STAT_AREA] > 600]
    cand = np.isin(lab, keep).astype(np.uint8)
    fat = cv2.morphologyEx(np.maximum(b, cand), cv2.MORPH_CLOSE, E(25))
    ff = fat.copy(); h, w = fat.shape; mk = np.zeros((h + 2, w + 2), np.uint8)
    cv2.floodFill(ff, mk, (0, 0), 2)
    fat = np.where(ff == 2, 0, 1).astype(np.uint8)
    dens = cv2.GaussianBlur(((mag > 0.045) & (cv2.dilate(seam, E(7)) == 0)).astype(np.float32), (0, 0), 6)
    near = (cv2.dilate(b, E(95)) > 0).astype(np.float32)
    core = cv2.erode(fat, E(61)).astype(np.float32)  # lens interiors: fully opaque
    alpha = np.maximum(np.maximum(cv2.erode(b, E(3)).astype(np.float32), core), fat * near * np.clip((dens - 0.10) / 0.10, 0, 1))
    return fat, cv2.GaussianBlur(alpha, (0, 0), 1.0), seam


def clean(path, repair=False, blue_frame=False, translucent=False):
    im = Image.open(path).convert("RGB")
    img = np.asarray(im).astype(np.float32) / 255
    b = clean_mask(model_mask(im))
    soft = None
    seam = None
    if translucent:
        b2, soft, seam = edge_outline(img, b)
    else:
        B = bg_model(img, b)
        b2 = repair_mask(img, b, B) if repair else b
    B = bg_model(img, b2)
    N = np.clip(img / np.maximum(B, 0.05), 0, 1)  # flat-field: table -> white
    if seam is not None:                          # table-edge line seen through the lens
        lum0 = 0.299 * N[..., 0] + 0.587 * N[..., 1] + 0.114 * N[..., 2]
        N = fill(N, cv2.dilate(seam, E(5)) & (cv2.erode(b2, E(9)) > 0) & (cv2.erode((lum0 > 0.62).astype(np.uint8), E(3)) > 0))
    N = fill(N, glare_mask(N, b2, spots_only=blue_frame))
    if not blue_frame:  # on blue frames pale-blue rim pieces would be mistaken for specks
        N = fill(N, specks(N, b2, blue_frame))
    mx = N.max(2)
    mn = N.min(2)
    s = (mx - mn) / np.maximum(mx, 1e-4)
    lum = (0.299 * N[..., 0] + 0.587 * N[..., 1] + 0.114 * N[..., 2])[..., None]
    if blue_frame:
        k = smoothstep(s, 0.045, 0.10)
    elif translucent:
        k = smoothstep(s, 0.12, 0.30)   # clear / grey crystal: lens tint is a colour cast, not the frame colour
    else:
        k = smoothstep(s, 0.07, 0.16)   # neutral (lens / crystal) vs coloured
    k = k[..., None]
    N = lum + (N - lum) * (0.15 + 0.85 * k)
    N = N + (1 - N) * ((1 - k[..., 0]) * smoothstep(lum[..., 0], 0.6, 0.85) * (0.45 if blue_frame else 0.8))[..., None]
    if translucent:  # give faint crystal rims real definition without dirtying the lens
        d = 1 - N
        N = np.clip(1 - (d + 0.45 * np.maximum(d - 0.09, 0)), 0, 1)
    al = (soft if soft is not None else cv2.GaussianBlur(cv2.erode(b2, E(3)).astype(np.float32), (0, 0), 1.1))[..., None]
    # soft studio shadow: blurred silhouette pushed down/right, only visible outside the frame
    M = np.float32(b2)
    sh = cv2.GaussianBlur(M, (0, 0), 20)
    sh = cv2.warpAffine(sh, np.float32([[1, 0, 10], [0, 1, 26]]), (sh.shape[1], sh.shape[0]))
    ground = (1 - 0.20 * np.clip(sh, 0, 1))[..., None]
    out = np.clip(N * al + ground * (1 - al), 0, 1)
    out = np.clip((out - 0.5) * 1.04 + 0.5, 0, 1)  # a touch more contrast for a crisp studio look
    ys, xs = np.where(b2 > 0)
    return Image.fromarray((out * 255).astype(np.uint8)), (xs.min(), ys.min(), xs.max(), ys.max())


LOGO = os.path.join(os.path.dirname(os.path.abspath(__file__)), "logo-lockup.png")


def compose(img, bbox, W, H, margin=0.04, logo_w=0.17, band=0.14):
    """product centred below a top band that holds the Hina Optics logo (top-right), like the reference shot"""
    x0, y0, x1, y1 = (int(v) for v in bbox)
    pad = 90  # keep the soft shadow
    crop = img.crop((max(0, x0 - pad), max(0, y0 - pad), min(img.width, x1 + pad), min(img.height, y1 + pad)))
    bw, bh = W * (1 - 2 * margin), H * (1 - band - margin)
    sc = min(bw / crop.width, bh / crop.height)
    crop = crop.resize((round(crop.width * sc), round(crop.height * sc)), Image.LANCZOS)
    crop = crop.filter(ImageFilter.UnsharpMask(1.2, 60, 3))
    canvas = Image.new("RGB", (W, H), "white")
    top = int(H * band + (bh - crop.height) / 2)
    canvas.paste(crop, ((W - crop.width) // 2, top))
    logo = Image.open(LOGO).convert("RGBA")
    lw = int(W * logo_w)
    logo = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
    canvas.paste(logo, (W - lw - int(W * margin * 0.8), int(H * margin * 0.7)), logo)
    return canvas


if __name__ == "__main__":
    man = json.load(open(sys.argv[1], encoding="utf-8"))
    if len(man["jobs"]) > 1 and "--child" not in sys.argv:
        # one photo per process keeps memory low on small machines
        import subprocess, tempfile
        for job in man["jobs"]:
            with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False, encoding="utf-8") as f:
                json.dump({"jobs": [job]}, f)
            subprocess.run([sys.executable, os.path.abspath(__file__), f.name, "--child"], check=True)
            os.unlink(f.name)
        sys.exit(0)
    for job in man["jobs"]:
        img, bbox = clean(job["src"], job.get("repair", False), job.get("blueFrame", False), job.get("translucent", False))
        if job.get("master"):  # square 1:1 like the reference shot
            os.makedirs(os.path.dirname(job["master"]), exist_ok=True)
            compose(img, bbox, 1600, 1600, band=0.15).save(job["master"], quality=94, subsampling=0)
        if job.get("web"):  # 4:3 for the shop pages
            os.makedirs(os.path.dirname(job["web"]), exist_ok=True)
            big = compose(img, bbox, 1600, 1200, band=0.17, logo_w=0.15)
            big.save(job["web"] + ".webp", quality=88, method=6)
            big.resize((600, 450), Image.LANCZOS).save(job["web"] + "-sm.webp", quality=82, method=6)
        print("done", job["src"], flush=True)
