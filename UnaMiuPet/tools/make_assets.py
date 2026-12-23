#!/usr/bin/env python3
"""桌面寵物素材管線：表情表切格 + 去背 + 縮放 + 名冊。

來源：../../expr-final/*-expr12-final.webp（95 隻，每張 12 表情）
  - 一般表 4 欄 x 3 列；直式表（1376x1824，森林 4 隻）實際為 3 欄 x 4 列，
    依長寬自動判斷，格序皆為 row-major：
    normal happy cheer shy angry hungry attention love satisfied sleepy
    surprised thinking
輸出：
  - ../src/assets/pets/<id>/<expr>.webp  寬 360、透明背景（RGBA WebP）
  - ../src/roster.js                     window.ROSTER = [{id, name, category}]

去背方法（逐格自適應，因為背景不全是深藍星空：有白底/淺藍拼接格，
且多數格子是「框內場景 + 外邊距」結構）：
  1. 偵測內框直線（強梯度整列/整行），只處理框內場景，外邊距全透明；
     結果貼回原格畫布，同一隻 12 表情畫布尺寸一致，切換不跳動。
  2. 背景色場模型：以邊框（上緣+側邊上段+下角，避開角色坐著的下緣中央）
     為種子，迭代擬合 Lab 空間的二次曲面+高斯隆起（暈影/中心光暈），
     IRLS 抗離群 + ridge 正則。
  3. 邊緣 flood-fill：與背景模型 Lab 距離 < 14（或強藍色相的深藍星空
     簽名）且與邊框連通者為背景。
  4. 保護深色毛/羽毛/斗篷不被吃掉：中性深色（黑貓、九官鳥）與高紋理區
     （毛、羽毛、斗篷星紋；背景漸層平滑）不入背景候選。
  5. 封閉背景口袋（光環內側月牙、肢體間）透明，但須強藍/近白且靠近
     真背景，避免吃掉臉部深色眼睛。
  6. 島嶼清理：移除星星/光斑小島與深藍背景殘塊，保留主體與近旁道具
     （旗子、思考泡泡、Zzz、!!、燈泡）。
  7. 羽化：邊緣帶 alpha 依 Lab 距離漸變 + 1px 收縮 + 高斯模糊，
     並以背景色場做去污染（decontamination），避免淺色桌面上出現深色毛邊。

相依：Pillow、numpy、scipy。
用法：python3 tools/make_assets.py [--jobs N] [--only id1,id2]
"""
import argparse
import json
import re
import sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

EXPRESSIONS = ("normal happy cheer shy angry hungry attention love "
               "satisfied sleepy surprised thinking").split()
OUT_WIDTH = 360

APP_DIR = Path(__file__).resolve().parent.parent
SRC_DIR = APP_DIR.parent / "expr-final"
PETS_DIR = APP_DIR / "src" / "assets" / "pets"
ROSTER_JS = APP_DIR / "src" / "roster.js"

CATEGORY_BY_PREFIX = {
    "bird": "鳥類", "cat": "貓", "dog": "狗", "forest": "森林",
    "ocean": "海洋", "fest": "節日", "other": "其他",
    "spirit": "原創精靈", "zodiac": "星座",
}


def category_of(pet_id: str) -> str:
    prefix = re.match(r"[a-z]+", pet_id).group(0)
    return CATEGORY_BY_PREFIX[prefix]


# ---------------------------------------------------------------- color utils
def rgb2lab(arr: np.ndarray) -> np.ndarray:
    a = arr / 255.0
    a = np.where(a > 0.04045, ((a + 0.055) / 1.055) ** 2.4, a / 12.92)
    m = np.array([[0.4124, 0.3576, 0.1805],
                  [0.2126, 0.7152, 0.0722],
                  [0.0193, 0.1192, 0.9505]])
    xyz = (a @ m.T) / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16,
                     500 * (f[..., 0] - f[..., 1]),
                     200 * (f[..., 1] - f[..., 2])], -1)


