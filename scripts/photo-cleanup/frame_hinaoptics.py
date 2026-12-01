"""
Re-frame the finished studio photos in public/hinaoptics so every product card lines up.

For each photo it
  1. finds the small gold "HO" logo that is baked into the picture and erases it,
  2. finds the frame itself (cuts out the background first when the photo has a grey backdrop),
  3. centres it on an identical 4:3 pure-white canvas, sized with the same rules for every photo,
  4. stamps one logo at the same spot (top-right) on every image.

    pip install pillow numpy opencv-python-headless rembg onnxruntime
    python scripts/photo-cleanup/frame_hinaoptics.py            # writes public/img/hinaoptics/NNN(.webp|-sm.webp)
    python scripts/photo-cleanup/frame_hinaoptics.py --debug    # also writes scripts/photo-cleanup/_debug/*.jpg
"""
import os
import sys

import cv2
import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
SRC = os.path.join(ROOT, "public", "hinaoptics")
OUT = os.path.join(ROOT, "public", "img", "hinaoptics")
DEBUG = os.path.join(HERE, "_debug")
LOGO = os.path.join(HERE, "logo-lockup.png")

W, H = 1600, 1200          # big image (4:3, same as the product pages expect)
BAND = 0.17                # top strip kept free for the logo
MARGIN = 0.05              # side / bottom margin
LOGO_W = 0.15              # logo width as a share of W

# photos whose logo can't be found automatically: index -> (x0, y0, x1, y1) as fractions of the photo
LOGO_OVERRIDE = {}


def whiteness(rgb):
    return rgb.min(2)