def basis(h: int, w: int) -> np.ndarray:
    ys, xs = np.mgrid[0:h, 0:w]
    xn = xs / max(w - 1, 1)
    yn = ys / max(h - 1, 1)
    r2 = (xn - .5) ** 2 + (yn - .5) ** 2
    return np.stack([np.ones_like(xn), xn, yn, xn * xn, yn * yn, xn * yn,
                     np.exp(-r2 / 0.06), np.exp(-r2 / 0.20),
                     xn ** 3, yn ** 3], -1)


def fit_field(arr: np.ndarray, mask: np.ndarray, feats: np.ndarray) -> np.ndarray:
    """Robust (IRLS) ridge fit of a smooth color field over mask pixels."""
    idx = np.flatnonzero(mask)
    if len(idx) > 7000:
        idx = idx[:: int(np.ceil(len(idx) / 7000))]
    f = feats.reshape(-1, feats.shape[-1])[idx]
    y = arr.reshape(-1, 3)[idx]
    lam = np.array([1e-6, 1e-4, 1e-4, 3e-3, 3e-3, 3e-3,
                    3e-3, 3e-3, 1e-2, 1e-2]) * len(idx)
    coef = np.linalg.solve(f.T @ f + np.diag(lam), f.T @ y)
    for _ in range(5):
        d = np.sqrt(((y - f @ coef) ** 2).sum(1))
        scale = max(np.median(d) * 1.4826, 2.5)
        wt = 1.0 / np.maximum(1.0, d / (2 * scale))
        fw = f * np.sqrt(wt)[:, None]
        coef = np.linalg.solve(fw.T @ fw + np.diag(lam),
                               fw.T @ (y * np.sqrt(wt)[:, None]))
    return feats @ coef


def border_connected(cand: np.ndarray) -> np.ndarray:
    lab, _ = ndimage.label(cand)
    border = set(np.unique(np.concatenate(
        [lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    if not border:
        return np.zeros_like(cand)
    return np.isin(lab, list(border))


# ------------------------------------------------------------------- framing
def frame_rect(arr: np.ndarray):
    """Detect the inner picture rectangle (frame lines near the cell edge).

    Returns (x0, y0, x1, y1) of the scene inside the frame; full cell when
    the scene is full-bleed. A frame line is a near-full-length straight
    strong edge within the outer 11% of the cell.
    """
    h, w, _ = arr.shape
    gx = np.sqrt(((arr[:, 1:] - arr[:, :-1]) ** 2).sum(-1))
    gy = np.sqrt(((arr[1:] - arr[:-1]) ** 2).sum(-1))
    col_score = (gx > 30).mean(0)
    row_score = (gy > 30).mean(1)
    lim = int(min(h, w) * 0.11)

    def pick(scores, lo, hi, innermost_last):
        cand = [i for i in range(lo, hi) if scores[i] > 0.55]
        if not cand:
            return None
        groups, start, prev = [], cand[0], cand[0]
        for i in cand[1:]:
            if i > prev + 2:
                groups.append((start, prev))
                start = i
            prev = i
        groups.append((start, prev))
        return groups[-1] if innermost_last else groups[0]

    left = pick(col_score, 0, lim, True)
    right = pick(col_score, w - 1 - lim, w - 1, False)
    top = pick(row_score, 0, lim, True)
    bottom = pick(row_score, h - 1 - lim, h - 1, False)
    x0 = left[1] + 1 if left else 0
    x1 = right[0] + 1 if right else w
    y0 = top[1] + 1 if top else 0
    y1 = bottom[0] + 1 if bottom else h
    # sanity: never crop away more than the frame band
    if x1 - x0 < w * 0.7 or y1 - y0 < h * 0.7:
        return 0, 0, w, h
    return x0, y0, x1, y1


# -------------------------------------------------------------- bg removal
def bg_distance(scene: np.ndarray):
    """Lab distance of every pixel to the fitted background color field."""
    h, w, _ = scene.shape
    feats = basis(h, w)
    lab = rgb2lab(scene)
    # Seed border: top + upper sides + bottom corners. The bottom-centre is
    # where a sitting character touches the edge; sampling it would teach
    # the model that fur/cloak is background.
    ring = np.zeros((h, w), bool)
    ring[:4] = True
    ring[: int(h * 0.7), :4] = True
    ring[: int(h * 0.7), -4:] = True
    ring[-4:, : int(w * 0.15)] = True
    ring[-4:, int(w * 0.85):] = True

    def dist(plane):
        clipped = np.clip(plane, [-10, -70, -70], [110, 70, 70])
        return np.sqrt(((lab - clipped) ** 2).sum(-1))

    plane = fit_field(lab, ring, feats)
    d = dist(plane)
    for t in (9.0, 12.0, 14.0):  # grow seeds, refit on real bg pixels
        seeds = border_connected(d < t)
        if seeds.sum() < 500:
            break
        plane = fit_field(lab, seeds, feats)
        d = dist(plane)
    return lab, d


def remove_background(cell: Image.Image) -> Image.Image:
    """Return RGBA image, same size as cell, background transparent."""
    arr = np.asarray(cell.convert("RGB")).astype(float)
    cell_h, cell_w, _ = arr.shape
    x0, y0, x1, y1 = frame_rect(arr)
    scene = arr[y0:y1, x0:x1]
    h, w, _ = scene.shape
    lab, d = bg_distance(scene)

    # Background candidates: close to the bg model, or the strong-blue
    # starry-navy signature (catches glow patches the model underestimates;
    # d<26 keeps navy cloaks/hats, whose d is larger, safe).
    navy = (lab[..., 2] < -17) & (lab[..., 0] < 58) & (d < 26)
    cand = (d < 14) | navy
    # Protect neutral dark fur/feathers (black cat, hill myna).
    cand &= ~((lab[..., 2] > -13) & (lab[..., 0] < 38) & (d > 6.5))
    # Protect textured areas (fur/feather/cloak); bg gradient is smooth.
    gx = np.sqrt(((lab[:, 1:] - lab[:, :-1]) ** 2).sum(-1))
    gy = np.sqrt(((lab[1:] - lab[:-1]) ** 2).sum(-1))
    grad = np.zeros((h, w))
    grad[:, :-1] += gx
    grad[:-1] += gy
    tex = ndimage.uniform_filter((grad > 7).astype(float), size=11)
    cand &= ~((tex > 0.18) & (d > 6.0) & (lab[..., 0] < 48))

    bg = border_connected(cand)  # edge flood-fill

    # Enclosed bg pockets (inside the halo ring, between limbs): clear only
    # strong-blue / near-white pockets close to true background, so dark
    # eyes deep inside the face survive.
    pocket = (d < 11) & ~bg
    labp, np_ = ndimage.label(pocket)
    if np_:
        sizes_p = np.bincount(labp.ravel(), minlength=np_ + 1).astype(float)
        mind = ndimage.minimum(ndimage.distance_transform_edt(~bg),
                               labp, range(np_ + 1))
        mean_b = ndimage.sum_labels(lab[..., 2], labp, range(np_ + 1)) \
            / np.maximum(sizes_p, 1)
        mean_l = ndimage.sum_labels(lab[..., 0], labp, range(np_ + 1)) \
            / np.maximum(sizes_p, 1)
        take = np.zeros(np_ + 1, bool)
        take[1:] = ((mean_b[1:] < -18) | (mean_l[1:] > 88)) & \
                   ((mind[1:] <= 18) | (sizes_p[1:] > 0.02 * h * w))
        bg |= take[labp]

    # Island cleanup: drop stars/sparkles and navy bg remnants, keep the
    # body and nearby props (flag, thought bubble, Zzz, !!, lightbulb).
    fg = ~bg
    lab2, n2 = ndimage.label(fg)
    if n2:
        sizes = np.bincount(lab2.ravel(), minlength=n2 + 1).astype(float)
        mean_d = ndimage.sum_labels(d, lab2, range(n2 + 1)) \
            / np.maximum(sizes, 1)
        navy_frac = ndimage.sum_labels(navy.astype(float), lab2,
                                       range(n2 + 1)) / np.maximum(sizes, 1)
        largest = 1 + int(np.argmax(sizes[1:]))
        keep = np.zeros(n2 + 1, bool)
        keep[largest] = True
        keep |= (sizes >= 0.004 * h * w) & (mean_d > 16)
        for _ in range(2):
            dist = ndimage.distance_transform_edt(~keep[lab2])
            mind = ndimage.minimum(dist, lab2, range(n2 + 1))
            new = (sizes >= 110) & (mind <= 42) & (mean_d > 13)
            if not (new & ~keep).any():
                break
            keep |= new
        patch = (navy_frac > 0.55) & (mean_d < 30) & (sizes < 0.12 * h * w)
        patch[largest] = False
        keep &= ~patch
        fg = keep[lab2]

    # Trim navy ground/frame strip in the outer band.
    band_out = np.zeros((h, w), bool)
    band_out[:6] = band_out[-6:] = True
    band_out[:, :6] = band_out[:, -6:] = True
    fg &= ~(band_out & navy & (d < 20))
    bg = ~fg

    # Alpha: distance-ramped feather in the edge band, slight glow kept.
    alpha = np.where(fg, 1.0, 0.0)
    ramp = np.clip((d - 10.0) / 11.0, 0.12, 1.0)
    band = ndimage.binary_dilation(bg, iterations=3) & fg
    alpha = np.where(band, np.minimum(alpha, ramp), alpha)
    glow = ndimage.binary_dilation(fg, iterations=2) & bg & (d > 10)
    alpha = np.where(glow, np.minimum(
        np.clip((d - 10.0) / 11.0, 0, 1) * 0.8, 0.8), alpha)
    a_img = Image.fromarray((alpha * 255).astype(np.uint8)) \
        .filter(ImageFilter.MinFilter(3)) \
        .filter(ImageFilter.GaussianBlur(1.0))
    alpha = np.asarray(a_img).astype(float) / 255.0

    # Decontaminate edge colors against the fitted bg color field so no
    # dark fringe shows on a light desktop.
    plane_rgb = np.clip(fit_field(scene, bg, basis(h, w)), 0, 255)
    a = alpha[..., None]
    fg_col = np.clip(np.where(a > 0.03,
                              (scene - (1 - a) * plane_rgb)
                              / np.maximum(a, 0.03), 0), 0, 255)
    canvas = np.zeros((cell_h, cell_w, 4), np.uint8)
    canvas[y0:y1, x0:x1] = np.dstack([fg_col, alpha * 255]).astype(np.uint8)
    return Image.fromarray(canvas, "RGBA")


# ------------------------------------------------------------------ pipeline
def sheet_cells(sheet: Image.Image):
    """Split a 12-expression sheet; portrait sheets are 3 cols x 4 rows."""
    width, height = sheet.size
    cols, rows = (3, 4) if height > width else (4, 3)
    cells = []
    for i in range(12):
        r, c = divmod(i, cols)
        x0, x1 = round(c * width / cols), round((c + 1) * width / cols)
        y0, y1 = round(r * height / rows), round((r + 1) * height / rows)
        # inset 2px to drop gridlines between cells
        cells.append(sheet.crop((x0 + 2, y0 + 2, x1 - 2, y1 - 2)))
    canvas_w = round(width / cols) - 4
    canvas_h = round(height / rows) - 4
    return cells, canvas_w, canvas_h


def process_pet(task):
    pet_id, sheet_path = task
    sheet = Image.open(sheet_path).convert("RGB")
    cells, canvas_w, canvas_h = sheet_cells(sheet)
    out_dir = PETS_DIR / pet_id
    out_dir.mkdir(parents=True, exist_ok=True)
    out_h = round(OUT_WIDTH * canvas_h / canvas_w)
    stats = []
    for expr, cell in zip(EXPRESSIONS, cells):
        rgba = remove_background(cell)
        # normalize to the sheet's nominal cell canvas (cells differ by
        # at most 1px from rounding) so all 12 expressions align
        canvas = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
        canvas.paste(rgba, (0, 0))
        small = canvas.resize((OUT_WIDTH, out_h), Image.LANCZOS)
        path = out_dir / f"{expr}.webp"
        small.save(path, "WEBP", quality=90, method=4)
        alpha = np.asarray(small)[..., 3]
        stats.append({
            "id": pet_id, "expr": expr, "bytes": path.stat().st_size,
            "transparent": round(float((alpha < 13).mean()), 4),
            "opaque": round(float((alpha > 242).mean()), 4),
            "size": [OUT_WIDTH, out_h],
        })
    return stats


def read_roster():
    """Names from expr-final/README.md table; category from id prefix."""
    readme = (SRC_DIR / "README.md").read_text(encoding="utf-8")
    roster = []
    for line in readme.splitlines():
        m = re.match(r"\|\s*([\w-]+)-expr12-final\.webp\s*\|\s*([^|]+?)\s*\|",
                     line)
        if m:
            pet_id, name = m.group(1), m.group(2)
            roster.append({"id": pet_id, "name": name,
                           "category": category_of(pet_id)})
    return roster


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--jobs", type=int, default=4)
    ap.add_argument("--only", help="comma-separated pet ids")
    args = ap.parse_args()

    roster = read_roster()
    sheets = {p.name[: -len("-expr12-final.webp")]: p
              for p in SRC_DIR.glob("*-expr12-final.webp")}
    roster_ids = [r["id"] for r in roster]
    if sorted(roster_ids) != sorted(sheets):
        missing = sorted(set(sheets) ^ set(roster_ids))
        sys.exit(f"roster/sheet mismatch: {missing}")
    if len(roster) != 95:
        sys.exit(f"expected 95 pets, got {len(roster)}")

    tasks = [(r["id"], str(sheets[r["id"]])) for r in roster]
    if args.only:
        wanted = set(args.only.split(","))
        tasks = [t for t in tasks if t[0] in wanted]

    PETS_DIR.mkdir(parents=True, exist_ok=True)
    if args.jobs > 1 and len(tasks) > 1:
        with Pool(args.jobs) as pool:
            results = pool.map(process_pet, tasks)
    else:
        results = [process_pet(t) for t in tasks]
    stats = [s for pet_stats in results for s in pet_stats]

    if not args.only:
        ROSTER_JS.parent.mkdir(parents=True, exist_ok=True)
        ROSTER_JS.write_text(
            "window.ROSTER = " + json.dumps(roster, ensure_ascii=False,
                                            indent=1) + ";\n",
            encoding="utf-8")

    total = sum(s["bytes"] for s in stats)
    print(json.dumps({
        "pets": len(tasks), "images": len(stats),
        "total_bytes": total, "total_mb": round(total / 1e6, 2),
        "transparent_min": min(s["transparent"] for s in stats),
        "transparent_max": max(s["transparent"] for s in stats),
        "sizes": sorted({tuple(s["size"]) for s in stats}),
    }, ensure_ascii=False))
    # flag suspicious cells for eyeballing: almost nothing removed, or
    # almost everything removed
    for s in stats:
        if s["transparent"] < 0.08 or s["transparent"] > 0.88:
            print(f"SUSPECT {s['id']} {s['expr']} "
                  f"transparent={s['transparent']}", file=sys.stderr)


if __name__ == "__main__":
    main()