def find_logo(rgb):
    """bounding box (px) of the baked-in logo, or None. The logo's 'H' is a saturated gold; its glasses are black."""
    h, w = rgb.shape[:2]
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)
    hue, sat, val = hsv[..., 0].astype(int), hsv[..., 1].astype(int), hsv[..., 2].astype(int)
    gold = ((hue >= 14) & (hue <= 28) & (sat > 150) & (val > 150)).astype(np.uint8)  # opencv hue is 0-180
    gold[int(h * 0.38):, :] = 0
    gold[:, : int(w * 0.40)] = 0
    gold = cv2.morphologyEx(gold, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(gold)
    best = None
    for k in range(1, n):
        x, y, bw, bh, area = st[k]
        if area < 0.0006 * w * h or bw < 0.03 * w:
            continue
        # the gold part of the logo is roughly as tall as it is wide (H + half a pair of glasses)
        if not (0.55 < bh / bw < 2.2):
            continue
        score = area - 2.0 * y  # prefer big and near the top
        if best is None or score > best[0]:
            best = (score, x, y, bw, bh)
    if best is None:
        return None
    _, x, y, bw, bh = best
    lw = bw / 0.51                      # the gold half is ~51% of the whole logo width
    lh = lw * 0.614
    x0, x1 = x - 0.01 * lw, x + lw * 1.02
    y1 = y + bh
    y0 = y1 - lh
    return int(max(0, x0)), int(max(0, y0 - 0.03 * lh)), int(min(w, x1)), int(min(h, y1 + 0.04 * lh))


def logo_mask(rgb, box):
    """pixels belonging to the logo: every blob of ink touching the detected box (covers the 'HINA OPTICS' caption and
    the larger glasses some photos carry). Falls back to the plain box if the blob looks like it swallowed the frame."""
    h, w = rgb.shape[:2]
    x0, y0, x1, y1 = box
    m = np.zeros((h, w), np.uint8)
    m[y0:y1, x0:x1] = 1
    ink = (rgb.min(2) < 232).astype(np.uint8)
    ink = cv2.dilate(ink, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(ink)
    hit = np.unique(lab[y0:y1, x0:x1])
    grown = np.isin(lab, [k for k in hit if k != 0]).astype(np.uint8)
    ys, xs = np.where(grown)
    if len(xs) and (xs.max() - xs.min()) < 0.34 * w and (ys.max() - ys.min()) < 0.30 * h:
        m = np.maximum(m, grown)
    # stray bits of the "HINA OPTICS" caption just under the logo: small blobs only, never the frame itself
    bw, bh = x1 - x0, y1 - y0
    near = cv2.dilate((rgb.min(2) < 232).astype(np.uint8), np.ones((5, 5), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(near)
    for k in range(1, n):
        cx, cy, cw, ch, _a = st[k]
        if cw < 1.4 * bw and ch < 0.45 * bh and cx > x0 - 0.5 * bw and y0 - 0.2 * bh < cy < y1 + 1.1 * bh and cy + ch < y1 + 1.4 * bh:
            m[lab == k] = 1
    return cv2.dilate(m, np.ones((9, 9), np.uint8)).astype(bool)


def erase(rgb, mask, fill):
    out = rgb.copy()
    out[mask] = fill
    return out


def has_grey_backdrop(rgb):
    h, w = rgb.shape[:2]
    corners = [rgb[: h // 12, : w // 12], rgb[-h // 12 :, : w // 12], rgb[-h // 12 :, -w // 12 :]]
    return min(np.median(c) for c in corners) < 238


_session = None


def subject_mask(rgb):
    global _session
    from rembg import new_session, remove

    if _session is None:
        _session = new_session("isnet-general-use")
    m = np.asarray(remove(Image.fromarray(rgb), session=_session, only_mask=True)).astype(np.float32) / 255
    b = (m > 0.5).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(b)
    if n > 1:
        areas = st[1:, cv2.CC_STAT_AREA]
        keep = [k + 1 for k, a in enumerate(areas) if a > 0.03 * areas.max()]
        m = m * np.isin(lab, keep)
    return cv2.GaussianBlur(m, (0, 0), 1.2)


def whiten(rgb):
    """level the near-white backdrop to pure white; keep the soft shadow / reflection under the frame"""
    f = rgb.astype(np.float32)
    g = f.min(2)
    bgv = np.percentile(g[g > 200], 60) if (g > 200).any() else 250.0
    f = f * (255.0 / max(bgv, 1.0))
    f = np.clip(f, 0, 255)
    g = f.min(2, keepdims=True)
    t = np.clip((g - 236) / (252 - 236), 0, 1)
    t = t * t * (3 - 2 * t)
    f = f + (255 - f) * t
    return np.clip(f, 0, 255).astype(np.uint8)


def sweep_specks(rgb):
    """whiten tiny isolated bits left over from the baked-in logo"""
    g = rgb.min(2)
    ink = (g < 225).astype(np.uint8)
    ink = cv2.dilate(ink, np.ones((25, 25), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(ink)
    if n <= 2:
        return rgb
    areas = st[1:, cv2.CC_STAT_AREA]
    small = [k + 1 for k, a in enumerate(areas) if a < 0.02 * areas.max()]
    if not small:
        return rgb
    out = rgb.copy()
    out[np.isin(lab, small)] = 255
    return out


def subject_bbox(rgb):
    g = rgb.min(2)
    ink = (g < 215).astype(np.uint8)
    ink = cv2.morphologyEx(ink, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    ink = cv2.dilate(ink, np.ones((25, 25), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(ink)
    if n <= 1:
        return 0, 0, rgb.shape[1], rgb.shape[0]
    areas = st[1:, cv2.CC_STAT_AREA]
    keep = [k + 1 for k, a in enumerate(areas) if a > 0.08 * areas.max()]
    ys, xs = np.where(np.isin(lab, keep))
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def compose(rgb, bbox, logo):
    x0, y0, x1, y1 = (int(v) for v in bbox)
    pad = int(0.035 * max(x1 - x0, y1 - y0))
    h, w = rgb.shape[:2]
    # take a little air around the frame, but never reach into the margins of the photo
    crop = Image.fromarray(rgb).crop((max(0, x0 - pad), max(0, y0 - pad), min(w, x1 + pad), min(h, y1 + pad)))
    bw, bh = W * (1 - 2 * MARGIN), H * (1 - BAND - MARGIN)
    sc = min(bw / (x1 - x0), bh / (y1 - y0))
    crop = crop.resize((round(crop.width * sc), round(crop.height * sc)), Image.LANCZOS)
    crop = crop.filter(ImageFilter.UnsharpMask(1.0, 45, 3))
    canvas = Image.new("RGB", (W, H), "white")
    # centre the frame itself (not the padded crop) in the free area
    fx = (x0 - max(0, x0 - pad)) * sc
    fy = (y0 - max(0, y0 - pad)) * sc
    fw, fh = (x1 - x0) * sc, (y1 - y0) * sc
    left = round((W - fw) / 2 - fx)
    top = round(H * BAND + (bh - fh) / 2 - fy)
    canvas.paste(crop, (left, top))
    lw = int(W * LOGO_W)
    lg = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
    canvas.paste(lg, (W - lw - int(W * MARGIN * 0.8), int(H * MARGIN * 0.7)), lg)
    return canvas


def main():
    debug = "--debug" in sys.argv
    only = [int(a) for a in sys.argv[1:] if a.isdigit()]
    os.makedirs(OUT, exist_ok=True)
    if debug:
        os.makedirs(DEBUG, exist_ok=True)
    logo = Image.open(LOGO).convert("RGBA")
    files = sorted(f for f in os.listdir(SRC) if f.lower().endswith((".jpg", ".jpeg", ".png")))
    for i, f in enumerate(files):
        if only and i not in only:
            continue
        rgb = np.array(Image.open(os.path.join(SRC, f)).convert("RGB"))
        h, w = rgb.shape[:2]
        if i in LOGO_OVERRIDE:
            a, b, c, d = LOGO_OVERRIDE[i]
            box = (int(a * w), int(b * h), int(c * w), int(d * h))
        else:
            box = find_logo(rgb)
        lmask = logo_mask(rgb, box) if box else None
        grey = has_grey_backdrop(rgb)
        status = "logo " + ("none" if box is None else "ok") + (" +cutout" if grey else "")
        if grey:
            # the logo (if any) is erased on the cut-out, so it can't leak into the mask
            m = subject_mask(erase(rgb, lmask, 128) if box else rgb)
            if box:
                m[lmask] = 0
            rgb = (rgb * m[..., None] + 255 * (1 - m[..., None])).astype(np.uint8)
        elif box:
            rgb = erase(rgb, lmask, 255)
        rgb = sweep_specks(whiten(rgb))
        bbox = subject_bbox(rgb)
        out = compose(rgb, bbox, logo)
        name = f"{i + 1:03d}"
        out.save(os.path.join(OUT, name + ".webp"), quality=88, method=6)
        out.resize((600, 450), Image.LANCZOS).save(os.path.join(OUT, name + "-sm.webp"), quality=82, method=6)
        if debug:
            out.resize((800, 600), Image.LANCZOS).save(os.path.join(DEBUG, name + ".jpg"), quality=80)
        print(f"{name} {f}: {status}", flush=True)


if __name__ == "__main__":
    main()
