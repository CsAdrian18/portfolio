# Portfolio v8.2 — "Adrian's Room" (100% Procedural Blender 5.x Lived-In Studio Scene)
# Builds the entire dusk/after-hours studio room from Python code (zero .blend or third-party assets).
#
# Credits: Two-viewpoint Blender camera projection + push-in film technique inspired by
# kayzee-xp by Kshitiz "Kayzee" Mittal (https://github.com/lefotugrapher/kayzee-xp).
# All geometry, procedural textures, materials, lighting, and personal room props built from scratch.
#
# Headless usage:
#   blender --background --factory-startup --python room-src/build_room.py -- corner [label]
#   blender --background --factory-startup --python room-src/build_room.py -- preview [label]
#   blender --background --factory-startup --python room-src/build_room.py -- final
#   blender --background --factory-startup --python room-src/build_room.py -- path

import bpy
import bmesh
import json
import math
import os
import random
import re
import shutil
import sys
import time
import numpy as np
from mathutils import Vector, Euler, Matrix

T_START = time.time()
random.seed(42)

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "build")
os.makedirs(OUT, exist_ok=True)

ARGV = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
MODE = ARGV[0] if ARGV else "preview"
LABEL = ARGV[1] if len(ARGV) > 1 else "chair-preview"

R90 = math.pi / 2.0

# ---------------------------------------------------------------------------
# 1. Factory reset & CPU Cycles setup (tuned for Intel i7-1355U + Iris Xe)
# ---------------------------------------------------------------------------
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"

# Fast, clean CPU path-tracing settings + Intel OpenImageDenoise
scene.cycles.use_denoising = True
try:
    scene.cycles.denoiser = "OPENIMAGEDENOISE"
    scene.cycles.denoising_input_passes = "RGB_ALBEDO_NORMAL"
    scene.cycles.denoising_prefilter = "ACCURATE"
except Exception:
    pass

scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = float(os.environ.get("ADAPTIVE", "0.025"))
scene.cycles.max_bounces = 6
scene.cycles.diffuse_bounces = 3
scene.cycles.glossy_bounces = 3
scene.cycles.transmission_bounces = 4
scene.cycles.transparent_max_bounces = 6
scene.cycles.volume_bounces = 0
scene.cycles.volume_step_rate = 1.5
scene.cycles.sample_clamp_direct = 12.0
scene.cycles.sample_clamp_indirect = 4.5
scene.cycles.use_auto_tile = True
scene.cycles.tile_size = 256

scene.view_settings.view_transform = "AgX"
for candidate_look in ("AgX - Medium High Contrast", "Medium High Contrast"):
    try:
        scene.view_settings.look = candidate_look
        break
    except Exception:
        pass
scene.view_settings.exposure = float(os.environ.get("EXPO", "0.15"))
scene.render.image_settings.file_format = "PNG"


# ---------------------------------------------------------------------------
# 2. Procedural NumPy Bitmap & Texture Synthesis (100% Original In-Memory)
# ---------------------------------------------------------------------------
FONT_5X7 = {
    "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
    "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
    "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
    "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
    "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
    "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
    "6": ["01110", "10000", "11110", "10001", "10001", "10001", "01110"],
    "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
    "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
    "9": ["01110", "10001", "10001", "01111", "00001", "00001", "01110"],
    ":": ["00000", "00100", "00100", "00000", "00100", "00100", "00000"],
    ".": ["00000", "00000", "00000", "00000", "00000", "00100", "00100"],
    "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
    "$": ["00100", "01111", "10100", "01110", "00101", "11110", "00100"],
    " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
    "A": ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
    "B": ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
    "C": ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
    "D": ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
    "E": ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
    "F": ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
    "G": ["01110", "10001", "10000", "10111", "10001", "10001", "01110"],
    "H": ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
    "I": ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
    "J": ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
    "K": ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
    "L": ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
    "M": ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
    "N": ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
    "O": ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
    "P": ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
    "Q": ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
    "R": ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
    "S": ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
    "T": ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
    "U": ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
    "V": ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
    "W": ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
    "X": ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
    "Y": ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
    "Z": ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
}


def draw_pixel_text(arr, text, x0, y0, scale, color, spacing=1):
    h, w, _ = arr.shape
    col = np.array(color, dtype=np.float32)
    cx = x0
    for ch in text.upper():
        glyph = FONT_5X7.get(ch, FONT_5X7[" "])
        for gy, row in enumerate(glyph):
            for gx, bit in enumerate(row):
                if bit == "1":
                    ya = max(0, y0 + gy * scale)
                    yb = min(h, y0 + (gy + 1) * scale)
                    xa = max(0, cx + gx * scale)
                    xb = min(w, cx + (gx + 1) * scale)
                    if ya < yb and xa < xb:
                        arr[ya:yb, xa:xb] = col
        cx += (5 + spacing) * scale


def make_image(name, rgb_arr):
    rgb = np.clip(rgb_arr, 0.0, 1.0).astype(np.float32)
    h, w, _ = rgb.shape
    img = bpy.data.images.new(name, w, h, alpha=False)
    rgba = np.concatenate([rgb, np.ones((h, w, 1), dtype=np.float32)], axis=2)
    img.pixels = rgba[::-1].ravel().tolist()
    img.pack()
    return img


def build_dusk_sky_tex():
    w, h = 1024, 768
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    u, v = xx / w, yy / h  # v=0 top zenith, v=1 horizon bottom

    zenith = np.array([0.016, 0.032, 0.115], np.float32)
    mid = np.array([0.048, 0.088, 0.235], np.float32)
    horizon_violet = np.array([0.19, 0.12, 0.24], np.float32)
    ember = np.array([0.74, 0.29, 0.10], np.float32)

    t1 = np.clip(v * 1.35, 0, 1)[..., None]
    sky = zenith * (1 - t1) + mid * t1
    t2 = np.clip((v - 0.42) * 2.4, 0, 1)[..., None]
    sky = sky * (1 - t2) + horizon_violet * t2
    t3 = np.clip((v - 0.62) * 3.8, 0, 1)[..., None]
    sky = sky * (1 - t3) + ember * t3

    # Warm dusk sun afterglow low on the horizon
    glow = np.exp(-(((u - 0.38) * 2.6) ** 2 + ((v - 0.76) * 5.5) ** 2))[..., None]
    sky += glow * np.array([0.42, 0.16, 0.05], np.float32)

    # Soft evening cloud bands
    cloud = (
        0.5
        + 0.5 * np.sin(u * 11.0 + np.sin(v * 16.0) * 1.2)
    ) * np.exp(-(((v - 0.48) * 5.2) ** 2))
    sky = sky * (1 - 0.22 * cloud[..., None]) + np.array([0.48, 0.29, 0.32], np.float32) * (
        0.22 * cloud[..., None]
    )

    # Distant treeline & low evening city buildings silhouette
    treeline = (
        0.77
        + 0.025 * np.sin(u * 15.0)
        + 0.015 * np.sin(u * 43.0 + 1.3)
        + 0.008 * np.sin(u * 110.0)
    )
    # Add a few subtle distant building blocks
    bldg = np.ones_like(u) * 0.85
    for bx, bw, bh in [
        (0.14, 0.06, 0.70),
        (0.23, 0.05, 0.73),
        (0.52, 0.07, 0.69),
        (0.61, 0.05, 0.72),
        (0.79, 0.08, 0.68),
    ]:
        mask_b = np.abs(u - bx) < (bw / 2)
        bldg = np.where(mask_b, np.minimum(bldg, bh), bldg)

    sil_line = np.minimum(treeline, bldg)
    sil = np.clip((v - sil_line) * 90.0, 0, 1)[..., None]
    dark_sil = np.array([0.025, 0.032, 0.06], np.float32)
    sky = sky * (1 - sil) + dark_sil * sil

    # Tiny warm lit apartment windows in the distant silhouettes
    rng = np.random.RandomState(17)
    for bx, bw, bh in [(0.14, 0.06, 0.70), (0.52, 0.07, 0.69), (0.79, 0.08, 0.68)]:
        for wy in np.linspace(bh + 0.018, 0.82, 5):
            for wx in np.linspace(bx - bw * 0.32, bx + bw * 0.32, 4):
                if rng.rand() < 0.55:
                    wm = (np.abs(u - wx) < 0.0035) & (np.abs(v - wy) < 0.0045)
                    sky[wm] = np.array([0.96, 0.68, 0.32], np.float32)

    return make_image("duskSkyTex", sky)


def build_monitor_screen_tex():
    w, h = 1680, 720
    arr = np.zeros((h, w, 3), dtype=np.float32)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    u, v = xx / w, yy / h

    # Deep midnight studio desktop gradient
    bg_top = np.array([0.035, 0.055, 0.105], np.float32)
    bg_bot = np.array([0.022, 0.032, 0.065], np.float32)
    arr[:] = bg_top * (1 - v[..., None]) + bg_bot * v[..., None]

    # Subtle ambient glow behind windows
    glow = np.exp(-(((u - 0.38) * 2.2) ** 2 + ((v - 0.48) * 2.0) ** 2))[..., None]
    arr += glow * np.array([0.04, 0.06, 0.11], np.float32)

    # Top status bar
    arr[0:38, :] = np.array([0.02, 0.028, 0.05], np.float32)
    arr[38:40, :] = np.array([0.10, 0.14, 0.22], np.float32)
    arr[13:25, 24:36] = np.array([0.92, 0.65, 0.28], np.float32)  # amber dot
    draw_pixel_text(arr, "ADRIAN STUDIO", 48, 12, 2, (0.86, 0.83, 0.76))
    draw_pixel_text(arr, "AFTER 5", w - 140, 12, 2, (0.92, 0.66, 0.31))

    # Left main terminal window
    tx0, ty0, tx1, ty1 = 56, 76, 980, 636
    arr[ty0:ty1, tx0:tx1] = np.array([0.042, 0.062, 0.11], np.float32)
    arr[ty0 : ty0 + 34, tx0:tx1] = np.array([0.06, 0.088, 0.15], np.float32)
    # Border
    arr[ty0 : ty0 + 2, tx0:tx1] = (0.16, 0.22, 0.34)
    arr[ty1 - 2 : ty1, tx0:tx1] = (0.16, 0.22, 0.34)
    arr[ty0:ty1, tx0 : tx0 + 2] = (0.16, 0.22, 0.34)
    arr[ty0:ty1, tx1 - 2 : tx1] = (0.16, 0.22, 0.34)

    draw_pixel_text(arr, "$ BUILD --AFTER-5", tx0 + 28, ty0 + 62, 4, (0.94, 0.68, 0.32))
    # Cursor block
    arr[ty0 + 60 : ty0 + 92, tx0 + 455 : tx0 + 472] = (0.94, 0.68, 0.32)

    # Syntax-highlighted code/log bars inside terminal
    code_rows = [
        (260, (0.45, 0.78, 0.94)),
        (420, (0.68, 0.72, 0.80)),
        (360, (0.42, 0.82, 0.62)),
        (510, (0.68, 0.72, 0.80)),
        (290, (0.92, 0.66, 0.32)),
        (460, (0.52, 0.64, 0.86)),
        (390, (0.42, 0.82, 0.62)),
        (330, (0.68, 0.72, 0.80)),
    ]
    for idx, (bar_w, col) in enumerate(code_rows):
        ry = ty0 + 130 + idx * 44
        arr[ry : ry + 10, tx0 + 32 : tx0 + 92] = (0.26, 0.34, 0.48)
        arr[ry : ry + 10, tx0 + 112 : tx0 + 112 + bar_w] = col

    # Right project summary cards (MajorHub / Sentinel ID / Tolu)
    cards = [
        ("MAJORHUB IOS", (0.92, 0.66, 0.32), 76, 248),
        ("SENTINEL ID", (0.38, 0.74, 0.95), 270, 442),
        ("TOLU LOCAL AI", (0.36, 0.86, 0.72), 464, 636),
    ]
    cx0, cx1 = 1020, 1624
    for title, accent, cy0, cy1 in cards:
        arr[cy0:cy1, cx0:cx1] = (0.052, 0.076, 0.132)
        arr[cy0 : cy0 + 3, cx0:cx1] = accent
        draw_pixel_text(arr, title, cx0 + 24, cy0 + 26, 3, (0.92, 0.90, 0.85))
        arr[cy0 + 74 : cy0 + 84, cx0 + 24 : cx0 + 440] = (0.34, 0.41, 0.54)
        arr[cy0 + 98 : cy0 + 108, cx0 + 24 : cx0 + 340] = (0.24, 0.30, 0.42)
        arr[cy0 + 130 : cy0 + 146, cx0 + 24 : cx0 + 136] = np.array(accent) * 0.45

    return make_image("monitorScreenTex", arr)


def build_tolu_face_tex():
    w, h = 320, 200
    arr = np.zeros((h, w, 3), dtype=np.float32) + np.array([0.02, 0.045, 0.075], np.float32)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    cyan = np.array([0.32, 0.90, 0.98], np.float32)

    # Left & right cute rounded eyes
    for ex in (108.0, 212.0):
        eye = ((xx - ex) / 18.0) ** 2 + ((yy - 82.0) / 22.0) ** 2 < 1.0
        arr[eye] = cyan
        spark = ((xx - (ex - 5)) / 5.0) ** 2 + ((yy - 73.0) / 5.0) ** 2 < 1.0
        arr[spark] = (0.88, 0.99, 1.0)

    # Gentle smile arc
    dx = (xx - 160.0) / 34.0
    arc_y = 126.0 + 16.0 * (1.0 - dx**2)
    smile = (np.abs(dx) < 0.95) & (np.abs(yy - arc_y) < 4.8)
    arr[smile] = cyan

    return make_image("toluFaceTex", arr)


def build_cutting_mat_tex():
    """Textured dark forest-charcoal woven wool-felt desk mat with subtle stitched border & micro-grid."""
    w, h = 1024, 512
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    rng = np.random.RandomState(42)

    base = np.zeros((h, w, 3), dtype=np.float32) + np.array([0.055, 0.145, 0.115], np.float32)
    # Fine herringbone felt weave
    herring = 0.045 * np.sin(xx * 1.4 + np.sin(yy * 0.9) * 1.6) * np.cos(yy * 1.4)
    grain = 0.075 * (rng.rand(h, w).astype(np.float32) - 0.5)
    base *= (1.0 + herring + grain)[..., None]

    stitch_col = np.array([0.38, 0.54, 0.44], np.float32)
    grid_col = np.array([0.24, 0.40, 0.32], np.float32)
    margin = 20
    # Dashed stitched perimeter seam
    dash_x = ((xx[margin : margin + 3, margin : w - margin].astype(np.int32) // 7) % 2) == 0
    base[margin : margin + 3, margin : w - margin][dash_x] = stitch_col
    base[h - margin - 3 : h - margin, margin : w - margin][dash_x] = stitch_col
    dash_y = ((yy[margin : h - margin, margin : margin + 3].astype(np.int32) // 7) % 2) == 0
    base[margin : h - margin, margin : margin + 3][dash_y] = stitch_col
    base[margin : h - margin, w - margin - 3 : w - margin][dash_y] = stitch_col

    # Subtle 40px alignment grid + faint topographic contour waves
    for gx in range(margin + 40, w - margin, 40):
        alpha = 0.24 if ((gx - margin) % 160 == 0) else 0.10
        base[margin + 6 : h - margin - 6, gx : gx + 1] = (
            base[margin + 6 : h - margin - 6, gx : gx + 1] * (1 - alpha) + grid_col * alpha
        )
    for gy in range(margin + 40, h - margin, 40):
        alpha = 0.24 if ((gy - margin) % 160 == 0) else 0.10
        base[gy : gy + 1, margin + 6 : w - margin - 6] = (
            base[gy : gy + 1, margin + 6 : w - margin - 6] * (1 - alpha) + grid_col * alpha
        )
    return make_image("cuttingMatTex", base)


def build_checkered_rug_tex():
    """Textured woven studio rug with subtle geometric kilim bands in warm stone, rust & charcoal (zero brand)."""
    w, h = 1024, 768
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    u, v = xx / w, yy / h
    rng = np.random.RandomState(9)

    charcoal = np.array([0.052, 0.054, 0.064], np.float32)
    stone = np.array([0.34, 0.30, 0.24], np.float32)
    rust = np.array([0.44, 0.19, 0.12], np.float32)
    olive = np.array([0.15, 0.19, 0.13], np.float32)

    arr = np.zeros((h, w, 3), dtype=np.float32) + charcoal

    # Narrow outer woven selvedge border (outer 2.5% = ~4.5cm) so the geometric woven kilim field is visible right under the desk!
    border1 = (np.abs(u - 0.5) > 0.476) | (np.abs(v - 0.5) > 0.476)
    border2 = ((np.abs(u - 0.5) > 0.456) & (np.abs(u - 0.5) < 0.466)) | (
        (np.abs(v - 0.5) > 0.456) & (np.abs(v - 0.5) < 0.466)
    )
    arr[border1] = olive
    arr[border2] = stone * 0.90

    # Geometric woven kilim diamond/chevron bands across the whole rug (including v ~ 0.82..0.94 visible beneath shoes & dumbbells!)
    for vc, col, amp in [
        (0.14, rust, 0.026),
        (0.32, stone, 0.028),
        (0.52, rust, 0.030),
        (0.72, stone, 0.028),
        (0.86, rust, 0.024),
        (0.93, stone, 0.018),
    ]:
        zigzag = vc + amp * (2.0 * np.abs(((u * 18.0) % 1.0) - 0.5) - 0.5)
        band = np.abs(v - zigzag) < 0.012
        arr[band & (~border1)] = col * 0.95
        edge_lines = np.abs(np.abs(v - vc) - 0.030) < 0.004
        arr[edge_lines & (~border1)] = stone * 0.76

    # Tactile warp/weft slubbing weave
    warp = 0.88 + 0.12 * np.sin(xx * 2.6) * np.cos(yy * 1.9)
    slub = 0.10 * (rng.rand(h, w).astype(np.float32) - 0.5)
    arr = np.clip(arr * (warp + slub)[..., None], 0.0, 1.0)

    b = 14
    arr[:b, :] *= 0.68
    arr[-b:, :] *= 0.68
    arr[:, :b] *= 0.68
    arr[:, -b:] *= 0.68
    return make_image("darkRugTex", arr)


def _draw_seg(arr, x0, y0, x1, y1, r, col):
    yy, xx = np.mgrid[0 : arr.shape[0], 0 : arr.shape[1]].astype(np.float32)
    vx, vy = x1 - x0, y1 - y0
    l2 = max(1e-5, vx * vx + vy * vy)
    t = np.clip(((xx - x0) * vx + (yy - y0) * vy) / l2, 0.0, 1.0)
    px, py = x0 + t * vx, y0 + t * vy
    d = np.sqrt((xx - px) ** 2 + (yy - py) ** 2)
    a = np.clip(r + 0.8 - d, 0.0, 1.0)[..., None]
    arr[:] = arr * (1.0 - a) + np.array(col, np.float32) * a


def _draw_oval_stroke(arr, cx, cy, rx, ry, r, col):
    yy, xx = np.mgrid[0 : arr.shape[0], 0 : arr.shape[1]].astype(np.float32)
    ang = np.arctan2((yy - cy) / ry, (xx - cx) / rx)
    px = cx + rx * np.cos(ang)
    py = cy + ry * np.sin(ang)
    d = np.sqrt((xx - px) ** 2 + (yy - py) ** 2)
    a = np.clip(r + 0.8 - d, 0.0, 1.0)[..., None]
    arr[:] = arr * (1.0 - a) + np.array(col, np.float32) * a


def build_poster_1700_tex():
    w, h = 800, 1000
    rng = np.random.RandomState(21)
    paper = np.zeros((h, w, 3), dtype=np.float32) + np.array([0.89, 0.85, 0.77], np.float32)
    paper *= 0.96 + 0.06 * rng.rand(h, w, 1).astype(np.float32)

    ink = np.array([0.09, 0.10, 0.13], np.float32)
    rust = np.array([0.74, 0.36, 0.17], np.float32)
    m = 64
    paper[m : m + 3, m : w - m] = ink * 0.35 + paper[m : m + 3, m : w - m] * 0.65
    paper[h - m - 3 : h - m, m : w - m] = ink * 0.35 + paper[h - m - 3 : h - m, m : w - m] * 0.65
    paper[m : h - m, m : m + 3] = ink * 0.35 + paper[m : h - m, m : m + 3] * 0.65
    paper[m : h - m, w - m - 3 : w - m] = ink * 0.35 + paper[m : h - m, w - m - 3 : w - m] * 0.65

    # Warm geometric half-sun disc graphic above 17:00
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    disc = ((xx - w / 2) ** 2 + (yy - 328.0) ** 2) < (112.0**2)
    paper[disc & (yy < 355.0)] = rust
    paper[370:376, w // 2 - 150 : w // 2 + 150] = ink

    # Smooth editorial vector stroke digits "17:00" (no blocky pixel squares!)
    sw = 8.5
    # '1'
    _draw_seg(paper, 168, 468, 196, 442, sw, ink)
    _draw_seg(paper, 196, 442, 196, 598, sw, ink)
    _draw_seg(paper, 166, 598, 226, 598, sw, ink)
    # '7'
    _draw_seg(paper, 264, 444, 356, 444, sw, ink)
    _draw_seg(paper, 356, 444, 298, 598, sw, ink)
    # ':'
    paper[((xx - 398) ** 2 + (yy - 492) ** 2) < 10.5**2] = ink
    paper[((xx - 398) ** 2 + (yy - 556) ** 2) < 10.5**2] = ink
    # '0'
    _draw_oval_stroke(paper, 482, 521, 44, 77, sw, ink)
    # '0'
    _draw_oval_stroke(paper, 602, 521, 44, 77, sw, ink)

    paper[650:656, w // 2 - 190 : w // 2 + 190] = rust
    draw_pixel_text(paper, "BUILT AFTER 5", 224, 698, 5, ink, spacing=1)
    draw_pixel_text(paper, "STUDIO", 328, 756, 4, (0.34, 0.32, 0.29), spacing=1)
    return make_image("poster1700Tex", paper)


def _continent_mask(u, v):
    """Stylized architectural world-map landmass field (u=0..1 W->E, v=0..1 N->S)."""
    blobs = [
        # North America
        (0.20, 0.26, 0.11, 0.11, -0.3),
        (0.24, 0.36, 0.07, 0.08, 0.2),
        (0.27, 0.46, 0.03, 0.05, 0.4),  # Central America / Panama
        # South America
        (0.32, 0.60, 0.06, 0.13, -0.2),
        (0.30, 0.73, 0.035, 0.09, 0.1),
        # Europe
        (0.50, 0.26, 0.07, 0.065, 0.1),
        (0.46, 0.33, 0.03, 0.035, 0.0),  # Iberia
        # Africa
        (0.51, 0.46, 0.085, 0.09, 0.0),
        (0.54, 0.61, 0.055, 0.11, -0.1),
        # Middle East & Asia
        (0.60, 0.40, 0.05, 0.06, 0.2),
        (0.70, 0.28, 0.15, 0.10, 0.05),
        (0.73, 0.41, 0.09, 0.08, -0.1),
        (0.80, 0.48, 0.05, 0.06, 0.3),
        # Australia
        (0.84, 0.68, 0.065, 0.055, -0.1),
        # Greenland / UK / Japan accents
        (0.37, 0.15, 0.045, 0.04, 0.2),
        (0.88, 0.34, 0.018, 0.04, 0.3),
    ]
    field = np.zeros_like(u)
    coast_noise = (
        0.14 * np.sin(u * 42.0 + v * 19.0)
        + 0.09 * np.sin(u * 87.0 - v * 53.0)
        + 0.05 * np.cos(u * 150.0 + v * 120.0)
    )
    for cx, cy, rx, ry, rot in blobs:
        dx = u - cx
        dy = v - cy
        ca, sa = math.cos(rot), math.sin(rot)
        xr = (dx * ca + dy * sa) / rx
        yr = (-dx * sa + dy * ca) / ry
        d2 = xr * xr + yr * yr
        field = np.maximum(field, 1.0 - np.sqrt(d2))
    return (field + coast_noise * 0.38) > 0.12


def build_poster_world_map_tex():
    w, h = 1100, 760
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    u, v = xx / w, yy / h

    bg = np.zeros((h, w, 3), dtype=np.float32) + np.array([0.082, 0.108, 0.155], np.float32)
    land_col = np.array([0.78, 0.72, 0.60], np.float32)
    grid_col = np.array([0.16, 0.21, 0.29], np.float32)

    # Subtle lat/lon graticule
    for gx in np.linspace(0.1, 0.9, 9):
        px = int(gx * w)
        bg[56 : h - 56, px : px + 1] = grid_col
    for gy in np.linspace(0.16, 0.84, 7):
        py = int(gy * h)
        bg[py : py + 1, 56 : w - 56] = grid_col

    land = _continent_mask(u, v)
    inner = (xx > 56) & (xx < w - 56) & (yy > 56) & (yy < h - 56)
    bg[land & inner] = land_col

    # 6 warm amber pins for Adrian's TCK journey (Panama, Germany, Nigeria, Saudi Arabia, Spain, Florida)
    amber = np.array([0.96, 0.66, 0.24], np.float32)
    pins = [(0.275, 0.47), (0.51, 0.26), (0.515, 0.48), (0.61, 0.41), (0.475, 0.32), (0.265, 0.37)]
    for pu, pv in pins:
        d2 = (xx - pu * w) ** 2 + (yy - pv * h) ** 2
        bg[d2 < 11.0**2] = amber
        bg[(d2 >= 11.0**2) & (d2 < 17.0**2)] = amber * 0.55 + bg[(d2 >= 11.0**2) & (d2 < 17.0**2)] * 0.45

    # Thin cream border
    m = 44
    cream = np.array([0.88, 0.84, 0.75], np.float32)
    bg[m : m + 2, m : w - m] = cream
    bg[h - m - 2 : h - m, m : w - m] = cream
    bg[m : h - m, m : m + 2] = cream
    bg[m : h - m, w - m - 2 : w - m] = cream
    return make_image("posterWorldMapTex", bg)


def build_poster_botanical_tex():
    w, h = 800, 1000
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    u, v = xx / w, yy / h
    rng = np.random.RandomState(33)

    paper = np.zeros((h, w, 3), dtype=np.float32) + np.array([0.91, 0.87, 0.79], np.float32)
    paper *= 0.96 + 0.06 * rng.rand(h, w, 1).astype(np.float32)

    # Warm terracotta arch backdrop
    arch = ((u - 0.5) / 0.29) ** 2 + ((v - 0.46) / 0.24) ** 2 < 1.0
    arch_rect = (np.abs(u - 0.5) < 0.29) & (v >= 0.46) & (v < 0.78)
    paper[arch | arch_rect] = np.array([0.80, 0.56, 0.39], np.float32)

    # Stylized overlapping botanical leaves
    forest = np.array([0.13, 0.27, 0.18], np.float32)
    olive = np.array([0.33, 0.44, 0.26], np.float32)
    for cx, cy, rx, ry, ang, col in [
        (0.44, 0.56, 0.13, 0.22, -0.35, forest),
        (0.57, 0.48, 0.12, 0.21, 0.38, olive),
        (0.49, 0.38, 0.10, 0.17, 0.05, forest),
    ]:
        dx, dy = u - cx, v - cy
        ca, sa = math.cos(ang), math.sin(ang)
        xr = (dx * ca + dy * sa) / rx
        yr = (-dx * sa + dy * ca) / ry
        leaf = (xr * xr + yr * yr) < 1.0
        # Monstera fenestration cutouts
        slits = (np.abs(np.sin(yr * 11.0)) < 0.24) & (np.abs(xr) > 0.28)
        paper[leaf & (~slits)] = col

    return make_image("posterBotanicalTex", paper)


def build_globe_tex():
    w, h = 1024, 512
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    u, v = xx / w, yy / h
    ocean = np.zeros((h, w, 3), dtype=np.float32) + np.array([0.14, 0.32, 0.48], np.float32)
    land = _continent_mask(u, v)
    ocean[land] = np.array([0.48, 0.58, 0.36], np.float32)
    # Subtle equator band
    ocean[h // 2 - 2 : h // 2 + 2, :] = np.array([0.78, 0.58, 0.28], np.float32)
    return make_image("globeTex", ocean)


def _sdf_seg(xx, yy, x0, y0, x1, y1):
    vx, vy = x1 - x0, y1 - y0
    l2 = max(1e-6, vx * vx + vy * vy)
    t = np.clip(((xx - x0) * vx + (yy - y0) * vy) / l2, 0.0, 1.0)
    return np.sqrt((xx - (x0 + t * vx)) ** 2 + (yy - (y0 + t * vy)) ** 2)


def _sdf_arc(xx, yy, cx, cy, r, a0_deg, a1_deg):
    """Signed distance to a circular arc in physical cm space (y down)."""
    dx, dy = xx - cx, yy - cy
    ang = np.degrees(np.arctan2(dy, dx))  # -180..180, 0=+x, 90=+y(down), -90=-y(up)
    # Normalize angle difference relative to arc midpoint
    mid = 0.5 * (a0_deg + a1_deg)
    half_span = 0.5 * abs(a1_deg - a0_deg)
    diff = (ang - mid + 180.0) % 360.0 - 180.0
    in_sector = np.abs(diff) <= half_span
    d_circle = np.abs(np.sqrt(dx * dx + dy * dy) - r)
    a0r, a1r = math.radians(a0_deg), math.radians(a1_deg)
    d_end0 = np.sqrt((dx - r * math.cos(a0r)) ** 2 + (dy - r * math.sin(a0r)) ** 2)
    d_end1 = np.sqrt((dx - r * math.cos(a1r)) ** 2 + (dy - r * math.sin(a1r)) ** 2)
    return np.where(in_sector, d_circle, np.minimum(d_end0, d_end1))


def build_hoodie_ba5_tex():
    """Heavyweight washed-black matte cotton fleece albedo + small chest-logo BA5 mark in #A89C87."""
    w, h = 2048, 2048
    rng = np.random.RandomState(51)

    # sRGB ~(0.132, 0.135, 0.144) decodes to ~0.016 linear washed cotton-black: true dark black cotton with tactile fold gradients
    base_col = np.array([0.132, 0.135, 0.144], dtype=np.float32)
    yy_full, xx_full = np.mgrid[0:h, 0:w].astype(np.float32)
    # Fine vertical cotton jersey knitwale + brushed fleece micro-heathering
    wale = 0.005 * np.sin(xx_full * (2.0 * math.pi / 4.8)) + 0.0035 * np.sin(yy_full * (2.0 * math.pi / 3.8))
    grain = (rng.rand(h, w).astype(np.float32) - 0.5) * 0.015
    arr = np.clip(base_col[None, None, :] + (wale + grain)[..., None], 0.0, 1.0)

    # Small, subtle chest-logo "BA5" mark in muted stone/cream (#A89C87 -> sRGB 0.659, 0.612, 0.529)
    # Mapped in true garment centimeters (draped body UV spans ~45 cm width x 62 cm arc length)
    W_CM, H_CM = 45.0, 62.0
    # Upper-left chest plateau (u ~ 0.735, v ~ 0.355 -> sits cleanly on open chest between hood on left & hanging sleeve on right!)
    cx_cm = 0.735 * W_CM
    cy_cm = 0.355 * H_CM

    px0 = max(0, int((cx_cm - 4.0) / W_CM * w))
    px1 = min(w, int((cx_cm + 4.0) / W_CM * w))
    py0 = max(0, int((cy_cm - 2.3) / H_CM * h))
    py1 = min(h, int((cy_cm + 2.3) / H_CM * h))

    ry, rx = np.mgrid[py0:py1, px0:px1].astype(np.float32)
    x_cm = (rx / w) * W_CM - cx_cm
    y_cm = (ry / h) * H_CM - cy_cm

    # Chest-logo dimensions: total width ~3.90 cm, height ~1.46 cm, stroke radius r_s = 0.132 cm
    H_CAP = 1.46
    y_top = -H_CAP * 0.5
    y_mid = -0.025
    y_bot = H_CAP * 0.5
    r_s = 0.132

    # --- 'B' ---
    bx0 = -1.90
    bx_flat = -1.38
    r_top = (y_mid - y_top) * 0.5
    r_bot = (y_bot - y_mid) * 0.5
    d_B = np.minimum.reduce(
        [
            _sdf_seg(x_cm, y_cm, bx0, y_top, bx0, y_bot),
            _sdf_seg(x_cm, y_cm, bx0, y_top, bx_flat, y_top),
            _sdf_seg(x_cm, y_cm, bx0, y_mid, bx_flat + 0.045, y_mid),
            _sdf_seg(x_cm, y_cm, bx0, y_bot, bx_flat + 0.045, y_bot),
            _sdf_arc(x_cm, y_cm, bx_flat, y_top + r_top, r_top, -90.0, 90.0),
            _sdf_arc(x_cm, y_cm, bx_flat + 0.045, y_mid + r_bot, r_bot, -90.0, 90.0),
        ]
    )

    # --- 'A' ---
    ax_l, ax_m, ax_r = -0.56, 0.00, 0.56
    ay_bar = y_top + H_CAP * 0.64
    t_bar = (ay_bar - y_top) / H_CAP
    d_A = np.minimum.reduce(
        [
            _sdf_seg(x_cm, y_cm, ax_l, y_bot, ax_m - 0.028, y_top),
            _sdf_seg(x_cm, y_cm, ax_m + 0.028, y_top, ax_r, y_bot),
            _sdf_seg(x_cm, y_cm, ax_m - 0.56 * t_bar + 0.055, ay_bar, ax_m + 0.56 * t_bar - 0.055, ay_bar),
        ]
    )

    # --- '5' ---
    sx0, sx1 = 0.98, 1.84
    sy_knee = y_top + H_CAP * 0.44
    r_5 = (y_bot - (sy_knee - 0.04)) * 0.5
    cy_5 = y_bot - r_5
    cx_5 = 1.38
    d_5 = np.minimum.reduce(
        [
            _sdf_seg(x_cm, y_cm, sx0 + 0.04, y_top, sx1, y_top),
            _sdf_seg(x_cm, y_cm, sx0 + 0.04, y_top, sx0, sy_knee),
            _sdf_seg(x_cm, y_cm, sx0, sy_knee, cx_5, sy_knee - 0.04),
            _sdf_arc(x_cm, y_cm, cx_5, cy_5, r_5, -92.0, 142.0),
        ]
    )

    d_all = np.minimum(np.minimum(d_B, d_A), d_5)
    # Anti-aliased matte screen-print in muted stone/cream #A89C87 blended softly into the cotton knit
    px_cm = W_CM / w
    ink_mask = np.clip((r_s - d_all) / (px_cm * 1.35) + 0.5, 0.0, 1.0)
    stone_cream = np.array([0.659, 0.612, 0.529], dtype=np.float32)  # #A89C87
    roi_knit = arr[py0:py1, px0:px1]
    ink_tex = stone_cream[None, None, :] * (0.94 + 0.14 * (roi_knit - base_col[None, None, :]) / 0.015)
    alpha = (ink_mask * 0.82)[..., None]
    arr[py0:py1, px0:px1] = roi_knit * (1.0 - alpha) + np.clip(ink_tex, 0.0, 1.0) * alpha

    return make_image("hoodieBa5Tex", arr)


def build_certificate_tex():
    """Generic framed parchment IT/security certificate (abstract layout + gold seal, zero logos or real text)."""
    w, h = 640, 480
    rng = np.random.RandomState(71)
    paper = np.zeros((h, w, 3), dtype=np.float32) + np.array([0.93, 0.90, 0.82], np.float32)
    paper *= 0.96 + 0.06 * rng.rand(h, w, 1).astype(np.float32)
    navy = np.array([0.11, 0.16, 0.28], np.float32)
    gold = np.array([0.78, 0.60, 0.24], np.float32)
    muted = np.array([0.46, 0.44, 0.40], np.float32)

    # Double border rule
    for m, th, col in [(26, 4, navy), (36, 2, gold)]:
        paper[m : m + th, m : w - m] = col
        paper[h - m - th : h - m, m : w - m] = col
        paper[m : h - m, m : m + th] = col
        paper[m : h - m, w - m - th : w - m] = col

    # Generic abstract header & body rules (no real org names)
    paper[78:92, 180:460] = navy
    paper[114:120, 220:420] = gold
    paper[164:182, 140:500] = np.array([0.20, 0.22, 0.26], np.float32)
    for ry, hw in [(222, 190), (246, 165), (270, 140)]:
        paper[ry : ry + 6, 320 - hw : 320 + hw] = muted
    # Signature rules + gold embossed seal
    paper[378:381, 96:236] = muted
    paper[378:381, 300:430] = muted
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d_seal = np.sqrt((xx - 516.0) ** 2 + (yy - 364.0) ** 2)
    paper[d_seal < 36.0] = gold
    paper[(d_seal >= 26.0) & (d_seal < 30.0)] = np.array([0.92, 0.78, 0.42], np.float32)
    # Tiny ribbon tails under seal
    _draw_seg(paper, 506, 392, 494, 428, 5.0, navy)
    _draw_seg(paper, 526, 392, 538, 428, 5.0, navy)
    return make_image("certGenericTex", paper)


def build_travel_snapshot_tex(idx):
    """Procedural abstract travel postcard/polaroid scenes (cove, dunes, rooftops, mountains, harbor, palms)."""
    w, h = 256, 256
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    u, v = xx / w, yy / h
    palettes = [
        # 0: Turquoise coastal cove (Panama / Spain)
        ((0.24, 0.58, 0.82), (0.94, 0.82, 0.62), (0.08, 0.52, 0.58), (0.16, 0.36, 0.20)),
        # 1: Golden desert dunes at sunset (Saudi Arabia)
        ((0.88, 0.52, 0.26), (0.96, 0.74, 0.40), (0.68, 0.34, 0.14), (0.38, 0.18, 0.09)),
        # 2: Terracotta old-town rooftops & twilight sky (Germany / Spain)
        ((0.20, 0.32, 0.58), (0.86, 0.66, 0.46), (0.64, 0.28, 0.16), (0.18, 0.20, 0.26)),
        # 3: Emerald hills & warm savanna horizon (Nigeria)
        ((0.92, 0.66, 0.34), (0.98, 0.82, 0.48), (0.18, 0.42, 0.22), (0.09, 0.24, 0.13)),
        # 4: Alpine dusk mountain ridges
        ((0.16, 0.22, 0.44), (0.76, 0.46, 0.52), (0.24, 0.28, 0.42), (0.10, 0.13, 0.22)),
        # 5: Tropical sunset & ocean horizon (Florida)
        ((0.28, 0.20, 0.48), (0.95, 0.48, 0.24), (0.12, 0.24, 0.42), (0.06, 0.10, 0.18)),
        # 6: Warm sandstone arch & blue sky
        ((0.30, 0.56, 0.80), (0.85, 0.76, 0.62), (0.72, 0.38, 0.20), (0.26, 0.34, 0.22)),
    ]
    sky_top, sky_hor, mid_c, fg_c = [np.array(c, np.float32) for c in palettes[idx % len(palettes)]]
    arr = sky_top * (1.0 - v[..., None]) + sky_hor * v[..., None]
    # Sun/moon disc
    sx, sy = 0.32 + 0.36 * ((idx * 37) % 10) / 10.0, 0.34 + 0.14 * (idx % 3)
    sun = ((u - sx) ** 2 + (v - sy) ** 2) < 0.095**2
    arr[sun] = np.clip(sky_hor * 1.25 + 0.18, 0.0, 1.0)
    # Midground ridge / wave
    h1 = 0.54 + 0.07 * np.sin(u * 5.2 + idx * 1.3) + 0.03 * np.cos(u * 11.0)
    arr[v > h1] = mid_c
    # Foreground silhouette
    h2 = 0.72 + 0.06 * np.cos(u * 4.4 - idx * 0.9)
    arr[v > h2] = fg_c
    return make_image(f"travelSnapTex_{idx}", arr)


def build_boarding_pass_tex(idx):
    """Generic perforated boarding-pass card (abstract color band + barcode stripes, zero airline logos/text)."""
    w, h = 384, 160
    arr = np.zeros((h, w, 3), dtype=np.float32) + np.array([0.94, 0.92, 0.87], np.float32)
    accent = np.array([0.14, 0.34, 0.62] if idx % 2 == 0 else [0.74, 0.32, 0.18], np.float32)
    dark = np.array([0.16, 0.17, 0.20], np.float32)
    muted = np.array([0.58, 0.56, 0.52], np.float32)
    arr[0:28, :] = accent
    # Abstract route blocks (3-letter code proportions as clean solid bars, zero readable brand text)
    arr[46:72, 26:94] = dark
    arr[55:62, 108:146] = accent
    arr[46:72, 160:228] = dark
    for bx in (26, 110, 188):
        arr[92:102, bx : bx + 58] = muted
        arr[110:118, bx : bx + 42] = muted * 1.15
    # Perforated stub divider at x=276
    for py in range(8, h - 8, 10):
        arr[py : py + 5, 276:279] = muted
    # Generic barcode stripes on right stub
    rng = np.random.RandomState(100 + idx)
    cx = 296
    while cx < w - 20:
        bw = int(rng.choice([2, 3, 5]))
        arr[44:132, cx : cx + bw] = dark
        cx += bw + int(rng.choice([2, 4]))
    return make_image(f"boardingPassTex_{idx}", arr)


def build_luggage_tag_tex(idx):
    """Generic kraft/cardstock luggage tag with abstract stripes & barcode (zero airline branding)."""
    w, h = 180, 340
    kraft = np.array([0.82, 0.71, 0.54] if idx % 2 == 0 else [0.90, 0.87, 0.79], np.float32)
    arr = np.zeros((h, w, 3), dtype=np.float32) + kraft
    band = np.array([0.78, 0.30, 0.16] if idx % 2 == 0 else [0.14, 0.38, 0.52], np.float32)
    dark = np.array([0.15, 0.15, 0.17], np.float32)
    arr[56:88, 14 : w - 14] = band
    # Bold generic 3-block destination bars + horizontal barcode
    for k in range(3):
        arr[108 + k * 28 : 124 + k * 28, 30 : w - 30] = dark
    rng = np.random.RandomState(200 + idx)
    cy = 214
    while cy < h - 24:
        bh = int(rng.choice([2, 4, 6]))
        arr[cy : cy + bh, 26 : w - 26] = dark
        cy += bh + int(rng.choice([3, 5]))
    return make_image(f"luggageTagTex_{idx}", arr)


def build_sketch_server_tex():
    """Original hand-drawn graphite/ink line sketch of a mini homelab server rack & patch cables on cream paper."""
    w, h = 512, 640
    rng = np.random.RandomState(88)
    paper = np.zeros((h, w, 3), dtype=np.float32) + np.array([0.93, 0.90, 0.83], np.float32)
    paper *= 0.95 + 0.08 * rng.rand(h, w, 1).astype(np.float32)
    ink = (0.16, 0.17, 0.20)
    faint = (0.52, 0.50, 0.46)
    amber_ink = (0.76, 0.42, 0.18)

    # Light construction grid ticks
    _draw_seg(paper, 96, 110, 418, 108, 1.4, faint)
    _draw_seg(paper, 94, 522, 420, 524, 1.4, faint)

    # Hand-sketched outer mini rack cabinet (slightly imperfect double-pass pencil lines)
    for dx, dy in [(0, 0), (2, -1)]:
        _draw_seg(paper, 116 + dx, 122 + dy, 396 + dx, 120 + dy, 2.6, ink)
        _draw_seg(paper, 396 + dx, 120 + dy, 392 + dx, 506 + dy, 2.6, ink)
        _draw_seg(paper, 392 + dx, 506 + dy, 112 + dx, 508 + dy, 2.6, ink)
        _draw_seg(paper, 112 + dx, 508 + dy, 116 + dx, 122 + dy, 2.6, ink)

    # 4 rack units: patch panel, switch, Zima-style finned node, UPS battery unit
    for uy in (152, 232, 316, 404):
        _draw_seg(paper, 132, uy, 378, uy - 1, 2.2, ink)
        _draw_seg(paper, 132, uy + 56, 378, uy + 55, 2.2, ink)
        _draw_seg(paper, 132, uy, 132, uy + 56, 2.2, ink)
        _draw_seg(paper, 378, uy - 1, 378, uy + 55, 2.2, ink)

    # Port squares on patch panel & switch (top two units)
    for px in range(152, 356, 26):
        _draw_oval_stroke(paper, px, 180, 7, 7, 1.8, ink)
        _draw_oval_stroke(paper, px, 260, 7, 7, 1.8, ink)
    # Heatsink vertical fins on 3rd unit + LED dots
    for fx in range(154, 310, 14):
        _draw_seg(paper, fx, 326, fx, 362, 1.8, ink)
    _draw_oval_stroke(paper, 344, 344, 8, 8, 2.4, amber_ink)
    # Hand-drawn looping patch cables swooping from top unit to second & third units
    for px0, px1, sag in [(178, 204, 42), (230, 282, 54), (308, 334, 38)]:
        xm = (px0 + px1) * 0.5
        _draw_seg(paper, px0, 184, xm, 222 + sag, 2.2, amber_ink if sag > 50 else ink)
        _draw_seg(paper, xm, 222 + sag, px1, 260, 2.2, amber_ink if sag > 50 else ink)
    # Little caster wheels at bottom
    _draw_oval_stroke(paper, 146, 524, 12, 12, 2.4, ink)
    _draw_oval_stroke(paper, 362, 522, 12, 12, 2.4, ink)
    return make_image("sketchServerTex", paper)


def build_sketch_palm_runner_tex():
    """Original hand-drawn ink/pencil sketch of a coastal palm tree & a distance runner in mid-stride."""
    w, h = 512, 640
    rng = np.random.RandomState(91)
    paper = np.zeros((h, w, 3), dtype=np.float32) + np.array([0.94, 0.91, 0.84], np.float32)
    paper *= 0.95 + 0.08 * rng.rand(h, w, 1).astype(np.float32)
    ink = (0.15, 0.17, 0.19)
    olive_ink = (0.24, 0.36, 0.22)

    # Horizon trail curve
    for k in range(8):
        x0 = 56 + k * 50
        x1 = x0 + 50
        y0 = 492 - int(18 * math.sin(k * 0.55))
        y1 = 492 - int(18 * math.sin((k + 1) * 0.55))
        _draw_seg(paper, x0, y0, x1, y1, 2.4, ink)

    # Curved coastal palm trunk on left (segmented pencil strokes)
    trunk_pts = [(146, 488), (154, 418), (168, 348), (190, 276), (218, 212)]
    for (x0, y0), (x1, y1) in zip(trunk_pts[:-1], trunk_pts[1:]):
        _draw_seg(paper, x0 - 5, y0, x1 - 3, y1, 2.6, ink)
        _draw_seg(paper, x0 + 6, y0, x1 + 4, y1, 2.4, ink)
        _draw_seg(paper, x0 - 5, (y0 + y1) // 2, x1 + 4, (y0 + y1) // 2, 1.5, ink)

    # Arching palm fronds radiating from crown (218, 212)
    crown_x, crown_y = 218, 212
    for dx1, dy1, dx2, dy2 in [
        (-74, -22, -134, 24),
        (-56, -54, -108, -36),
        (-12, -68, -28, -104),
        (54, -52, 108, -26),
        (78, -16, 136, 34),
        (46, 18, 92, 68),
    ]:
        mx, my = crown_x + dx1, crown_y + dy1
        ex, ey = crown_x + dx2, crown_y + dy2
        _draw_seg(paper, crown_x, crown_y, mx, my, 2.5, olive_ink)
        _draw_seg(paper, mx, my, ex, ey, 2.2, olive_ink)
        # Frond leaflets
        for t in (0.35, 0.65, 0.9):
            fx = int(crown_x + (ex - crown_x) * t)
            fy = int(crown_y + (ey - crown_y) * t)
            _draw_seg(paper, fx, fy, fx + (8 if dx2 > 0 else -8), fy + 20, 1.6, olive_ink)

    # Dynamic line-sketch runner in mid-stride on the right trail (x ~ 346, y ~ 340..480)
    _draw_oval_stroke(paper, 362, 332, 15, 15, 2.6, ink)  # head
    _draw_seg(paper, 356, 348, 338, 404, 3.0, ink)  # forward-leaning torso
    # Front striding leg (bent knee) & trailing push-off leg
    _draw_seg(paper, 338, 404, 376, 432, 2.8, ink)
    _draw_seg(paper, 376, 432, 366, 476, 2.6, ink)
    _draw_seg(paper, 338, 404, 304, 438, 2.8, ink)
    _draw_seg(paper, 304, 438, 274, 456, 2.6, ink)
    # Pumping arms
    _draw_seg(paper, 350, 364, 382, 382, 2.5, ink)
    _draw_seg(paper, 382, 382, 396, 362, 2.4, ink)
    _draw_seg(paper, 350, 364, 316, 380, 2.5, ink)
    _draw_seg(paper, 316, 380, 306, 364, 2.4, ink)
    return make_image("sketchPalmRunnerTex", paper)


# ---------------------------------------------------------------------------
# 2b. v8.2 TrueType-to-NumPy 4x-MSAA Font Rasterizer + Sticky Notes, Race Bib,
#     Sports Watchface & Original Music Poster ("After 5, the music's louder.")
# ---------------------------------------------------------------------------
TTF_HAND = "C:/Windows/Fonts/segoeprb.ttf"
TTF_SANS = "C:/Windows/Fonts/arialbd.ttf"
TTF_SERIF = "C:/Windows/Fonts/georgiab.ttf"
_LOADED_FONTS = {}
_FONT_REF_H = {}


def _get_blender_font(ttf_path):
    if ttf_path and os.path.exists(ttf_path):
        if ttf_path not in _LOADED_FONTS:
            _LOADED_FONTS[ttf_path] = bpy.data.fonts.load(ttf_path)
        return _LOADED_FONTS[ttf_path]
    return None


def _font_text_triangles(text, ttf_path):
    fnt = _get_blender_font(ttf_path)
    cu = bpy.data.curves.new("_tmp_ttf_cu", type="FONT")
    cu.dimensions = "2D"
    cu.fill_mode = "BOTH"
    cu.resolution_u = 6
    if fnt is not None:
        cu.font = fnt
    cu.body = text
    cu.size = 1.0
    cu.align_x = "LEFT"
    cu.align_y = "BOTTOM"
    tobj = bpy.data.objects.new("_tmp_ttf_obj", cu)
    bpy.context.collection.objects.link(tobj)
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(tobj.evaluated_get(deps))
    me.calc_loop_triangles()
    if len(me.vertices) > 0 and len(me.loop_triangles) > 0:
        v2 = np.array([[v.co.x, v.co.y] for v in me.vertices], dtype=np.float32)
        tris = np.array([[lt.vertices[0], lt.vertices[1], lt.vertices[2]] for lt in me.loop_triangles], dtype=np.int32)
    else:
        v2 = np.zeros((0, 2), dtype=np.float32)
        tris = np.zeros((0, 3), dtype=np.int32)
    bpy.data.objects.remove(tobj, do_unlink=True)
    bpy.data.curves.remove(cu)
    bpy.data.meshes.remove(me)
    return v2, tris


def _get_font_ref_height(ttf_path):
    key = ttf_path or "_default"
    if key not in _FONT_REF_H:
        v_ref, _ = _font_text_triangles("Hg", ttf_path)
        _FONT_REF_H[key] = float(max(0.45, v_ref[:, 1].max() - v_ref[:, 1].min())) if len(v_ref) else 0.85
    return _FONT_REF_H[key]


def draw_ttf_line(
    arr,
    text,
    cx_px,
    cy_px,
    target_h_px,
    max_w_px,
    color,
    ttf_path=TTF_SANS,
    bold_dilate=0,
    icon=None,
    tilt_deg=0.0,
):
    """4x-supersampled TrueType text rasterizer directly onto an (H, W, 3) NumPy texture,
    with optional crisp vector Sharpie icon ('check', 'arrow', 'lock') placed cleanly at line end."""
    h, w, _ = arr.shape
    v2, tris = _font_text_triangles(text, ttf_path)
    if len(v2) == 0 or len(tris) == 0:
        return
    ref_h = _get_font_ref_height(ttf_path)
    xmin, ymin = v2.min(axis=0)
    xmax, ymax = v2.max(axis=0)
    bw = max(1e-4, float(xmax - xmin))

    icon_extra_units = 0.0
    if icon == "check":
        icon_extra_units = ref_h * 0.88
    elif icon == "arrow":
        icon_extra_units = ref_h * 0.92
    elif icon == "lock":
        icon_extra_units = ref_h * 0.86

    total_units_w = bw + icon_extra_units
    scale = float(target_h_px) / ref_h
    if total_units_w * scale > max_w_px:
        scale = float(max_w_px) / total_units_w

    # Center combined (text + optional trailing icon) around (cx_px, cy_px)
    x_mid = xmin + 0.5 * total_units_w
    y_mid = 0.5 * float(ymin + ymax)

    ang = math.radians(tilt_deg)
    ca, sa = math.cos(ang), math.sin(ang)

    dx_u = (v2[:, 0] - x_mid) * scale
    dy_u = -(v2[:, 1] - y_mid) * scale  # image Y points downward
    rx_px = cx_px + dx_u * ca - dy_u * sa
    ry_px = cy_px + dx_u * sa + dy_u * ca

    H2, W2 = h * 2, w * 2
    px2 = rx_px * 2.0
    py2 = ry_px * 2.0
    mask2 = np.zeros((H2, W2), dtype=np.float32)

    for i0, i1, i2 in tris:
        ax, ay = float(px2[i0]), float(py2[i0])
        bx, by = float(px2[i1]), float(py2[i1])
        cx_t, cy_t = float(px2[i2]), float(py2[i2])
        ix0 = max(0, int(math.floor(min(ax, bx, cx_t))))
        ix1 = min(W2, int(math.ceil(max(ax, bx, cx_t))) + 1)
        iy0 = max(0, int(math.floor(min(ay, by, cy_t))))
        iy1 = min(H2, int(math.ceil(max(ay, by, cy_t))) + 1)
        if ix0 >= ix1 or iy0 >= iy1:
            continue
        area = (bx - ax) * (cy_t - ay) - (by - ay) * (cx_t - ax)
        if abs(area) < 1e-4:
            continue
        gy, gx = np.mgrid[iy0:iy1, ix0:ix1].astype(np.float32)
        gx += 0.5
        gy += 0.5
        e0 = (bx - ax) * (gy - ay) - (by - ay) * (gx - ax)
        e1 = (cx_t - bx) * (gy - by) - (cy_t - by) * (gx - bx)
        e2 = (ax - cx_t) * (gy - cy_t) - (ay - cy_t) * (gx - cx_t)
        if area > 0.0:
            inside = (e0 >= -1e-3) & (e1 >= -1e-3) & (e2 >= -1e-3)
        else:
            inside = (e0 <= 1e-3) & (e1 <= 1e-3) & (e2 <= 1e-3)
        mask2[iy0:iy1, ix0:ix1][inside] = 1.0

    for _ in range(bold_dilate):
        mp = np.pad(mask2, 1, mode="edge")
        mask2 = np.maximum.reduce([mask2, mp[:-2, 1:-1], mp[2:, 1:-1], mp[1:-1, :-2], mp[1:-1, 2:]])

    alpha = mask2.reshape(h, 2, w, 2).mean(axis=(1, 3))[..., None]
    col_np = np.array(color, dtype=np.float32)
    arr[:] = arr * (1.0 - alpha) + col_np * alpha

    # Optional crisp hand-drawn trailing icon ('check', 'arrow', 'lock')
    if icon:
        ic_local_x = (xmax + 0.56 * icon_extra_units - x_mid) * scale
        ic_x = cx_px + ic_local_x * ca
        ic_y = cy_px + ic_local_x * sa
        ih = ref_h * scale
        sw = max(2.8, ih * 0.095)
        if icon == "check":
            _draw_seg(arr, ic_x - ih * 0.24, ic_y + ih * 0.04, ic_x - ih * 0.06, ic_y + ih * 0.24, sw, color)
            _draw_seg(arr, ic_x - ih * 0.06, ic_y + ih * 0.24, ic_x + ih * 0.28, ic_y - ih * 0.24, sw, color)
        elif icon == "arrow":
            _draw_seg(arr, ic_x - ih * 0.28, ic_y, ic_x + ih * 0.24, ic_y, sw * 0.92, color)
            _draw_seg(arr, ic_x + ih * 0.05, ic_y - ih * 0.19, ic_x + ih * 0.25, ic_y, sw * 0.92, color)
            _draw_seg(arr, ic_x + ih * 0.05, ic_y + ih * 0.19, ic_x + ih * 0.25, ic_y, sw * 0.92, color)
        elif icon == "lock":
            # Shackle arch + solid padlock body + tiny keyhole dot
            _draw_oval_stroke(arr, ic_x, ic_y - ih * 0.14, ih * 0.15, ih * 0.19, sw * 0.78, color)
            bx0 = max(0, int(round(ic_x - ih * 0.23)))
            bx1 = min(w, int(round(ic_x + ih * 0.23)))
            by0 = max(0, int(round(ic_y - ih * 0.05)))
            by1 = min(h, int(round(ic_y + ih * 0.30)))
            if bx0 < bx1 and by0 < by1:
                gold_fill = np.array([0.74, 0.46, 0.08], dtype=np.float32)
                arr[by0:by1, bx0:bx1] = gold_fill
                b_th = max(3, int(round(sw * 0.82)))
                arr[by0 : by0 + b_th, bx0:bx1] = col_np
                arr[by1 - b_th : by1, bx0:bx1] = col_np
                arr[by0:by1, bx0 : bx0 + b_th] = col_np
                arr[by0:by1, bx1 - b_th : bx1] = col_np
                kh_y, kh_x = int(round((by0 + by1) * 0.5)), int(round(ic_x))
                arr[max(0, kh_y - 4) : min(h, kh_y + 5), max(0, kh_x - 3) : min(w, kh_x + 4)] = col_np


def build_sticky_note_tex(idx, base_rgb, lines_spec):
    """512x512 handwritten IT/identity sticky-note texture (yellow, pink, or mint) readable in chair view."""
    w, h = 512, 512
    rng = np.random.RandomState(310 + idx)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    paper = np.zeros((h, w, 3), dtype=np.float32) + np.array(base_rgb, dtype=np.float32)
    # Subtle paper fiber grain + top adhesive strip + soft bottom-corner curl shading
    grain = 0.975 + 0.05 * rng.rand(h, w, 1).astype(np.float32)
    paper *= grain
    paper[0:58, :] *= 0.93
    paper[58:61, :] *= 0.89
    curl_shade = 1.0 - 0.06 * np.clip((yy - 410.0) / 102.0, 0.0, 1.0)[..., None]
    paper *= curl_shade

    # Thin crisp outer paper edge definition so pastel note pops cleanly against bezel or brick
    edge_col = np.array(base_rgb, dtype=np.float32) * 0.72
    paper[0:4, :] = edge_col
    paper[-4:, :] = edge_col
    paper[:, 0:4] = edge_col
    paper[:, -4:] = edge_col

    ink = (0.018, 0.018, 0.022)
    n_lines = len(lines_spec)
    if n_lines == 2:
        line_ys = [206.0, 360.0]
        target_h = 132.0
    else:
        line_ys = [158.0, 286.0, 412.0]
        target_h = 108.0

    for li, (txt, ic) in enumerate(lines_spec):
        jitter_deg = (-1.5 if (li + idx) % 2 == 0 else 1.3)
        draw_ttf_line(
            paper,
            txt,
            cx_px=256.0,
            cy_px=line_ys[li],
            target_h_px=target_h,
            max_w_px=478.0,
            color=ink,
            ttf_path=TTF_HAND,
            bold_dilate=4,
            icon=ic,
            tilt_deg=jitter_deg,
        )
    return make_image(f"stickyNoteTex_{idx}", paper)


def build_race_bib_tex():
    """Original runner's race bib ('CAPITAL CITY 10K' / '517', zero brand or sponsor logos)."""
    w, h = 512, 384
    rng = np.random.RandomState(517)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    u, v = xx / w, yy / h

    # Crisp Tyvek off-white paper with subtle diagonal runner-singlet crinkle folds
    crinkle = 0.96 + 0.045 * np.sin(u * 19.0 + v * 13.0) + 0.025 * np.cos(u * 33.0 - v * 27.0)
    noise = 0.98 + 0.04 * rng.rand(h, w).astype(np.float32)
    paper = (np.zeros((h, w, 3), dtype=np.float32) + np.array([0.95, 0.94, 0.90], np.float32)) * (crinkle * noise)[..., None]

    teal_banner = np.array([0.08, 0.28, 0.42], dtype=np.float32)
    rust_stripe = np.array([0.78, 0.32, 0.16], dtype=np.float32)
    ink = (0.08, 0.09, 0.12)
    cream = (0.96, 0.95, 0.92)

    # Top race header banner + thin accent rule
    paper[14:86, 14 : w - 14] = teal_banner
    paper[86:94, 14 : w - 14] = rust_stripe
    draw_ttf_line(paper, "CAPITAL CITY 10K", 256.0, 50.0, 40.0, 444.0, cream, ttf_path=TTF_SANS, bold_dilate=1)

    # Large bold race number "517"
    draw_ttf_line(paper, "517", 256.0, 212.0, 170.0, 420.0, ink, ttf_path=TTF_SANS, bold_dilate=2)

    # Bottom timing-chip tear-off stub divider & generic barcode stripes
    for px_d in range(20, w - 20, 12):
        paper[312:315, px_d : px_d + 7] = (0.55, 0.54, 0.50)
    draw_ttf_line(paper, "10K FINISHER", 142.0, 346.0, 26.0, 210.0, (0.24, 0.26, 0.30), ttf_path=TTF_SANS)
    cx_b = 290
    while cx_b < w - 28:
        bw_s = int(rng.choice([3, 5, 7]))
        paper[326:366, cx_b : cx_b + bw_s] = ink
        cx_b += bw_s + int(rng.choice([3, 5]))

    # 4 corner safety-pin grommet holes
    for gx, gy in [(32, 32), (w - 32, 32), (32, h - 26), (w - 32, h - 26)]:
        d2 = (xx - gx) ** 2 + (yy - gy) ** 2
        paper[d2 < 7.0**2] = (0.32, 0.31, 0.29)
    return make_image("raceBib517Tex", np.clip(paper, 0.0, 1.0))


def build_watch_face_tex():
    """Generic circular GPS running sports watch OLED face (pace ring + '5:12', zero brand logos)."""
    w, h = 256, 256
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    arr = np.zeros((h, w, 3), dtype=np.float32) + np.array([0.02, 0.03, 0.05], np.float32)
    r = np.sqrt((xx - 128.0) ** 2 + (yy - 128.0) ** 2)
    ang = np.degrees(np.arctan2(yy - 128.0, xx - 128.0))
    # Glowing emerald/cyan pace ring around outer dial
    ring_bg = (r > 94.0) & (r < 110.0)
    arr[ring_bg] = (0.06, 0.16, 0.18)
    ring_prog = ring_bg & (ang > -130.0) & (ang < 145.0)
    arr[ring_prog] = (0.20, 0.92, 0.68)
    draw_ttf_line(arr, "5:12", 128.0, 118.0, 62.0, 152.0, (0.94, 0.97, 1.0), ttf_path=TTF_SANS, bold_dilate=1)
    draw_ttf_line(arr, "10K", 128.0, 168.0, 30.0, 100.0, (0.28, 0.88, 0.96), ttf_path=TTF_SANS)
    return make_image("sportsWatchFaceTex", arr)


def build_poster_music_tex():
    """Original framed music poster: stylized vinyl + waveform artwork + 'After 5, the music's louder.'"""
    w, h = 800, 1040
    rng = np.random.RandomState(608)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)

    # Deep midnight-charcoal archival studio print ground
    bg = np.zeros((h, w, 3), dtype=np.float32) + np.array([0.065, 0.082, 0.125], dtype=np.float32)
    bg *= 0.97 + 0.05 * rng.rand(h, w, 1).astype(np.float32)

    cream = np.array([0.94, 0.90, 0.82], dtype=np.float32)
    amber = np.array([0.93, 0.62, 0.24], dtype=np.float32)
    rust = np.array([0.82, 0.36, 0.17], dtype=np.float32)

    # Thin cream gallery inner frame rule
    m = 44
    bg[m : m + 3, m : w - m] = cream * 0.72
    bg[h - m - 3 : h - m, m : w - m] = cream * 0.72
    bg[m : h - m, m : m + 3] = cream * 0.72
    bg[m : h - m, w - m - 3 : w - m] = cream * 0.72

    # 1) Stylized Vinyl Record Disc in upper half (cx=400, cy=310, R=192)
    vcx, vcy = 400.0, 310.0
    dx, dy = xx - vcx, yy - vcy
    vr = np.sqrt(dx * dx + dy * dy)
    vang = np.arctan2(dy, dx)

    disc = vr < 194.0
    bg[disc] = np.array([0.025, 0.028, 0.040], dtype=np.float32)
    # Concentric vinyl groove sheen + diagonal warm studio highlight lobes
    sheen = (np.cos(vang * 2.0 - 0.85) ** 4) * 0.16
    grooves = 0.035 * (0.5 + 0.5 * np.sin(vr * 0.75))
    groove_zone = (vr > 74.0) & (vr < 188.0)
    bg[groove_zone] += (sheen + grooves)[groove_zone, None] * np.array([0.85, 0.78, 0.68], np.float32)
    # Outer rim & warm burnt-amber center record label + spindle hole
    _draw_oval_stroke(bg, vcx, vcy, 193.0, 193.0, 2.4, tuple(cream * 0.55))
    bg[vr < 70.0] = rust
    bg[(vr >= 52.0) & (vr < 56.0)] = amber
    bg[vr < 11.5] = np.array([0.05, 0.06, 0.09], np.float32)
    # Minimalist geometric tonearm on upper-right
    _draw_oval_stroke(bg, 616.0, 148.0, 18.0, 18.0, 3.0, tuple(cream * 0.85))
    _draw_seg(bg, 616.0, 148.0, 566.0, 326.0, 3.6, tuple(cream * 0.85))
    _draw_seg(bg, 566.0, 326.0, 534.0, 356.0, 5.2, tuple(amber))

    # 2) Clean Symmetric Audio Waveform Across Middle Band (cy = 610)
    n_bars = 27
    bar_x0, bar_x1 = 116.0, 684.0
    for bi in range(n_bars):
        bt = bi / (n_bars - 1)
        bx_c = bar_x0 + bt * (bar_x1 - bar_x0)
        env = math.exp(-(((bt - 0.5) / 0.34) ** 2))
        bh_half = 16.0 + 76.0 * env * (0.48 + 0.52 * abs(math.sin(bi * 1.35 + 0.4)))
        b_col = amber if (bi % 3 != 0) else cream
        _draw_seg(bg, bx_c, 612.0 - bh_half, bx_c, 612.0 + bh_half, 5.2, tuple(b_col))

    bg[718:722, 130 : w - 130] = rust

    # 3) High-Contrast Editorial Headline: "After 5, the music's louder."
    draw_ttf_line(bg, "After 5,", 400.0, 796.0, 86.0, 640.0, tuple(amber), ttf_path=TTF_SERIF, bold_dilate=1)
    draw_ttf_line(bg, "the music's louder.", 400.0, 898.0, 76.0, 676.0, tuple(cream), ttf_path=TTF_SERIF, bold_dilate=1)

    return make_image("posterMusicTex", np.clip(bg, 0.0, 1.0))


# ---------------------------------------------------------------------------
# 3. Materials & Procedural Cycles PBR Recipes
# ---------------------------------------------------------------------------
MATS = {}
RECIPES = {}


def set_in(node, socket_name, value):
    if socket_name in node.inputs:
        node.inputs[socket_name].default_value = value


def mat(
    name,
    color=(0.8, 0.8, 0.8),
    rough=0.6,
    metal=0.0,
    emit=None,
    strength=1.0,
    image_obj=None,
    kind=None,
):
    if name in MATS:
        return MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    set_in(b, "Base Color", (*color, 1.0))
    set_in(b, "Roughness", rough)
    set_in(b, "Metallic", metal)
    if image_obj is not None:
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.name = "albedo"
        tex.image = image_obj
        nt.links.new(tex.outputs["Color"], b.inputs["Base Color"])
    if emit is not None:
        if image_obj is not None and emit == "IMAGE":
            tex = nt.nodes["albedo"]
            nt.links.new(tex.outputs["Color"], b.inputs["Emission Color"])
        else:
            set_in(b, "Emission Color", (*emit, 1.0))
        set_in(b, "Emission Strength", strength)
    if kind:
        RECIPES[name] = kind
    MATS[name] = m
    return m


def apply_pbr_recipes():
    for m_name, kind in RECIPES.items():
        m = MATS.get(m_name)
        if not m:
            continue
        nt = m.node_tree
        L = nt.links
        b = nt.nodes["Principled BSDF"]
        has_img = any(n.type == "TEX_IMAGE" for n in nt.nodes)
        base_rgb = tuple(b.inputs["Base Color"].default_value)[:3]

        tc = nt.nodes.new("ShaderNodeTexCoord")
        obj_vec = tc.outputs["Object"]

        def add_node(ntype, **kwargs):
            nd = nt.nodes.new(ntype)
            for k, v in kwargs.items():
                if k in nd.inputs:
                    nd.inputs[k].default_value = v
                elif hasattr(nd, k):
                    setattr(nd, k, v)
            return nd

        def rgb_out(c):
            nd = nt.nodes.new("ShaderNodeRGB")
            nd.outputs[0].default_value = (*c, 1.0)
            return nd.outputs[0]

        def mix_rgba(a, b_col, fac):
            mx = add_node("ShaderNodeMix", data_type="RGBA", blend_type="MIX")
            L.new(fac, mx.inputs["Factor"])
            L.new(a, mx.inputs[6])
            L.new(b_col, mx.inputs[7])
            return mx.outputs[2]

        def map_range(src, fmin, fmax, tmin, tmax):
            mr = add_node("ShaderNodeMapRange")
            L.new(src, mr.inputs["Value"])
            mr.inputs["From Min"].default_value = fmin
            mr.inputs["From Max"].default_value = fmax
            mr.inputs["To Min"].default_value = tmin
            mr.inputs["To Max"].default_value = tmax
            return mr.outputs["Result"]

        def add_bump(height_socket, strength, dist=0.002):
            bp = add_node("ShaderNodeBump", Strength=strength, Distance=dist)
            L.new(height_socket, bp.inputs["Height"])
            L.new(bp.outputs["Normal"], b.inputs["Normal"])

        col = (
            [n for n in nt.nodes if n.type == "TEX_IMAGE"][0].outputs["Color"]
            if has_img
            else rgb_out(base_rgb)
        )

        if kind == "brick_wall":
            mp = add_node("ShaderNodeMapping")
            mp.inputs["Scale"].default_value = (1.0, 1.0, 1.0)
            L.new(tc.outputs["Generated"], mp.inputs["Vector"])
            # Project X/Z onto brick X/Y so vertical walls have horizontal brick courses
            sep = add_node("ShaderNodeSeparateXYZ")
            cmb = add_node("ShaderNodeCombineXYZ")
            L.new(obj_vec, sep.inputs["Vector"])
            L.new(sep.outputs["X"], cmb.inputs["X"])
            L.new(sep.outputs["Z"], cmb.inputs["Y"])
            L.new(sep.outputs["Y"], cmb.inputs["Z"])

            br = add_node("ShaderNodeTexBrick", Scale=1.0)
            br.offset = 0.5
            set_in(br, "Mortar Size", 0.0055)
            set_in(br, "Mortar Smooth", 0.25)
            set_in(br, "Brick Width", 0.23)
            set_in(br, "Row Height", 0.072)
            set_in(br, "Color1", (*base_rgb, 1.0))
            set_in(br, "Color2", (*(c * 0.91 for c in base_rgb), 1.0))
            set_in(br, "Mortar", (*(c * 0.78 for c in base_rgb), 1.0))
            L.new(cmb.outputs["Vector"], br.inputs["Vector"])

            plaster_noise = add_node("ShaderNodeTexNoise", Scale=38.0, Detail=7.0, Roughness=0.65)
            L.new(obj_vec, plaster_noise.inputs["Vector"])
            col = mix_rgba(
                br.outputs["Color"],
                rgb_out(tuple(c * 0.86 for c in base_rgb)),
                map_range(plaster_noise.outputs["Fac"], 0.3, 0.75, 0.0, 0.35),
            )
            L.new(map_range(plaster_noise.outputs["Fac"], 0.2, 0.8, 0.76, 0.94), b.inputs["Roughness"])
            # Combine brick mortar groove + fine paint stipple in bump
            mortar_bump = mix_rgba(
                br.outputs["Fac"],
                plaster_noise.outputs["Fac"],
                rgb_out((0.22, 0.22, 0.22)),
            )
            add_bump(mortar_bump, 0.16, 0.004)

        elif kind == "wood":
            mp = add_node("ShaderNodeMapping")
            mp.inputs["Scale"].default_value = (0.45, 14.0, 4.0)
            L.new(obj_vec, mp.inputs["Vector"])
            wv = add_node(
                "ShaderNodeTexWave",
                wave_type="BANDS",
                bands_direction="Y",
                Scale=2.2,
                Distortion=2.6,
                Detail=5.0,
            )
            L.new(mp.outputs["Vector"], wv.inputs["Vector"])
            dark = tuple(c * 0.68 for c in base_rgb)
            light = tuple(min(1.0, c * 1.15) for c in base_rgb)
            col = mix_rgba(rgb_out(dark), rgb_out(light), map_range(wv.outputs["Fac"], 0.18, 0.88, 0.0, 1.0))
            pores = add_node("ShaderNodeTexNoise", Scale=90.0, Detail=8.0)
            L.new(obj_vec, pores.inputs["Vector"])
            col = mix_rgba(col, rgb_out(dark), map_range(pores.outputs["Fac"], 0.4, 0.8, 0.0, 0.22))
            L.new(map_range(pores.outputs["Fac"], 0.25, 0.75, 0.32, 0.50), b.inputs["Roughness"])
            add_bump(pores.outputs["Fac"], 0.025, 0.0015)

        elif kind == "floor_wood":
            br = add_node("ShaderNodeTexBrick", Scale=1.0)
            br.offset = 0.37
            set_in(br, "Mortar Size", 0.0035)
            set_in(br, "Brick Width", 1.15)
            set_in(br, "Row Height", 0.13)
            L.new(obj_vec, br.inputs["Vector"])
            mp = add_node("ShaderNodeMapping")
            mp.inputs["Scale"].default_value = (1.0, 8.0, 1.0)
            L.new(obj_vec, mp.inputs["Vector"])
            wv = add_node("ShaderNodeTexWave", wave_type="BANDS", bands_direction="X", Scale=3.0, Distortion=8.0, Detail=5.0)
            L.new(mp.outputs["Vector"], wv.inputs["Vector"])
            dark = tuple(c * 0.52 for c in base_rgb)
            light = tuple(min(1.0, c * 1.28) for c in base_rgb)
            plank = mix_rgba(rgb_out(dark), rgb_out(light), map_range(wv.outputs["Fac"], 0.2, 0.9, 0.0, 1.0))
            col = mix_rgba(rgb_out((0.025, 0.018, 0.012)), plank, br.outputs["Fac"])
            L.new(map_range(wv.outputs["Fac"], 0.0, 1.0, 0.32, 0.48), b.inputs["Roughness"])
            add_bump(br.outputs["Fac"], 0.18, 0.003)

        elif kind == "plastic":
            fine = add_node("ShaderNodeTexNoise", Scale=220.0, Detail=6.0)
            L.new(obj_vec, fine.inputs["Vector"])
            L.new(map_range(fine.outputs["Fac"], 0.3, 0.7, 0.34, 0.54), b.inputs["Roughness"])
            add_bump(fine.outputs["Fac"], 0.02, 0.001)

        elif kind == "fabric":
            set_in(b, "Sheen Weight", 0.85)
            set_in(b, "Sheen Roughness", 0.45)
            set_in(b, "Roughness", 0.92)
            weave = add_node("ShaderNodeTexNoise", Scale=260.0, Detail=6.0)
            L.new(obj_vec, weave.inputs["Vector"])
            if not has_img:
                fold_n = add_node("ShaderNodeTexNoise", Scale=7.0, Detail=3.0)
                L.new(obj_vec, fold_n.inputs["Vector"])
                col = mix_rgba(
                    col,
                    rgb_out(tuple(c * 0.82 for c in base_rgb)),
                    map_range(fold_n.outputs["Fac"], 0.3, 0.7, 0.0, 0.55),
                )
            add_bump(weave.outputs["Fac"], 0.14, 0.002)

        elif kind == "fleece_cotton":
            # Heavyweight 500gsm matte black brushed cotton fleece with subtle grazing microfiber fuzz
            set_in(b, "Roughness", 0.95)
            set_in(b, "Specular IOR Level", 0.055)
            set_in(b, "Sheen Weight", 0.24)
            set_in(b, "Sheen Roughness", 0.30)
            set_in(b, "Sheen Tint", (0.45, 0.43, 0.40, 1.0))
            knit = add_node("ShaderNodeTexNoise", Scale=480.0, Detail=8.0, Roughness=0.78)
            L.new(obj_vec, knit.inputs["Vector"])
            fuzz = add_node("ShaderNodeTexNoise", Scale=145.0, Detail=5.0, Roughness=0.65)
            L.new(obj_vec, fuzz.inputs["Vector"])
            col = mix_rgba(
                col,
                rgb_out((0.0085, 0.0088, 0.0098)),
                map_range(fuzz.outputs["Fac"], 0.32, 0.82, 0.0, 0.16),
            )
            fleece_height = mix_rgba(
                knit.outputs["Fac"],
                fuzz.outputs["Fac"],
                rgb_out((0.35, 0.35, 0.35)),
            )
            add_bump(fleece_height, 0.15, 0.0015)

        elif kind == "metal":
            mp = add_node("ShaderNodeMapping")
            mp.inputs["Scale"].default_value = (140.0, 6.0, 6.0)
            L.new(obj_vec, mp.inputs["Vector"])
            brush = add_node("ShaderNodeTexNoise", Scale=2.0, Detail=5.0)
            L.new(mp.outputs["Vector"], brush.inputs["Vector"])
            L.new(map_range(brush.outputs["Fac"], 0.3, 0.7, 0.18, 0.36), b.inputs["Roughness"])
            add_bump(brush.outputs["Fac"], 0.018, 0.001)

        elif kind == "leaf":
            set_in(b, "Subsurface Weight", 0.36)
            set_in(b, "Subsurface Scale", 0.018)
            set_in(b, "Subsurface Radius", (0.65, 1.0, 0.25))
            set_in(b, "Roughness", 0.46)
            set_in(b, "Specular IOR Level", 0.30)
            ln = add_node("ShaderNodeTexNoise", Scale=24.0, Detail=4.0)
            L.new(obj_vec, ln.inputs["Vector"])
            col = mix_rgba(
                col,
                rgb_out(tuple(min(1.0, c * 1.38) for c in base_rgb)),
                map_range(ln.outputs["Fac"], 0.35, 0.72, 0.0, 1.0),
            )
            add_bump(ln.outputs["Fac"], 0.04, 0.0015)

        elif kind == "ceramic":
            set_in(b, "Roughness", 0.24)
            set_in(b, "Coat Weight", 0.35)
            sp = add_node("ShaderNodeTexNoise", Scale=95.0, Detail=6.0)
            L.new(obj_vec, sp.inputs["Vector"])
            col = mix_rgba(
                col,
                rgb_out(tuple(c * 0.85 for c in base_rgb)),
                map_range(sp.outputs["Fac"], 0.55, 0.85, 0.0, 0.45),
            )
            add_bump(sp.outputs["Fac"], 0.02, 0.001)

        elif kind == "terracotta":
            set_in(b, "Roughness", 0.86)
            tn = add_node("ShaderNodeTexNoise", Scale=85.0, Detail=7.0)
            L.new(obj_vec, tn.inputs["Vector"])
            col = mix_rgba(
                col,
                rgb_out(tuple(c * 0.80 for c in base_rgb)),
                map_range(tn.outputs["Fac"], 0.3, 0.75, 0.0, 0.5),
            )
            add_bump(tn.outputs["Fac"], 0.08, 0.002)

        elif kind == "paper":
            set_in(b, "Roughness", 0.82)
            pn = add_node("ShaderNodeTexNoise", Scale=160.0, Detail=6.0)
            L.new(obj_vec, pn.inputs["Vector"])
            add_bump(pn.outputs["Fac"], 0.025, 0.001)

        L.new(col, b.inputs["Base Color"])


# ---------------------------------------------------------------------------
# 4. Geometry Primitive Builders
# ---------------------------------------------------------------------------
STATIC_MESHES = []


def S(obj):
    STATIC_MESHES.append(obj)
    return obj


def assign_mat(obj, material):
    obj.data.materials.clear()
    obj.data.materials.append(material)
    return obj


def box(name, size, loc, material, bevel=0.0, rot=(0.0, 0.0, 0.0)):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0.0:
        md = o.modifiers.new("bev", "BEVEL")
        md.width = bevel
        md.segments = 3
        md.limit_method = "ANGLE"
        bpy.ops.object.modifier_apply(modifier=md.name)
        bpy.ops.object.shade_smooth()
    return assign_mat(o, material)


def cyl(name, r, h, loc, material, rot=(0.0, 0.0, 0.0), verts=32, r2=None):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, rotation=rot, vertices=verts)
    else:
        bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=h, location=loc, rotation=rot, vertices=verts)
    o = bpy.context.active_object
    o.name = name
    bpy.ops.object.shade_smooth()
    return assign_mat(o, material)


def sphere(name, r, loc, material, scale=(1.0, 1.0, 1.0), segs=28, rings=18):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=segs, ring_count=rings)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bpy.ops.object.shade_smooth()
    return assign_mat(o, material)


def plane(name, w, h, loc, rot, material):
    bpy.ops.mesh.primitive_plane_add(size=1.0, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.scale = (w, h, 1.0)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return assign_mat(o, material)


def rod(name, p0, p1, r, material, verts=16):
    v0, v1 = Vector(p0), Vector(p1)
    d = v1 - v0
    length = max(0.0005, d.length)
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=length, location=(v0 + v1) * 0.5, vertices=verts)
    o = bpy.context.active_object
    o.name = name
    o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    bpy.ops.object.shade_smooth()
    return assign_mat(o, material)


def bezier_tube(name, pts, r, material, res=3):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = r
    cu.bevel_resolution = res
    sp = cu.splines.new("BEZIER")
    sp.bezier_points.add(len(pts) - 1)
    for bp, p in zip(sp.bezier_points, pts):
        bp.co = p
        bp.handle_left_type = bp.handle_right_type = "AUTO"
    o = bpy.data.objects.new(name, cu)
    bpy.context.collection.objects.link(o)
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.object.convert(target="MESH")
    o = bpy.context.active_object
    o.name = name
    bpy.ops.object.shade_smooth()
    return assign_mat(o, material)


def leaf_blade(name, length, width, curl, material):
    bm = bmesh.new()
    nu, nv = 9, 4
    rows = []
    for i in range(nu + 1):
        u = i / nu
        half = width * (math.sin(math.pi * u) ** 0.78) * (1.0 - 0.22 * u)
        row = []
        for j in range(nv + 1):
            v = (j / nv) * 2.0 - 1.0
            x = v * half
            y = u * length
            z = -curl * (u * u) * length + abs(v) * half * 0.32
            row.append(bm.verts.new((x, y, z)))
        rows.append(row)
    for i in range(nu):
        for j in range(nv):
            bm.faces.new((rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]))
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.uv_layers.new(name="UVMap")
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    for poly in me.polygons:
        poly.use_smooth = True
    sol = o.modifiers.new("s", "SOLIDIFY")
    sol.thickness = 0.0016
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.object.modifier_apply(modifier="s")
    return assign_mat(o, material)


# ---------------------------------------------------------------------------
# 5. Instantiate Palette & Procedural Textures
# ---------------------------------------------------------------------------
dusk_sky_img = build_dusk_sky_tex()
monitor_img = build_monitor_screen_tex()
tolu_img = build_tolu_face_tex()
mat_img = build_cutting_mat_tex()
rug_img = build_checkered_rug_tex()
poster_1700_img = build_poster_1700_tex()
poster_map_img = build_poster_world_map_tex()
poster_bot_img = build_poster_botanical_tex()
globe_img = build_globe_tex()
hoodie_img = build_hoodie_ba5_tex()

m_brick = mat("brickWall", (0.39, 0.37, 0.35), 0.88, kind="brick_wall")
m_ceil = mat("ceiling", (0.42, 0.41, 0.39), 0.90, kind="paper")
m_floor = mat("walnutFloor", (0.18, 0.10, 0.055), 0.42, kind="floor_wood")
m_desk = mat("walnutDesk", (0.27, 0.15, 0.075), 0.38, kind="wood")
m_wood_dark = mat("darkFrameWood", (0.14, 0.085, 0.05), 0.44, kind="wood")
m_trim = mat("windowTrim", (0.14, 0.15, 0.18), 0.48, kind="plastic")
m_charcoal = mat("matteCharcoal", (0.045, 0.048, 0.056), 0.44, kind="plastic")
m_navy_case = mat("navyKeyboard", (0.05, 0.09, 0.20), 0.38, metal=0.25, kind="plastic")
m_wrist_blue = mat("blueWristRest", (0.10, 0.22, 0.52), 0.72, kind="fabric")
m_key_white = mat("keycapWhite", (0.88, 0.85, 0.79), 0.42, kind="plastic")
m_key_navy = mat("keycapNavy", (0.08, 0.14, 0.32), 0.44, kind="plastic")
m_key_accent = mat("keycapAccent", (0.84, 0.36, 0.14), 0.38, kind="plastic")
m_silver = mat("brushedSilver", (0.68, 0.70, 0.73), 0.26, metal=0.95, kind="metal")
m_gunmetal = mat("heatsinkGunmetal", (0.12, 0.13, 0.15), 0.30, metal=0.88, kind="metal")
m_brass = mat("agedBrass", (0.82, 0.61, 0.24), 0.26, metal=0.96, kind="metal")
m_pcb_green = mat("piPcbGreen", (0.04, 0.28, 0.13), 0.38, kind="plastic")
m_terracotta = mat("terracotta", (0.64, 0.30, 0.17), 0.85, kind="terracotta")
m_ceramic = mat("oatCeramic", (0.82, 0.77, 0.68), 0.24, kind="ceramic")
m_coffee = mat("darkEspresso", (0.03, 0.015, 0.008), 0.06)
m_soil = mat("pottingSoil", (0.09, 0.06, 0.04), 0.95, kind="terracotta")
m_leaf_dark = mat("leafForest", (0.06, 0.22, 0.08), 0.48, kind="leaf")
m_leaf_mid = mat("leafSage", (0.12, 0.32, 0.11), 0.48, kind="leaf")
m_leaf_bright = mat("leafFresh", (0.18, 0.39, 0.13), 0.50, kind="leaf")
m_paper = mat("creamPaper", (0.91, 0.88, 0.80), 0.82, kind="paper")
m_leather = mat("plannerCover", (0.08, 0.07, 0.065), 0.62, kind="fabric")
m_sticky_yel = mat("stickyYellow", (0.96, 0.84, 0.36), 0.80, kind="paper")
m_sticky_sage = mat("stickySage", (0.68, 0.82, 0.68), 0.80, kind="paper")
m_lanyard = mat("navyLanyard", (0.08, 0.18, 0.44), 0.78, kind="fabric")
m_chair_mesh = mat("chairBlackMesh", (0.022, 0.024, 0.030), 0.90, kind="plastic")
m_hoodie = mat("hoodieBlack", (0.132, 0.135, 0.144), 0.96, image_obj=hoodie_img, kind="fleece_cotton")
m_hoodie_fold = mat("hoodieBlackFold", (0.016, 0.0165, 0.018), 0.96, kind="fleece_cotton")

m_rug = mat("checkeredRug", (1, 1, 1), 0.92, image_obj=rug_img, kind="fabric")
m_cutmat = mat("cuttingMat", (1, 1, 1), 0.68, image_obj=mat_img, kind="plastic")
m_globe = mat("globeMap", (1, 1, 1), 0.38, image_obj=globe_img)
m_poster1700 = mat("poster1700", (1, 1, 1), 0.76, image_obj=poster_1700_img, kind="paper")
m_postermap = mat("posterWorldMap", (1, 1, 1), 0.76, image_obj=poster_map_img, kind="paper")
m_posterbot = mat("posterBotanical", (1, 1, 1), 0.76, image_obj=poster_bot_img, kind="paper")

cert_img = build_certificate_tex()
travel_snap_imgs = [build_travel_snapshot_tex(i) for i in range(7)]
boarding_imgs = [build_boarding_pass_tex(0), build_boarding_pass_tex(1)]
luggage_imgs = [build_luggage_tag_tex(0), build_luggage_tag_tex(1)]
sketch_server_img = build_sketch_server_tex()
sketch_palm_img = build_sketch_palm_runner_tex()
race_bib_img = build_race_bib_tex()
watch_face_img = build_watch_face_tex()
poster_music_img = build_poster_music_tex()

STICKY_SPECS = [
    # 0: Yellow (monitor bottom-right bezel — also NOTE_OBJS[0] anchor for /room/hi/<company>)
    (
        "Conditional Access 🔒",
        (0.98, 0.88, 0.40),
        [("Conditional", None), ("Access", "lock")],
        "bezel",
        0.315,
        -0.040,
        0.078,
        0.076,
        -0.112,
    ),
    # 1: Mint (monitor bottom-left bezel)
    (
        "MFA everywhere",
        (0.56, 0.88, 0.72),
        [("MFA", None), ("everywhere", None)],
        "bezel",
        -0.315,
        -0.040,
        0.078,
        0.076,
        0.095,
    ),
    # 2: Pink (monitor bottom-center-right bezel, clear of hanging ID badge)
    (
        "least privilege ✓",
        (0.97, 0.69, 0.77),
        [("least", None), ("privilege", "check")],
        "bezel",
        0.088,
        -0.039,
        0.076,
        0.074,
        0.074,
    ),
    # 3: Yellow (brick wall above-left of monitor)
    (
        "Joiner → Mover → Leaver",
        (0.98, 0.88, 0.40),
        [("Joiner", "arrow"), ("Mover", "arrow"), ("Leaver", None)],
        "wall",
        -0.365,
        1.385,
        0.090,
        0.088,
        0.088,
    ),
    # 4: Pink (brick wall above-right of monitor)
    (
        "check the sign-in logs",
        (0.97, 0.69, 0.77),
        [("check the", None), ("sign-in logs", None)],
        "wall",
        0.415,
        1.385,
        0.092,
        0.086,
        -0.096,
    ),
    # 5: Mint (brick wall left of monitor below homelab sketch)
    (
        "rotate the keys",
        (0.56, 0.88, 0.72),
        [("rotate", None), ("the keys", None)],
        "wall",
        -0.620,
        1.075,
        0.086,
        0.084,
        -0.105,
    ),
]
sticky_imgs = [build_sticky_note_tex(i, sp[1], sp[2]) for i, sp in enumerate(STICKY_SPECS)]
m_stickies = [
    mat(f"stickyHand_{i}", (1, 1, 1), 0.78, image_obj=im, emit="IMAGE", strength=0.14, kind="paper")
    for i, im in enumerate(sticky_imgs)
]

m_cert = mat("certArt", (1, 1, 1), 0.74, image_obj=cert_img, kind="paper")
m_race_bib = mat("raceBib517", (1, 1, 1), 0.78, image_obj=race_bib_img, kind="paper")
m_postermusic = mat("posterMusic", (1, 1, 1), 0.74, image_obj=poster_music_img, kind="paper")
m_watch_face = mat("sportsWatchFace", (0.02, 0.03, 0.05), 0.14, image_obj=watch_face_img, emit="IMAGE", strength=2.6)
m_ctrl_blue = mat("controllerMatteBlue", (0.105, 0.275, 0.610), 0.54, kind="plastic")
m_ctrl_dark = mat("controllerSlate", (0.055, 0.062, 0.080), 0.48, kind="plastic")
m_ctrl_glow = mat("controllerLightStrip", (0.30, 0.78, 1.0), 0.2, emit=(0.24, 0.72, 1.0), strength=8.5)
m_ctrl_dot_g = mat("ctrlDotGreen", (0.22, 0.68, 0.46), 0.45, kind="plastic")
m_ctrl_dot_a = mat("ctrlDotAmber", (0.86, 0.62, 0.20), 0.45, kind="plastic")
m_ctrl_dot_r = mat("ctrlDotCoral", (0.82, 0.30, 0.26), 0.45, kind="plastic")
m_ctrl_dot_b = mat("ctrlDotSky", (0.28, 0.60, 0.92), 0.45, kind="plastic")
m_watch_band = mat("watchSiliconeNavy", (0.065, 0.095, 0.155), 0.66, kind="plastic")
m_travel_snaps = [mat(f"travelSnap_{i}", (1, 1, 1), 0.62, image_obj=im, kind="paper") for i, im in enumerate(travel_snap_imgs)]
m_boarding = [mat(f"boardingPass_{i}", (1, 1, 1), 0.74, image_obj=im, kind="paper") for i, im in enumerate(boarding_imgs)]
m_luggage = [mat(f"luggageTag_{i}", (1, 1, 1), 0.78, image_obj=im, kind="paper") for i, im in enumerate(luggage_imgs)]
m_sketch_srv = mat("sketchServer", (1, 1, 1), 0.84, image_obj=sketch_server_img, kind="paper")
m_sketch_plm = mat("sketchPalmRunner", (1, 1, 1), 0.84, image_obj=sketch_palm_img, kind="paper")
m_masking_tape = mat("maskingTape", (0.89, 0.83, 0.66), 0.76, kind="paper")
m_polaroid_border = mat("polaroidBorder", (0.95, 0.94, 0.91), 0.52, kind="paper")
m_red_string = mat("travelStringRed", (0.76, 0.20, 0.16), 0.82, kind="fabric")
m_cork = mat("coasterCork", (0.52, 0.35, 0.20), 0.90, kind="terracotta")
m_white_gloss = mat("earbudsWhite", (0.93, 0.93, 0.94), 0.14)
m_phone_glass = mat("phoneFrostedBack", (0.07, 0.075, 0.088), 0.28, metal=0.35, kind="plastic")
m_bull_fur = mat("plushBullBrown", (0.23, 0.115, 0.058), 0.88, kind="fabric")
m_bull_muzzle = mat("plushBullTan", (0.56, 0.39, 0.25), 0.86, kind="fabric")
m_bull_horn = mat("plushBullCreamHorn", (0.90, 0.85, 0.73), 0.42, kind="ceramic")
m_bull_eye = mat("plushBullEye", (0.015, 0.015, 0.018), 0.08)
m_shoe_knit = mat("runnerShoeKnit", (0.11, 0.14, 0.19), 0.88, kind="fabric")
m_shoe_sole = mat("runnerShoeEva", (0.88, 0.87, 0.84), 0.64, kind="plastic")
m_ribbon_crimson = mat("medalRibbon", (0.58, 0.12, 0.14), 0.80, kind="fabric")

# Emissive materials
m_dusk_sky = mat("duskSky", (1, 1, 1), 1.0, image_obj=dusk_sky_img, emit="IMAGE", strength=1.65)
m_screen = mat("monitorScreen", (0.02, 0.03, 0.05), 0.14, image_obj=monitor_img, emit="IMAGE", strength=2.45)
m_tolu_scr = mat("toluScreen", (0.02, 0.05, 0.08), 0.18, image_obj=tolu_img, emit="IMAGE", strength=3.6)
m_lamp_bulb = mat("lampBulb", (1.0, 0.88, 0.66), 0.2, emit=(1.0, 0.72, 0.36), strength=28.0)
m_lamp_inner = mat("lampInnerGold", (0.92, 0.70, 0.36), 0.32, metal=0.65, emit=(1.0, 0.68, 0.32), strength=1.8)
m_fairy_bulb = mat("stringBulb", (1.0, 0.78, 0.42), 0.2, emit=(1.0, 0.54, 0.16), strength=32.0)
m_kb_red_glow = mat("kbRedGlow", (1.0, 0.32, 0.16), 0.3, emit=(1.0, 0.26, 0.12), strength=15.0)
m_kb_cyan_glow = mat("kbCyanGlow", (0.20, 0.75, 1.0), 0.3, emit=(0.18, 0.72, 1.0), strength=11.5)
m_kb_white_glow = mat("kbWhiteGlow", (1.0, 0.96, 0.90), 0.3, emit=(1.0, 0.94, 0.86), strength=6.2)
m_ring_light = mat("creatorRingLed", (0.94, 0.91, 0.86), 0.35, emit=(1.0, 0.84, 0.64), strength=0.65)
m_spk_blue = mat("speakerBlueLed", (0.2, 0.55, 1.0), 0.2, emit=(0.18, 0.52, 1.0), strength=7.5)
m_led_amber = mat("zimaAmberLed", (1.0, 0.65, 0.12), 0.2, emit=(1.0, 0.62, 0.10), strength=11.0)
m_led_green = mat("netGreenLed", (0.15, 0.95, 0.42), 0.2, emit=(0.15, 0.95, 0.42), strength=9.0)

# Architectural thin window glass (crisp faint interior reflection + zero refractive caustics noise!)
m_glass = bpy.data.materials.new("windowGlass")
m_glass.use_nodes = True
_gnt = m_glass.node_tree
for _nd in list(_gnt.nodes):
    if _nd.type != "OUTPUT_MATERIAL":
        _gnt.nodes.remove(_nd)
_g_out = [n for n in _gnt.nodes if n.type == "OUTPUT_MATERIAL"][0]
_g_tr = _gnt.nodes.new("ShaderNodeBsdfTransparent")
_g_gl = _gnt.nodes.new("ShaderNodeBsdfGlossy")
set_in(_g_gl, "Roughness", 0.06)
_g_mx = _gnt.nodes.new("ShaderNodeMixShader")
_g_mx.inputs["Fac"].default_value = 0.022
_gnt.links.new(_g_tr.outputs["BSDF"], _g_mx.inputs[1])
_gnt.links.new(_g_gl.outputs["BSDF"], _g_mx.inputs[2])
_gnt.links.new(_g_mx.outputs["Shader"], _g_out.inputs["Surface"])

m_curtain = mat("linenCurtain", (0.82, 0.79, 0.73), 0.88, kind="fabric")


# ---------------------------------------------------------------------------
# 6. Build Room Architecture, Window, Dusk Sky & Checkered Rug
# ---------------------------------------------------------------------------
X0, X1 = -1.65, 1.75
Y0, Y1 = -2.20, 0.78
H = 2.65

S(box("floor", (X1 - X0, Y1 - Y0, 0.05), ((X0 + X1) / 2, (Y0 + Y1) / 2, -0.025), m_floor))
S(box("ceiling", (X1 - X0, Y1 - Y0, 0.05), ((X0 + X1) / 2, (Y0 + Y1) / 2, H + 0.025), m_ceil))
S(box("wallL", (0.12, Y1 - Y0, H), (X0 - 0.06, (Y0 + Y1) / 2, H / 2), m_brick))
S(box("wallR", (0.12, Y1 - Y0, H), (X1 + 0.06, (Y0 + Y1) / 2, H / 2), m_brick))
S(box("wallF", (X1 - X0, 0.12, H), ((X0 + X1) / 2, Y0 - 0.06, H / 2), m_brick))

# Back painted-brick wall with window opening on the right (X: 0.78 .. 1.54, Z: 0.92 .. 1.88 so top cornice, curtains & window ivy sit in 16:10 frame!)
WX0, WX1, WZ0, WZ1 = 0.78, 1.54, 0.92, 1.88
WT = 0.14
BY = Y1 + WT / 2
S(box("wallB_left", (WX0 - X0, WT, H), ((X0 + WX0) / 2, BY, H / 2), m_brick))
S(box("wallB_right", (X1 - WX1, WT, H), ((WX1 + X1) / 2, BY, H / 2), m_brick))
S(box("wallB_low", (WX1 - WX0, WT, WZ0), ((WX0 + WX1) / 2, BY, WZ0 / 2), m_brick))
S(box("wallB_high", (WX1 - WX0, WT, H - WZ1), ((WX0 + WX1) / 2, BY, (WZ1 + H) / 2), m_brick))

# Baseboard skirting
S(box("baseboard_back", (X1 - X0, 0.022, 0.11), ((X0 + X1) / 2, Y1 - 0.011, 0.055), m_wood_dark))
S(box("baseboard_left", (0.022, Y1 - Y0, 0.11), (X0 + 0.011, (Y0 + Y1) / 2, 0.055), m_wood_dark))

# Window frame, mullions, deep wooden sill & glass
fw = 0.048
S(box("win_top", (WX1 - WX0 + 2 * fw, 0.12, fw), ((WX0 + WX1) / 2, Y1 + 0.02, WZ1 + fw / 2), m_trim, bevel=0.004))
S(box("win_bot", (WX1 - WX0 + 2 * fw, 0.12, fw), ((WX0 + WX1) / 2, Y1 + 0.02, WZ0 - fw / 2), m_trim, bevel=0.004))
S(box("win_l", (fw, 0.12, WZ1 - WZ0), (WX0 - fw / 2, Y1 + 0.02, (WZ0 + WZ1) / 2), m_trim, bevel=0.004))
S(box("win_r", (fw, 0.12, WZ1 - WZ0), (WX1 + fw / 2, Y1 + 0.02, (WZ0 + WZ1) / 2), m_trim, bevel=0.004))
S(box("win_mullion_h", (WX1 - WX0, 0.05, 0.032), ((WX0 + WX1) / 2, Y1 + 0.03, WZ0 + (WZ1 - WZ0) * 0.54), m_trim, bevel=0.003))
S(box("win_mullion_v", (0.028, 0.045, WZ1 - WZ0), ((WX0 + WX1) / 2, Y1 + 0.03, (WZ0 + WZ1) / 2), m_trim, bevel=0.003))
S(box("win_sill", (WX1 - WX0 + 0.18, 0.22, 0.036), ((WX0 + WX1) / 2, Y1 - 0.05, WZ0 - 0.064), m_desk, bevel=0.005))

win_glass_obj = S(plane("win_glass", WX1 - WX0, WZ1 - WZ0, ((WX0 + WX1) / 2, Y1 + 0.05, (WZ0 + WZ1) / 2), (R90, 0, 0), m_glass))
win_glass_obj.visible_shadow = False

sky_plane = plane("dusk_sky", 5.8, 4.2, ((WX0 + WX1) / 2 - 0.15, Y1 + 1.55, 1.62), (R90, 0, 0), m_dusk_sky)
sky_plane.visible_shadow = False
S(sky_plane)


# Gathered sheer curtain on the far-right window edge
def build_curtain(name, x_start, x_end):
    bm = bmesh.new()
    nx, nz = 28, 24
    z0, z1 = WZ0 - 0.22, WZ1 + 0.15
    grid = []
    for j in range(nz + 1):
        row = []
        for i in range(nx + 1):
            u = i / nx
            z = z0 + (z1 - z0) * (j / nz)
            x = x_start + (x_end - x_start) * u
            y = Y1 - 0.075 - 0.032 * math.sin(u * math.pi * 7.0) * (0.65 + 0.35 * (j / nz))
            row.append(bm.verts.new((x, y, z)))
        grid.append(row)
    for j in range(nz):
        for i in range(nx):
            bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.uv_layers.new(name="UVMap")
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    for p in me.polygons:
        p.use_smooth = True
    sol = o.modifiers.new("sol", "SOLIDIFY")
    sol.thickness = 0.005
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.object.modifier_apply(modifier="sol")
    return assign_mat(o, m_curtain)


S(build_curtain("curtain_left", WX0 - 0.10, WX0 + 0.14))
S(build_curtain("curtain_right", WX1 - 0.15, WX1 + 0.16))
S(cyl("curtain_rod", 0.011, WX1 - WX0 + 0.48, ((WX0 + WX1) / 2 + 0.02, Y1 - 0.07, WZ1 + 0.15), m_charcoal, rot=(0, R90, 0)))
for cr_end in (WX0 - 0.22, WX1 + 0.26):
    S(sphere(f"curtain_finial_{cr_end:.2f}", 0.018, (cr_end, Y1 - 0.07, WZ1 + 0.15), m_brass))

# Textured woven studio rug under the desk and chair (extended to back wall so woven kilim pattern is visible under desk too!)
rug_plane = plane("rug_dark", 2.48, 1.92, (0.0, -0.24, 0.002), (0, 0, 0), m_rug)
sol_rug = rug_plane.modifiers.new("sol", "SOLIDIFY")
sol_rug.thickness = 0.007
sol_rug.offset = 1.0
bpy.context.view_layer.objects.active = rug_plane
bpy.ops.object.modifier_apply(modifier="sol")
S(rug_plane)


# ---------------------------------------------------------------------------
# 7. Solid Walnut Desk, Green Cutting Mat & Centered ~40%-Width Ultrawide Monitor
# ---------------------------------------------------------------------------
DX, DY, DW, DD, DZ = 0.00, 0.39, 2.12, 0.72, 0.75
S(box("desk_top", (DW, DD, 0.042), (DX, DY, DZ - 0.021), m_desk, bevel=0.006))

# Matte black steel U-frame desk legs + modesty cable tray
for sx in (-1, 1):
    lx = DX + sx * (DW / 2 - 0.08)
    S(box("desk_leg_f", (0.048, 0.048, DZ - 0.042), (lx, DY - DD / 2 + 0.06, (DZ - 0.042) / 2), m_charcoal, bevel=0.004))
    S(box("desk_leg_b", (0.048, 0.048, DZ - 0.042), (lx, DY + DD / 2 - 0.06, (DZ - 0.042) / 2), m_charcoal, bevel=0.004))
    S(box("desk_runner", (0.048, DD - 0.08, 0.036), (lx, DY, 0.018), m_charcoal, bevel=0.004))
S(box("desk_crossbar", (DW - 0.18, 0.04, 0.04), (DX, DY + 0.18, DZ - 0.062), m_charcoal))

# Textured woven wool-felt desk mat centered beneath the ultrawide monitor
MX, MY = 0.00, 0.48
S(box("cutting_mat", (0.82, 0.42, 0.004), (MX, 0.25, DZ + 0.002), m_cutmat, bevel=0.0015))

# Centered 21:9 Flat Ultrawide Monitor (~40.9% of the 2.12m desk width: 0.84m glass + bezel = 0.868m!)
SW, SH = 0.84, 0.365
BEZ = 0.014
MZ_CENTER = DZ + 0.355
SCR_Y = MY - 0.025

# Heavy VESA monitor arm clamped to desk back
S(box("mon_clamp", (0.09, 0.09, 0.06), (MX - 0.05, DY + DD / 2 - 0.04, DZ + 0.01), m_charcoal, bevel=0.005))
S(cyl("mon_post", 0.021, 0.40, (MX - 0.05, DY + DD / 2 - 0.04, DZ + 0.21), m_charcoal))
S(rod("mon_arm_lower", (MX - 0.05, DY + DD / 2 - 0.04, DZ + 0.34), (MX + 0.04, MY + 0.06, DZ + 0.36), 0.018, m_charcoal))
S(rod("mon_arm_upper", (MX + 0.04, MY + 0.06, DZ + 0.36), (MX, MY + 0.025, MZ_CENTER), 0.016, m_charcoal))

# Ultrawide chassis & recessed bezel
S(box("mon_chassis", (SW + BEZ * 2, 0.034, SH + BEZ * 2 + 0.010), (MX, MY, MZ_CENTER - 0.003), m_charcoal, bevel=0.006))
S(box("mon_back_bump", (SW * 0.62, 0.026, SH * 0.56), (MX, MY + 0.024, MZ_CENTER), m_charcoal, bevel=0.008))
# Thin bezel frame bars around the flat glass
S(box("mon_bez_top", (SW + BEZ * 2, 0.010, BEZ), (MX, SCR_Y - 0.001, MZ_CENTER + SH / 2 + BEZ / 2), m_charcoal, bevel=0.002))
S(box("mon_bez_bot", (SW + BEZ * 2, 0.012, BEZ + 0.008), (MX, SCR_Y - 0.002, MZ_CENTER - SH / 2 - (BEZ + 0.008) / 2), m_charcoal, bevel=0.002))
S(box("mon_bez_l", (BEZ, 0.010, SH), (MX - SW / 2 - BEZ / 2, SCR_Y - 0.001, MZ_CENTER), m_charcoal, bevel=0.002))
S(box("mon_bez_r", (BEZ, 0.010, SH), (MX + SW / 2 + BEZ / 2, SCR_Y - 0.001, MZ_CENTER), m_charcoal, bevel=0.002))
S(box("mon_power_led", (0.010, 0.003, 0.003), (MX + SW / 2 - 0.04, SCR_Y - 0.0085, MZ_CENTER - SH / 2 - 0.009), m_led_amber))

# THE LIVE SCREEN QUAD ("Screen")
SC = Vector((MX, SCR_Y - 0.003, MZ_CENTER))
scr = plane("Screen", SW, SH, SC, (R90, 0, 0), m_screen)

# 6 Handwritten IT / Identity Sticky Notes (Yellow, Pink & Mint on monitor bezel and brick wall above/around desk)
def build_curled_sticky(name, w_n, h_n, loc, tilt_rad, note_mat):
    """Slightly curled 3D sticky-note sheet (flush top adhesive strip, gentle bottom-edge forward lift)."""
    bm = bmesh.new()
    ny = 5
    rows_v = []
    for j in range(ny + 1):
        vf = j / ny  # 0 = bottom edge, 1 = top adhesive edge
        lz = (vf - 0.5) * h_n
        lift_y = -0.0026 * ((1.0 - vf) ** 1.85)
        r0 = bm.verts.new((-w_n * 0.5, lift_y, lz))
        r1 = bm.verts.new((w_n * 0.5, lift_y, lz))
        rows_v.append((r0, r1))
    uv_l = bm.loops.layers.uv.new("UVMap")
    for j in range(ny):
        v0, v1 = j / ny, (j + 1) / ny
        f = bm.faces.new((rows_v[j][0], rows_v[j][1], rows_v[j + 1][1], rows_v[j + 1][0]))
        for lp, uv_c in zip(f.loops, [(0.0, v0), (1.0, v0), (1.0, v1), (0.0, v1)]):
            lp[uv_l].uv = uv_c
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (0.0, tilt_rad, 0.0)
    return assign_mat(o, note_mat)


NOTE_OBJS = []
for idx, (txt, _rgb, _lines, zone, px_off, pz_val, nw, nh, rz) in enumerate(STICKY_SPECS):
    if zone == "bezel":
        n_loc = (MX + px_off, SCR_Y - 0.0095, MZ_CENTER - SH / 2 + pz_val)
    else:
        n_loc = (px_off, Y1 - 0.0075, pz_val)
    np_obj = S(build_curled_sticky(f"sticky{idx}", nw, nh, n_loc, rz, m_stickies[idx]))
    NOTE_OBJS.append((np_obj, txt))

# Lanyard ID badge hanging from monitor arm underneath left side of ultrawide
BX_BADGE, BY_BADGE, BZ_BADGE = MX - 0.12, MY - 0.01, DZ + 0.088
S(
    bezier_tube(
        "badge_lanyard",
        [
            (BX_BADGE - 0.012, MY + 0.03, DZ + 0.22),
            (BX_BADGE - 0.018, BY_BADGE, BZ_BADGE + 0.055),
            (BX_BADGE + 0.018, BY_BADGE, BZ_BADGE + 0.055),
            (BX_BADGE + 0.012, MY + 0.03, DZ + 0.22),
        ],
        0.0032,
        m_lanyard,
    )
)
S(box("badge_holder", (0.056, 0.005, 0.084), (BX_BADGE, BY_BADGE, BZ_BADGE), m_paper, bevel=0.003, rot=(0, 0.06, -0.08)))
S(box("badge_header", (0.048, 0.0056, 0.016), (BX_BADGE - 0.001, BY_BADGE - 0.0004, BZ_BADGE + 0.026), m_lanyard, rot=(0, 0.06, -0.08)))
S(box("badge_clip", (0.014, 0.007, 0.012), (BX_BADGE + 0.002, BY_BADGE, BZ_BADGE + 0.046), m_silver))


# ---------------------------------------------------------------------------
# 8. White/Navy Mechanical Keyboard (Soft Red/White Glow), Blue Wrist Rest, Mouse,
#    Matte Blue Generic Wireless Game Controller, Sports Watch & Speakers
# ---------------------------------------------------------------------------
KX, KY = MX - 0.06, 0.22
KB_TILT = math.radians(5.5)
S(box("kb_case", (0.335, 0.132, 0.022), (KX, KY, DZ + 0.014), m_navy_case, bevel=0.005, rot=(KB_TILT, 0, 0)))

# Soft multi-tone RGB LED underglow strips recessed around keyboard case perimeter & plate
S(box("kb_glow_front_l", (0.16, 0.008, 0.0055), (KX - 0.08, KY - 0.064, DZ + 0.005), m_kb_red_glow))
S(box("kb_glow_front_r", (0.16, 0.008, 0.0055), (KX + 0.08, KY - 0.064, DZ + 0.005), m_kb_cyan_glow))
S(box("kb_glow_left", (0.008, 0.118, 0.0055), (KX - 0.165, KY, DZ + 0.005), m_kb_red_glow))
S(box("kb_glow_right", (0.008, 0.118, 0.0055), (KX + 0.165, KY, DZ + 0.005), m_kb_cyan_glow))
S(box("kb_glow_plate", (0.31, 0.108, 0.0025), (KX, KY, DZ + 0.024), m_kb_white_glow, rot=(KB_TILT, 0, 0)))

# Sculpted 75% keycaps (white alphas, navy modifiers, warm red/amber Esc)
U_KEY = 0.0188
rows_spec = [
    # bottom row -> top F-row
    ([1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.0, 1.0, 1.0], {0, 1, 2, 4, 5, 6, 7, 8}, set()),
    ([2.25] + [1.0] * 10 + [1.75, 1.0, 1.0], {0, 11, 12, 13}, set()),
    ([1.75] + [1.0] * 11 + [2.25, 1.0], {0, 12, 13}, set()),
    ([1.5] + [1.0] * 12 + [1.5, 1.0], {0, 13, 14}, set()),
    ([1.0] * 13 + [2.0, 1.0], {0, 13, 14}, set()),
    ([1.0] * 16, {1, 2, 3, 4, 9, 10, 11, 12, 15}, {0}),
]
for r_idx, (widths, navy_set, accent_set) in enumerate(rows_spec):
    total_u = sum(widths)
    cur_x = KX - (total_u * U_KEY) / 2.0
    y_row = KY - 0.048 + r_idx * (U_KEY * 1.02)
    z_row = DZ + 0.028 + (y_row - (KY - 0.05)) * math.tan(KB_TILT)
    for c_idx, wu in enumerate(widths):
        kw = wu * U_KEY
        kmat = m_key_accent if c_idx in accent_set else (m_key_navy if c_idx in navy_set else m_key_white)
        S(
            box(
                f"kb_key_{r_idx}_{c_idx}",
                (kw - 0.0024, U_KEY - 0.0024, 0.0085),
                (cur_x + kw / 2.0, y_row, z_row),
                kmat,
                bevel=0.002,
                rot=(KB_TILT, 0, 0),
            )
        )
        cur_x += kw

# Padded blue wrist rest + true 3D helical coiled custom keyboard cable with brushed-silver GX16 aviator connector!
S(box("kb_wrist_rest", (0.335, 0.072, 0.017), (KX, KY - 0.108, DZ + 0.011), m_wrist_blue, bevel=0.007))
S(
    bezier_tube(
        "kb_cable_stem",
        [(KX - 0.135, KY + 0.066, DZ + 0.015), (KX - 0.185, KY + 0.095, DZ + 0.014), (KX - 0.215, KY + 0.045, DZ + 0.015)],
        0.0036,
        m_key_white,
    )
)
coil_cu = bpy.data.curves.new("kb_cable_coil", "CURVE")
coil_cu.dimensions = "3D"
coil_cu.bevel_depth = 0.0021
coil_cu.bevel_resolution = 2
coil_sp = coil_cu.splines.new("POLY")
N_COIL_TURNS = 12
N_COIL_PTS = N_COIL_TURNS * 14 + 1
coil_sp.points.add(N_COIL_PTS - 1)
for ci in range(N_COIL_PTS):
    ct = ci / (N_COIL_PTS - 1)
    ang_c = ct * N_COIL_TURNS * 2.0 * math.pi
    coil_sp.points[ci].co = (
        KX - 0.224 + 0.0115 * math.cos(ang_c),
        (KY - 0.022) + ct * 0.152,
        DZ + 0.0155 + 0.0115 * math.sin(ang_c),
        1.0,
    )
coil_obj = bpy.data.objects.new("kb_cable_coil", coil_cu)
bpy.context.collection.objects.link(coil_obj)
bpy.ops.object.select_all(action="DESELECT")
bpy.context.view_layer.objects.active = coil_obj
coil_obj.select_set(True)
bpy.ops.object.convert(target="MESH")
coil_obj = bpy.context.active_object
bpy.ops.object.shade_smooth()
S(assign_mat(coil_obj, m_wrist_blue))
# GX16 metal aviator quick-disconnect barrel + routed host lead into rear cable clips
S(cyl("kb_aviator_conn", 0.0074, 0.036, (KX - 0.222, KY + 0.148, DZ + 0.013), m_silver, rot=(R90, 0, 0), verts=18))
S(
    bezier_tube(
        "kb_cable_host",
        [(KX - 0.222, KY + 0.172, DZ + 0.012), (KX - 0.21, KY + 0.25, DZ + 0.007), (MX - 0.05, MY + 0.06, DZ + 0.007)],
        0.0035,
        m_charcoal,
    )
)

# Smartphone face-down & generic earbuds pebble case tucked neatly on upper-left of desk mat so right side stays uncluttered!
PHX, PHY, PH_YAW = -0.345, 0.365, 0.16
S(box("desk_phone_body", (0.074, 0.150, 0.0086), (PHX, PHY, DZ + 0.0085), m_phone_glass, bevel=0.0035, rot=(0, 0, PH_YAW)))
S(box("desk_phone_island", (0.029, 0.031, 0.0024), (PHX - 0.016, PHY + 0.048, DZ + 0.0138), m_charcoal, bevel=0.002, rot=(0, 0, PH_YAW)))
for lx_o, ly_o in [(-0.007, 0.007), (-0.007, -0.007), (0.007, 0.0)]:
    S(cyl(f"desk_phone_lens_{lx_o}_{ly_o}", 0.0052, 0.0022, (PHX - 0.016 + lx_o, PHY + 0.048 + ly_o, DZ + 0.0152), m_gunmetal, verts=16))

APX, APY = -0.268, 0.395
S(box("earbuds_case", (0.056, 0.023, 0.042), (APX, APY, DZ + 0.0155), m_white_gloss, bevel=0.009, rot=(R90 * 0.92, 0, 0.28)))
S(sphere("earbuds_led", 0.0018, (APX + 0.003, APY - 0.012, DZ + 0.0265), m_led_amber, segs=10, rings=8))

# Ergonomic wireless mouse right beside keyboard
MSX, MSY = KX + 0.232, KY + 0.01
S(sphere("mouse_body", 0.033, (MSX, MSY, DZ + 0.018), m_charcoal, scale=(0.86, 1.48, 0.56)))
S(cyl("mouse_wheel", 0.0055, 0.005, (MSX, MSY + 0.022, DZ + 0.034), m_silver, rot=(0, R90, 0), verts=16))

# Generic Matte Blue Wireless Game Controller resting to the right of the keyboard (zero brand logos or console replica!)
CTRL_X, CTRL_Y, CTRL_YAW = 0.325, 0.182, -0.30
CTRL_PITCH = math.radians(11.0)
ct_ca, ct_sa = math.cos(CTRL_YAW), math.sin(CTRL_YAW)
ct_cp, ct_sp = math.cos(CTRL_PITCH), math.sin(CTRL_PITCH)


def ctrl_pt(lx, ly, lz):
    # Apply gentle forward pitch around local X so face controls & light strip face the chair view naturally
    py = ly * ct_cp - lz * ct_sp
    pz = ly * ct_sp + lz * ct_cp
    return (CTRL_X + lx * ct_ca - py * ct_sa, CTRL_Y + lx * ct_sa + py * ct_ca, DZ + 0.022 + pz)


CTRL_ROT = Euler((CTRL_PITCH, 0.0, CTRL_YAW), "XYZ")
# Rounded matte-blue center bridge + dark under-chassis
S(box("ctrl_bridge", (0.092, 0.056, 0.023), ctrl_pt(0.0, 0.004, 0.003), m_ctrl_blue, bevel=0.008, rot=CTRL_ROT))
S(box("ctrl_under", (0.078, 0.048, 0.012), ctrl_pt(0.0, 0.002, -0.006), m_ctrl_dark, bevel=0.004, rot=CTRL_ROT))

# Two flared ergonomic matte-blue hand grips
for s_g in (-1, 1):
    g_obj = S(
        sphere(
            f"ctrl_grip_{s_g}",
            0.024,
            ctrl_pt(s_g * 0.053, -0.020, -0.003),
            m_ctrl_blue,
            scale=(0.82, 1.95, 0.68),
            segs=22,
            rings=14,
        )
    )
    g_obj.rotation_euler = Euler((CTRL_PITCH * 0.7, s_g * -0.10, CTRL_YAW + s_g * -0.24), "XYZ")
    # Dark top shoulder bumper bar
    S(
        box(
            f"ctrl_bumper_{s_g}",
            (0.028, 0.010, 0.010),
            ctrl_pt(s_g * 0.036, 0.031, 0.006),
            m_ctrl_dark,
            bevel=0.003,
            rot=CTRL_ROT,
        )
    )

# Two concave dark analog thumbsticks
for s_st, (stx, sty) in enumerate([(-0.023, -0.009), (0.023, -0.009)]):
    S(cyl(f"ctrl_stick_stem_{s_st}", 0.0042, 0.010, ctrl_pt(stx, sty, 0.016), m_ctrl_dark, rot=CTRL_ROT, verts=14))
    S(cyl(f"ctrl_stick_cap_{s_st}", 0.0092, 0.0036, ctrl_pt(stx, sty, 0.0215), m_ctrl_dark, rot=CTRL_ROT, verts=20))

# Simple cross (+) D-pad on upper-left pad
S(box("ctrl_dpad_h", (0.020, 0.0066, 0.0045), ctrl_pt(-0.042, 0.010, 0.015), m_ctrl_dark, bevel=0.0012, rot=CTRL_ROT))
S(box("ctrl_dpad_v", (0.0066, 0.020, 0.0045), ctrl_pt(-0.042, 0.010, 0.015), m_ctrl_dark, bevel=0.0012, rot=CTRL_ROT))

# 4 simple plain colored dot face buttons on upper-right pad (zero console logos or letter glyphs!)
for b_i, (bdx, bdy, b_mat) in enumerate(
    [
        (0.0, 0.0085, m_ctrl_dot_a),
        (0.0085, 0.0, m_ctrl_dot_r),
        (0.0, -0.0085, m_ctrl_dot_g),
        (-0.0085, 0.0, m_ctrl_dot_b),
    ]
):
    S(cyl(f"ctrl_btn_{b_i}", 0.0036, 0.0045, ctrl_pt(0.042 + bdx, 0.010 + bdy, 0.015), b_mat, rot=CTRL_ROT, verts=14))

# Tiny generic menu pills + softly glowing sky-blue LED light strip across upper-center bridge!
for m_s in (-1, 1):
    S(cyl(f"ctrl_menu_{m_s}", 0.0022, 0.0035, ctrl_pt(m_s * 0.013, 0.011, 0.015), m_ctrl_dark, rot=CTRL_ROT, verts=12))
S(box("ctrl_light_strip", (0.032, 0.0038, 0.0026), ctrl_pt(0.0, 0.021, 0.0152), m_ctrl_glow, bevel=0.0008, rot=CTRL_ROT))

# Runner's GPS Sports Watch lying flat/angled on the warm lamp-lit left side of the desk (between planner & keyboard)
WT_X, WT_Y, WT_YAW = -0.335, 0.145, 0.38
wt_ca, wt_sa = math.cos(WT_YAW), math.sin(WT_YAW)


def wt_pt(lx, ly, lz):
    return (WT_X + lx * wt_ca - ly * wt_sa, WT_Y + lx * wt_sa + ly * wt_ca, DZ + 0.004 + lz)


WT_ROT = (0.0, 0.0, WT_YAW)
# Flexible perforated silicone sport strap halves resting flat on desk mat
S(box("watch_strap_top", (0.021, 0.056, 0.0032), wt_pt(0.0, 0.042, 0.0022), m_watch_band, bevel=0.0012, rot=WT_ROT))
S(box("watch_strap_bot", (0.021, 0.058, 0.0032), wt_pt(0.0, -0.043, 0.0022), m_watch_band, bevel=0.0012, rot=WT_ROT))
S(box("watch_keeper", (0.0235, 0.007, 0.0052), wt_pt(0.0, -0.046, 0.0026), m_charcoal, bevel=0.001, rot=WT_ROT))
S(box("watch_buckle", (0.023, 0.009, 0.0042), wt_pt(0.0, 0.068, 0.0026), m_silver, bevel=0.001, rot=WT_ROT))
# Matte slate round GPS watch case + bezel + orange start/lap physical side button + glowing OLED pace face
S(cyl("watch_case", 0.0225, 0.0105, wt_pt(0.0, 0.0, 0.0062), m_ctrl_dark, rot=WT_ROT, verts=28))
S(cyl("watch_bezel", 0.0210, 0.0022, wt_pt(0.0, 0.0, 0.0116), m_gunmetal, rot=WT_ROT, verts=28))
S(cyl("watch_face", 0.0182, 0.0012, wt_pt(0.0, 0.0, 0.0124), m_watch_face, rot=WT_ROT, verts=28))
S(cyl("watch_btn_start", 0.0024, 0.004, wt_pt(0.0225, 0.008, 0.0072), m_key_accent, rot=(0, R90, WT_YAW + 0.34), verts=12))
S(cyl("watch_btn_lap", 0.0022, 0.0035, wt_pt(0.0225, -0.008, 0.0072), m_silver, rot=(0, R90, WT_YAW - 0.34), verts=12))

# Studio desktop speakers flanking the larger centered ultrawide with soft blue LED base glow
for side, spx in (("L", MX - SW / 2 - 0.092), ("R", MX + SW / 2 + 0.092)):
    spy = MY - 0.01
    yaw = 0.16 if side == "L" else -0.16
    S(box(f"speaker_{side}", (0.098, 0.120, 0.174), (spx, spy, DZ + 0.091), m_charcoal, bevel=0.009, rot=(0, 0, yaw)))
    dx_f = -math.sin(yaw) * (-0.061)
    dy_f = math.cos(yaw) * (-0.061)
    S(cyl(f"spk_woofer_{side}", 0.033, 0.008, (spx + dx_f, spy + dy_f, DZ + 0.070), m_gunmetal, rot=(R90, 0, yaw)))
    S(cyl(f"spk_cone_{side}", 0.024, 0.010, (spx + dx_f, spy + dy_f, DZ + 0.070), m_navy_case, rot=(R90, 0, yaw)))
    S(cyl(f"spk_tweeter_{side}", 0.014, 0.008, (spx + dx_f, spy + dy_f, DZ + 0.134), m_silver, rot=(R90, 0, yaw)))
    # Soft blue base LED bar
    S(box(f"spk_led_{side}", (0.074, 0.092, 0.005), (spx, spy, DZ + 0.003), m_spk_blue, rot=(0, 0, yaw)))


# ---------------------------------------------------------------------------
# 9. Homelab (Left Under Lamp: 1.5x ZimaBoard + Switch) & Right Desk (1.5x Cyberdeck Tolu)
# ---------------------------------------------------------------------------
# 1.5x Scaled ZimaBoard single-board server placed directly in the warm golden desk-lamp pool!
ZX, ZY = -0.71, 0.34
Z_YAW = 0.22
ZW, ZD, ZH = 0.218, 0.138, 0.054
S(box("zima_body", (ZW, ZD, ZH * 0.58), (ZX, ZY, DZ + ZH * 0.29), m_silver, bevel=0.004, rot=(0, 0, Z_YAW)))
# 15 extruded dark gunmetal heatsink fins along the top
for fi in range(15):
    off = (fi - 7) * 0.0134
    fx = ZX + off * math.cos(Z_YAW)
    fy = ZY + off * math.sin(Z_YAW)
    S(box(f"zima_fin_{fi}", (0.0072, ZD * 0.92, ZH * 0.48), (fx, fy, DZ + ZH * 0.78), m_gunmetal, bevel=0.0015, rot=(0, 0, Z_YAW)))
# Front RJ45 & USB ports + amber/green status LEDs
z_front_x = ZX + math.sin(Z_YAW) * (ZD / 2 + 0.0015)
z_front_y = ZY - math.cos(Z_YAW) * (ZD / 2 + 0.0015)
S(box("zima_led_amber", (0.0075, 0.004, 0.006), (z_front_x - 0.068 * math.cos(Z_YAW), z_front_y - 0.068 * math.sin(Z_YAW), DZ + 0.018), m_led_amber, rot=(0, 0, Z_YAW)))
S(box("zima_led_green", (0.0075, 0.004, 0.006), (z_front_x - 0.051 * math.cos(Z_YAW), z_front_y - 0.051 * math.sin(Z_YAW), DZ + 0.018), m_led_green, rot=(0, 0, Z_YAW)))
for pi_port in range(2):
    px_off = 0.010 + pi_port * 0.034
    S(
        box(
            f"zima_eth_{pi_port}",
            (0.024, 0.008, 0.020),
            (z_front_x + px_off * math.cos(Z_YAW), z_front_y + px_off * math.sin(Z_YAW), DZ + 0.018),
            m_charcoal,
            rot=(0, 0, Z_YAW),
        )
    )

# Scaled 5-Port Metal Gigabit Network Switch right behind ZimaBoard + blinking LEDs on all ports
NX_SW, NY_SW = -0.74, 0.54
S(box("net_switch_body", (0.205, 0.116, 0.036), (NX_SW, NY_SW, DZ + 0.018), m_gunmetal, bevel=0.004, rot=(0, 0, 0.10)))
for sp_i in range(5):
    off = -0.066 + sp_i * 0.033
    sx_p = NX_SW + off * math.cos(0.10) + math.sin(0.10) * 0.058
    sy_p = NY_SW + off * math.sin(0.10) - math.cos(0.10) * 0.058
    S(box(f"switch_port_{sp_i}", (0.021, 0.006, 0.017), (sx_p, sy_p, DZ + 0.017), m_charcoal, rot=(0, 0, 0.10)))
    S(box(f"switch_led_l_{sp_i}", (0.0052, 0.004, 0.004), (sx_p - 0.004, sy_p - 0.001, DZ + 0.029), m_led_green))
    if sp_i in (0, 2, 4):
        S(box(f"switch_led_r_{sp_i}", (0.0052, 0.004, 0.004), (sx_p + 0.005, sy_p - 0.001, DZ + 0.029), m_led_amber))

# Short CAT6 Patch-Cable Bundle (3 color-coded braided cables held neatly with a velcro tie)
for pb_i, (p_off, p_mat) in enumerate([(-0.033, m_wrist_blue), (0.0, m_key_accent), (0.033, m_silver)]):
    S(
        bezier_tube(
            f"eth_patch_bundle_{pb_i}",
            [
                (NX_SW + p_off, NY_SW - 0.058, DZ + 0.017),
                (-0.815 + pb_i * 0.006, 0.445, DZ + 0.020 + pb_i * 0.004),
                (
                    z_front_x + (0.008 + min(1, pb_i) * 0.034) * math.cos(Z_YAW),
                    z_front_y - 0.008,
                    DZ + 0.018,
                )
                if pb_i < 2
                else (-0.70, 0.62, DZ + 0.012),
            ],
            0.0038,
            p_mat,
        )
    )
S(cyl("patch_velcro_tie", 0.011, 0.012, (-0.810, 0.445, DZ + 0.023), m_charcoal, rot=(R90 * 0.6, 0.3, 0.4), verts=16))

# Portable External NVMe SSD connected to ZimaBoard via short USB-C cable
SSDX, SSDY, SSD_YAW = -0.555, 0.355, 0.18
S(box("homelab_ssd_body", (0.058, 0.106, 0.012), (SSDX, SSDY, DZ + 0.006), m_gunmetal, bevel=0.003, rot=(0, 0, SSD_YAW)))
S(box("homelab_ssd_trim", (0.060, 0.108, 0.003), (SSDX, SSDY, DZ + 0.006), m_brass, bevel=0.001, rot=(0, 0, SSD_YAW)))
S(box("homelab_ssd_led", (0.005, 0.003, 0.003), (SSDX + 0.008, SSDY - 0.051, DZ + 0.009), m_spk_blue, rot=(0, 0, SSD_YAW)))
S(
    bezier_tube(
        "homelab_ssd_cable",
        [(SSDX - 0.01, SSDY + 0.053, DZ + 0.006), (-0.58, 0.43, DZ + 0.009), (ZX + 0.095, ZY + 0.02, DZ + 0.016)],
        0.0030,
        m_charcoal,
    )
)

# Molded desk cable clips routing monitor, switch, and cyberdeck cables neatly along rear desk surface
for clip_i, (clx, cly) in enumerate([(-0.40, 0.56), (-0.18, 0.58), (0.16, 0.57), (0.38, 0.52)]):
    S(sphere(f"cable_clip_{clip_i}", 0.012, (clx, cly, DZ + 0.005), m_charcoal, scale=(1.1, 0.9, 0.7), segs=14, rings=10))
S(
    bezier_tube(
        "routed_rear_trunk",
        [(-0.68, 0.56, DZ + 0.006), (-0.40, 0.56, DZ + 0.007), (-0.18, 0.58, DZ + 0.007), (-0.05, 0.66, DZ + 0.006)],
        0.0040,
        m_charcoal,
    )
)

# 1.5x Scaled Raspberry Pi Cyberdeck ("Tolu") moved into the open RIGHT side of the desk!
PIX, PIY = 0.54, 0.25
PI_YAW = -0.32  # Angled naturally toward the chair/viewer on the right side
S(box("cyberdeck_base", (0.178, 0.130, 0.027), (PIX, PIY, DZ + 0.0185), m_charcoal, bevel=0.0045, rot=(0, 0, PI_YAW)))
cp_ca, cp_sa = math.cos(PI_YAW), math.sin(PI_YAW)


def pi_pt(lx, ly, lz):
    return (PIX + lx * cp_ca - ly * cp_sa, PIY + lx * cp_sa + ly * cp_ca, DZ + lz)


S(box("pi_pcb", (0.132, 0.088, 0.006), pi_pt(-0.008, -0.008, 0.034), m_pcb_green, rot=(0, 0, PI_YAW)))
S(box("pi_usb_stack", (0.027, 0.054, 0.024), pi_pt(0.054, -0.012, 0.046), m_silver, bevel=0.002, rot=(0, 0, PI_YAW)))
S(box("pi_gpio", (0.078, 0.009, 0.012), pi_pt(-0.016, 0.024, 0.042), m_brass, rot=(0, 0, PI_YAW)))
S(box("pi_pwr_led", (0.006, 0.006, 0.0045), pi_pt(-0.064, -0.032, 0.039), m_kb_red_glow, rot=(0, 0, PI_YAW)))

# Angled 1.5x mini cyberdeck screen housing + glowing Tolu face
hood_center = Vector(pi_pt(0.0, 0.028, 0.078))
S(box("cyberdeck_hood", (0.148, 0.021, 0.096), hood_center, m_charcoal, bevel=0.0045, rot=(math.radians(-22), 0, PI_YAW)))
tolu_nrm = Vector((math.sin(PI_YAW), -math.cos(PI_YAW), 0.36)).normalized()
tolu_face = S(
    plane(
        "cyberdeck_screen",
        0.126,
        0.078,
        hood_center + tolu_nrm * 0.0125,
        (math.radians(68), 0, PI_YAW),
        m_tolu_scr,
    )
)
S(
    bezier_tube(
        "eth_cable_pi",
        [pi_pt(-0.075, 0.02, 0.028), (0.38, 0.44, DZ + 0.008), (0.10, 0.50, DZ + 0.008)],
        0.0038,
        m_charcoal,
    )
)


# ---------------------------------------------------------------------------
# 10. Articulated Desk Lamp with Beaded Brass Pull Chain + Studio Headphones on Stand (Left Desk)
# ---------------------------------------------------------------------------
LX, LY = -0.96, 0.43
J0 = Vector((LX, LY, DZ + 0.028))
J1 = Vector((LX - 0.04, LY + 0.03, DZ + 0.39))
J2 = Vector((LX + 0.25, LY - 0.11, DZ + 0.60))

S(cyl("lamp_base", 0.095, 0.026, (LX, LY, DZ + 0.013), m_charcoal))
S(cyl("lamp_collar", 0.025, 0.030, (LX, LY, DZ + 0.032), m_brass))
for j_idx, jp in enumerate((J0, J1, J2)):
    S(sphere(f"lamp_joint_{j_idx}", 0.019, jp, m_brass))

# Twin parallel articulated architect arms
S(rod("lamp_arm1a", J0, J1, 0.0085, m_charcoal))
S(rod("lamp_arm1b", J0 + Vector((0.022, 0, 0)), J1 + Vector((0.022, 0, 0)), 0.0055, m_charcoal))
S(rod("lamp_arm2a", J1, J2, 0.0085, m_charcoal))
S(rod("lamp_arm2b", J1 + Vector((0, 0, 0.024)), J2 + Vector((0, 0, 0.024)), 0.0055, m_charcoal))

LAMP_DIR = Vector((0.64, -0.16, -0.75)).normalized()
shade_pos = J2 + LAMP_DIR * 0.088
bpy.ops.mesh.primitive_cone_add(radius1=0.102, radius2=0.040, depth=0.150, vertices=36, end_fill_type="NOTHING")
shade = bpy.context.active_object
shade.name = "lamp_shade"
shade.rotation_euler = (-LAMP_DIR).to_track_quat("Z", "Y").to_euler()
shade.location = shade_pos
sol = shade.modifiers.new("s", "SOLIDIFY")
sol.thickness = 0.0045
bpy.context.view_layer.objects.active = shade
bpy.ops.object.modifier_apply(modifier="s")
bpy.ops.object.shade_smooth()
S(assign_mat(shade, m_charcoal))

# Brass socket cap + warm glowing inner bulb (visible_shadow=False so spotlight shines unobstructed)
S(cyl("lamp_socket_cap", 0.035, 0.048, J2 + LAMP_DIR * 0.015, m_brass, rot=(-LAMP_DIR).to_track_quat("Z", "Y").to_euler()))
BULB_POS = J2 + LAMP_DIR * 0.115
bulb_obj = S(sphere("lamp_bulb", 0.032, BULB_POS, m_lamp_bulb))
bulb_obj.visible_shadow = False

# Beaded brass pull chain hanging from the lamp socket!
CHAIN_TOP = J2 + Vector((0.038, -0.028, -0.025))
for bi in range(18):
    bz = CHAIN_TOP.z - bi * 0.011
    bx_s = CHAIN_TOP.x + math.sin(bi * 0.16) * 0.0012
    S(sphere(f"lamp_chain_bead_{bi}", 0.0036, (bx_s, CHAIN_TOP.y, bz), m_brass, segs=12, rings=10))
# Brass acorn pull finial at bottom of chain
S(cyl("lamp_chain_pull", 0.0072, 0.022, (CHAIN_TOP.x, CHAIN_TOP.y, CHAIN_TOP.z - 18 * 0.011 - 0.011), m_brass, r2=0.0038, verts=16))

# Over-Ear Studio Headphones on a Walnut & Brushed-Metal Stand (front-left desk corner, warmly lit by lamp!)
HPX, HPY, HP_YAW = -0.89, 0.18, 0.42
hp_ca, hp_sa = math.cos(HP_YAW), math.sin(HP_YAW)


def hp_pt(lx, ly, lz):
    return (HPX + lx * hp_ca - ly * hp_sa, HPY + lx * hp_sa + ly * hp_ca, DZ + lz)


S(cyl("hp_stand_base", 0.054, 0.012, (HPX, HPY, DZ + 0.006), m_wood_dark))
S(rod("hp_stand_post", hp_pt(0, 0.012, 0.012), hp_pt(0, 0.012, 0.228), 0.0065, m_gunmetal))
S(box("hp_stand_cradle", (0.042, 0.048, 0.010), hp_pt(0, 0.0, 0.230), m_wood_dark, bevel=0.003, rot=(0, 0, HP_YAW)))
# Padded headphone headband arch
hp_arch_pts = [
    hp_pt(-0.072 * math.cos(a), 0.0, 0.145 + 0.090 * math.sin(a))
    for a in np.linspace(0.05, math.pi - 0.05, 11)
]
S(bezier_tube("hp_headband", hp_arch_pts, 0.0115, m_leather, res=3))
# Left & right plush earcups + brushed metal yokes
for s_hp in (-1, 1):
    S(cyl(f"hp_cup_{s_hp}", 0.042, 0.026, hp_pt(s_hp * 0.068, 0.0, 0.125), m_charcoal, rot=(0, R90 + s_hp * 0.12, HP_YAW), scale_dummy=None) if False else box(f"hp_yoke_{s_hp}", (0.006, 0.016, 0.036), hp_pt(s_hp * 0.073, 0.0, 0.142), m_silver, rot=(0, 0, HP_YAW)))
    S(cyl(f"hp_shell_{s_hp}", 0.040, 0.024, hp_pt(s_hp * 0.068, 0.0, 0.122), m_charcoal, rot=(0, R90, HP_YAW), verts=24))
    S(cyl(f"hp_pad_{s_hp}", 0.041, 0.015, hp_pt(s_hp * 0.052, 0.0, 0.122), m_leather, rot=(0, R90, HP_YAW), verts=24))


# ---------------------------------------------------------------------------
# 11. 1.5x Desk Globe (Right), Open Planner/Notebook (Left-Front Under Lamp) & Coffee Mug
# ---------------------------------------------------------------------------
# 1.5x Scaled Desk Globe (r = 0.138m -> 27.6cm diameter sphere + brass meridian + turned walnut base)
GX, GY = 0.78, 0.45
S(cyl("globe_base", 0.096, 0.024, (GX, GY, DZ + 0.012), m_wood_dark))
S(cyl("globe_stem", 0.013, 0.068, (GX, GY, DZ + 0.052), m_brass))
GLB_C = Vector((GX, GY, DZ + 0.232))
S(
    bezier_tube(
        "globe_meridian",
        [
            (GX, GY, DZ + 0.082),
            (GX + 0.158, GY - 0.015, DZ + 0.156),
            (GX + 0.160, GY - 0.015, DZ + 0.306),
            (GX + 0.036, GY, DZ + 0.390),
        ],
        0.0068,
        m_brass,
    )
)
S(sphere("globe_sphere", 0.138, GLB_C, m_globe))
bpy.data.objects["globe_sphere"].rotation_euler = (math.radians(14), math.radians(-20), math.radians(108))

# Open weekly planner / notebook + dark pen placed in the warm lamp-lit left-front workspace
NBX, NBY = -0.53, 0.15
NB_ROT = 0.15
S(box("notebook_cover", (0.245, 0.178, 0.010), (NBX, NBY, DZ + 0.005), m_leather, bevel=0.002, rot=(0, 0, NB_ROT)))
for side_sgn in (-1, 1):
    off_x = side_sgn * 0.059
    px_n = NBX + off_x * math.cos(NB_ROT)
    py_n = NBY + off_x * math.sin(NB_ROT)
    S(box(f"notebook_page_{side_sgn}", (0.114, 0.168, 0.008), (px_n, py_n, DZ + 0.012), m_paper, bevel=0.002, rot=(0, side_sgn * -0.025, NB_ROT)))
# Brass twin-wire spiral rings along notebook spine
for ri in range(11):
    ry_off = (ri - 5) * 0.014
    rx_w = NBX - ry_off * math.sin(NB_ROT)
    ry_w = NBY + ry_off * math.cos(NB_ROT)
    S(cyl(f"notebook_ring_{ri}", 0.0055, 0.003, (rx_w, ry_w, DZ + 0.017), m_brass, rot=(0, R90, NB_ROT), verts=14))
# Pen resting diagonally across planner
S(rod("notebook_pen", (NBX - 0.01, NBY - 0.052, DZ + 0.020), (NBX + 0.088, NBY + 0.045, DZ + 0.020), 0.0046, m_charcoal))
S(rod("notebook_pen_tip", (NBX + 0.088, NBY + 0.045, DZ + 0.020), (NBX + 0.101, NBY + 0.058, DZ + 0.020), 0.0022, m_brass))

# Ceramic stoneware coffee mug on a Cork & Walnut Coaster (shifted slightly left so front-right corner hosts the furry Plush Bull!)
MGX, MGY = 0.79, 0.18
S(cyl("mug_coaster_rim", 0.054, 0.006, (MGX, MGY, DZ + 0.003), m_wood_dark))
S(cyl("mug_coaster_cork", 0.048, 0.007, (MGX, MGY, DZ + 0.0035), m_cork))
bpy.ops.mesh.primitive_cylinder_add(radius=0.043, depth=0.096, location=(MGX, MGY, DZ + 0.054), vertices=36, end_fill_type="NOTHING")
mug_wall = bpy.context.active_object
mug_wall.name = "mug_body"
sol_m = mug_wall.modifiers.new("s", "SOLIDIFY")
sol_m.thickness = 0.0055
bpy.context.view_layer.objects.active = mug_wall
bpy.ops.object.modifier_apply(modifier="s")
bpy.ops.object.shade_smooth()
S(assign_mat(mug_wall, m_ceramic))
S(cyl("mug_bottom", 0.041, 0.008, (MGX, MGY, DZ + 0.010), m_ceramic))
S(cyl("mug_coffee", 0.037, 0.004, (MGX, MGY, DZ + 0.086), m_coffee))
S(
    bezier_tube(
        "mug_handle",
        [(MGX + 0.041, MGY, DZ + 0.084), (MGX + 0.070, MGY, DZ + 0.056), (MGX + 0.041, MGY, DZ + 0.028)],
        0.0062,
        m_ceramic,
    )
)

# Small Plush Bull on the Front-Right Desk Corner (brown with curved cream horns & REAL Blender HAIR particle fur!)
BLX, BLY, BL_YAW = 0.935, 0.205, math.radians(146)  # (+ly faces (-0.56, -0.83) -> directly toward the viewer/chair!)
bl_ca, bl_sa = math.cos(BL_YAW), math.sin(BL_YAW)


def bull_pt(lx, ly, lz):
    return (BLX + lx * bl_ca - ly * bl_sa, BLY + lx * bl_sa + ly * bl_ca, DZ + lz)


bull_fur_parts = []
# Chunky sitting/standing plush torso, shoulder hump, head & stubby legs
bull_body = S(sphere("bull_body", 0.043, bull_pt(0.0, -0.012, 0.048), m_bull_fur, scale=(0.88, 1.24, 0.86), segs=24, rings=16))
bull_body.rotation_euler = (0, 0, BL_YAW)
bull_fur_parts.append(bull_body)

bull_head = S(sphere("bull_head", 0.033, bull_pt(0.0, 0.040, 0.076), m_bull_fur, scale=(0.94, 0.96, 0.90), segs=22, rings=16))
bull_head.rotation_euler = (0, 0, BL_YAW)
bull_fur_parts.append(bull_head)

# Plush tan muzzle + stitched dark nostrils & glossy bead eyes
bull_muz = S(sphere("bull_muzzle", 0.020, bull_pt(0.0, 0.068, 0.068), m_bull_muzzle, scale=(1.08, 0.78, 0.78), segs=18, rings=12))
bull_muz.rotation_euler = (0, 0, BL_YAW)
for s_b in (-1, 1):
    S(sphere(f"bull_eye_{s_b}", 0.0044, bull_pt(s_b * 0.017, 0.062, 0.085), m_bull_eye, segs=12, rings=10))
    S(sphere(f"bull_nostril_{s_b}", 0.0026, bull_pt(s_b * 0.008, 0.082, 0.070), m_bull_eye, segs=10, rings=8))
    b_ear = S(sphere(f"bull_ear_{s_b}", 0.012, bull_pt(s_b * 0.034, 0.034, 0.086), m_bull_fur, scale=(1.35, 0.55, 0.65), segs=14, rings=10))
    b_ear.rotation_euler = (0, s_b * 0.35, BL_YAW)
    bull_fur_parts.append(b_ear)
    # Curved cream bull horns sweeping outward, forward, and upward!
    horn_pts = [
        bull_pt(s_b * 0.020, 0.038, 0.098),
        bull_pt(s_b * 0.044, 0.044, 0.108),
        bull_pt(s_b * 0.050, 0.056, 0.126),
        bull_pt(s_b * 0.038, 0.064, 0.138),
    ]
    for hi in range(len(horn_pts) - 1):
        r_h = 0.0075 * (1.0 - 0.58 * (hi / (len(horn_pts) - 1)))
        S(rod(f"bull_horn_{s_b}_{hi}", horn_pts[hi], horn_pts[hi + 1], r_h, m_bull_horn, verts=14))
    S(sphere(f"bull_horn_tip_{s_b}", 0.0028, horn_pts[-1], m_bull_horn, segs=10, rings=8))

for leg_k, (lx_b, ly_b) in enumerate([(-0.022, 0.020), (0.022, 0.020), (-0.023, -0.036), (0.023, -0.036)]):
    b_leg = S(cyl(f"bull_leg_{leg_k}", 0.0135, 0.036, bull_pt(lx_b, ly_b, 0.018), m_bull_fur, verts=16))
    bull_fur_parts.append(b_leg)
    S(cyl(f"bull_hoof_{leg_k}", 0.0138, 0.007, bull_pt(lx_b, ly_b, 0.0035), m_wood_dark, verts=16))

# Attach real Cycles HAIR particle fur to the brown plush bull parts (stripped automatically before room.glb export!)
for bp_idx, bp_obj in enumerate(bull_fur_parts):
    fur_mod = bp_obj.modifiers.new("plush_fur", "PARTICLE_SYSTEM")
    ps = bp_obj.particle_systems[-1].settings
    ps.type = "HAIR"
    ps.count = 1600 if bp_idx == 0 else (900 if bp_idx == 1 else 220)
    ps.hair_length = 0.0078 if bp_idx <= 1 else 0.0055
    ps.child_type = "INTERPOLATED"
    try:
        ps.rendered_child_count = 10
        ps.child_length = 0.95
        ps.roughness_2 = 0.014
        ps.roughness_2_size = 0.65
        ps.root_radius = 0.55
        ps.tip_radius = 0.10
        ps.radius_scale = 0.0011
    except Exception as _e:
        print("bull fur warning:", _e)


# ---------------------------------------------------------------------------
# 12. Original Framed Wall Art (Zero Copyrighted/Brand Art!) & Walnut Shelf
# ---------------------------------------------------------------------------
def build_framed_print(name, art_mat, w, h, cx, cz):
    ft = 0.018
    fd = 0.022
    y_wall = Y1 - 0.011
    S(box(f"{name}_back", (w + ft * 2, 0.008, h + ft * 2), (cx, Y1 - 0.004, cz), m_wood_dark))
    S(box(f"{name}_top", (w + ft * 2, fd, ft), (cx, y_wall, cz + h / 2 + ft / 2), m_wood_dark, bevel=0.002))
    S(box(f"{name}_bot", (w + ft * 2, fd, ft), (cx, y_wall, cz - h / 2 - ft / 2), m_wood_dark, bevel=0.002))
    S(box(f"{name}_l", (ft, fd, h), (cx - w / 2 - ft / 2, y_wall, cz), m_wood_dark, bevel=0.002))
    S(box(f"{name}_r", (ft, fd, h), (cx + w / 2 + ft / 2, y_wall, cz), m_wood_dark, bevel=0.002))
    S(plane(f"{name}_art", w, h, (cx, Y1 - 0.010, cz), (R90, 0, 0), art_mat))


# 1) "17:00 · BUILT AFTER 5" original print (left-center above ultrawide)
build_framed_print("poster_1700", m_poster1700, 0.225, 0.285, -0.470, 1.60)
# 2) Original World Map with 6 amber pins (centered above ultrawide)
WM_CX, WM_CZ, WM_W, WM_H = -0.045, 1.605, 0.380, 0.265
build_framed_print("poster_worldmap", m_postermap, WM_W, WM_H, WM_CX, WM_CZ)
# 3) Original Abstract Botanical print (right of map)
build_framed_print("poster_botanical", m_posterbot, 0.175, 0.230, 0.300, 1.61)
# 4) Original Music Poster: Stylized Vinyl & Waveform + "After 5, the music's louder." (right gallery beside window)
build_framed_print("poster_music", m_postermusic, 0.195, 0.250, 0.545, 1.585)

# --- Travel Wall: Postcards, Polaroids, Boarding Passes & Race Bib ("Capital City 10K" #517) ---
# Exact 3D wall coordinates of the 6 world-map pins (Panama, Germany, Nigeria, Saudi Arabia, Spain, Florida)
map_pin_3d = [
    (WM_CX + (pu - 0.5) * WM_W, Y1 - 0.013, WM_CZ + (0.5 - pv) * WM_H)
    for pu, pv in [(0.275, 0.47), (0.51, 0.26), (0.515, 0.48), (0.61, 0.41), (0.475, 0.32), (0.265, 0.37)]
]
for mp_i, mp_co in enumerate(map_pin_3d):
    S(sphere(f"map_pushpin_{mp_i}", 0.0048, mp_co, m_key_accent if mp_i % 2 == 0 else m_brass, segs=12, rings=10))

travel_cards_spec = [
    # (cx, cz, w, h, tilt_rad, snap_idx, target_pin_idx, is_polaroid)
    (-0.300, 1.565, 0.064, 0.078, 0.10, 0, 0, True),
    (-0.220, 1.385, 0.064, 0.078, -0.07, 5, 5, True),
    (-0.115, 1.382, 0.082, 0.058, 0.06, 4, 1, False),
    (-0.005, 1.385, 0.064, 0.078, -0.05, 3, 2, True),
    (-0.170, 1.785, 0.080, 0.056, -0.08, 6, 4, False),
]
for tc_i, (tcx, tcz, tcw, tch, t_rot, s_idx, p_idx, is_pol) in enumerate(travel_cards_spec):
    y_card = Y1 - 0.007
    if is_pol:
        S(plane(f"travel_pol_frame_{tc_i}", tcw, tch, (tcx, y_card, tcz), (R90, t_rot, 0), m_polaroid_border))
        S(plane(f"travel_pol_img_{tc_i}", tcw * 0.82, tch * 0.68, (tcx - math.sin(t_rot) * 0.005, y_card - 0.0008, tcz + math.cos(t_rot) * 0.005), (R90, t_rot, 0), m_travel_snaps[s_idx]))
    else:
        S(plane(f"travel_postcard_{tc_i}", tcw, tch, (tcx, y_card, tcz), (R90, t_rot, 0), m_travel_snaps[s_idx]))
    pin_co = (tcx, y_card - 0.003, tcz + tch * 0.38)
    S(sphere(f"travel_card_pin_{tc_i}", 0.0046, pin_co, m_key_accent, segs=12, rings=10))
    # Tiny sagging red travel string connecting card pushpin -> world-map country pushpin!
    dst_co = map_pin_3d[p_idx]
    mid_co = ((pin_co[0] + dst_co[0]) * 0.5, Y1 - 0.015, (pin_co[2] + dst_co[2]) * 0.5 - 0.018)
    S(bezier_tube(f"travel_string_{tc_i}", [pin_co, mid_co, dst_co], 0.0010, m_red_string, res=2))

# Perforated Boarding-Pass stubs pinned beside the travel cluster
for bp_i, (bpx, bpz, bprot) in enumerate([(0.105, 1.382, 0.06), (0.065, 1.785, -0.06)]):
    S(plane(f"boarding_pass_{bp_i}", 0.102, 0.044, (bpx, Y1 - 0.006, bpz), (R90, bprot, 0), m_boarding[bp_i]))
    S(sphere(f"boarding_pin_{bp_i}", 0.0042, (bpx - 0.038, Y1 - 0.009, bpz + 0.011), m_brass, segs=10, rings=8))

# Race Bib ("CAPITAL CITY 10K" #517) pinned to the wall right beside the travel photos!
BIB_CX, BIB_CZ, BIB_W, BIB_H, BIB_ROT = 0.255, 1.386, 0.118, 0.088, -0.065
S(plane("race_bib_sheet", BIB_W, BIB_H, (BIB_CX, Y1 - 0.0068, BIB_CZ), (R90, BIB_ROT, 0), m_race_bib))
bib_ca, bib_sa = math.cos(BIB_ROT), math.sin(BIB_ROT)
for bp_k, (bsx, bsz) in enumerate([(-1, 1), (1, 1), (-1, -1), (1, -1)]):
    lx_b, lz_b = bsx * (BIB_W * 0.42), bsz * (BIB_H * 0.40)
    px_b = BIB_CX + lx_b * bib_ca + lz_b * bib_sa
    pz_b = BIB_CZ - lx_b * bib_sa + lz_b * bib_ca
    S(sphere(f"race_bib_pin_{bp_k}", 0.0038, (px_b, Y1 - 0.0095, pz_b), m_silver if bp_k >= 2 else m_brass, segs=10, rings=8))


# --- 2 Original Hand-Drawn Line Sketches Pinned to the Brick Wall with Angled Masking Tape ---
def build_taped_sketch(name, sk_mat, w, h, cx, cz, rot_z):
    S(plane(name, w, h, (cx, Y1 - 0.006, cz), (R90, rot_z, 0), sk_mat))
    ca_s, sa_s = math.cos(rot_z), math.sin(rot_z)
    for ci, (sx_c, sz_c, t_ang) in enumerate([(-1, 1, 0.65), (1, 1, -0.65), (-1, -1, -0.58), (1, -1, 0.58)]):
        lx_t, lz_t = sx_c * (w * 0.46), sz_c * (h * 0.46)
        tx = cx + lx_t * ca_s + lz_t * sa_s
        tz = cz - lx_t * sa_s + lz_t * ca_s
        S(plane(f"{name}_tape_{ci}", 0.030, 0.011, (tx, Y1 - 0.0075, tz), (R90, rot_z + t_ang, 0), m_masking_tape))


# Sketch 1 (left brick wall above mint sticky note, between lamp shade & monitor): small server rack
build_taped_sketch("sketch_server_rack", m_sketch_srv, 0.136, 0.170, -0.620, 1.245, 0.045)
# Sketch 2 (right brick wall below music poster, between right speaker & window): coastal palm tree + runner
build_taped_sketch("sketch_palm_runner", m_sketch_plm, 0.142, 0.178, 0.595, 1.245, -0.050)

# --- Loaded Left Walnut Wall Shelf (IT Books, Framed Certificate, Running Trophy & Race Medal, Polaroids, Succulent, Luggage Tags) ---
SH_X, SH_Z, SH_W, SH_D = -1.01, 1.65, 0.76, 0.21
S(box("wall_shelf", (SH_W, SH_D, 0.030), (SH_X, Y1 - SH_D / 2, SH_Z), m_desk, bevel=0.004))
for brk_x in (SH_X - SH_W * 0.34, SH_X + SH_W * 0.34):
    S(box(f"shelf_bracket_v_{brk_x:.2f}", (0.016, 0.016, 0.11), (brk_x, Y1 - 0.012, SH_Z - 0.068), m_charcoal))
    S(box(f"shelf_bracket_h_{brk_x:.2f}", (0.016, SH_D * 0.78, 0.014), (brk_x, Y1 - SH_D * 0.42, SH_Z - 0.022), m_charcoal))

book_tones = [
    mat("bookNavy", (0.08, 0.14, 0.28), 0.68, kind="paper"),
    mat("bookRust", (0.58, 0.24, 0.13), 0.70, kind="paper"),
    mat("bookCream", (0.84, 0.80, 0.71), 0.74, kind="paper"),
    mat("bookOlive", (0.20, 0.29, 0.18), 0.70, kind="paper"),
    mat("bookOchre", (0.66, 0.46, 0.16), 0.72, kind="paper"),
    mat("bookSlate", (0.16, 0.20, 0.24), 0.70, kind="paper"),
]
# 5 upright networking/IT reference books + 1 leaning book with spine bands (zero real titles)
bx_cur = SH_X - 0.155
for bi, (bw, bh, bd) in enumerate(
    [(0.028, 0.205, 0.15), (0.034, 0.225, 0.16), (0.024, 0.190, 0.148), (0.031, 0.215, 0.155), (0.026, 0.198, 0.15)]
):
    bk_x = bx_cur + bw / 2
    bk_z = SH_Z + 0.015 + bh / 2
    S(box(f"shelf_book_{bi}", (bw, bd, bh), (bk_x, Y1 - 0.105, bk_z), book_tones[bi % len(book_tones)], bevel=0.002))
    # Subtle gold/cream spine stripe band
    S(box(f"shelf_book_band_{bi}", (bw * 0.86, 0.003, 0.010), (bk_x, Y1 - 0.105 - bd / 2 - 0.001, bk_z + bh * 0.26), m_brass if bi % 2 == 0 else m_paper))
    bx_cur += bw + 0.0025
# Leaning 6th book
S(box("shelf_book_lean", (0.028, 0.152, 0.205), (bx_cur + 0.034, Y1 - 0.105, SH_Z + 0.114), book_tones[5], bevel=0.002, rot=(0, -0.22, 0)))

# 2 flat horizontal books + small potted echeveria succulent perched on top!
flat_x = bx_cur + 0.118
S(box("shelf_book_flat0", (0.135, 0.145, 0.024), (flat_x, Y1 - 0.105, SH_Z + 0.027), book_tones[0], bevel=0.002, rot=(0, 0, 0.05)))
S(box("shelf_book_flat1", (0.125, 0.138, 0.022), (flat_x + 0.004, Y1 - 0.105, SH_Z + 0.050), book_tones[4], bevel=0.002, rot=(0, 0, -0.04)))
SUCC_SX, SUCC_SY, SUCC_SZ = flat_x, Y1 - 0.11, SH_Z + 0.061
S(cyl("shelf_succ_pot", 0.028, 0.042, (SUCC_SX, SUCC_SY, SUCC_SZ + 0.021), m_ceramic, r2=0.022))
for s_i in range(10):
    s_ang = s_i * 2.39996
    s_r = 0.009 + 0.011 * (s_i / 10.0)
    S(
        sphere(
            f"shelf_succ_leaf_{s_i}",
            0.012,
            (SUCC_SX + math.cos(s_ang) * s_r, SUCC_SY + math.sin(s_ang) * s_r, SUCC_SZ + 0.046 + 0.004 * (1 - s_i / 10.0)),
            m_leaf_bright if s_i % 2 == 0 else m_leaf_mid,
            scale=(0.75, 1.35, 0.65),
        )
    )

# Generic Framed Certificate on shelf (leaning slightly back against the brick wall, zero logos)
CERT_X, CERT_Y, CERT_Z = SH_X + 0.215, Y1 - 0.075, SH_Z + 0.078
S(box("shelf_cert_frame", (0.148, 0.012, 0.115), (CERT_X, CERT_Y, CERT_Z), m_wood_dark, bevel=0.002, rot=(-0.12, 0, -0.08)))
S(plane("shelf_cert_art", 0.132, 0.098, (CERT_X - 0.0005, CERT_Y - 0.007, CERT_Z - 0.0005), (R90 - 0.12, 0, -0.08), m_cert))

# Fanned Polaroid Stack resting near shelf front lip
for ps_i in range(4):
    S(
        box(
            f"shelf_polaroid_{ps_i}",
            (0.052, 0.062, 0.0018),
            (SH_X + 0.185 + ps_i * 0.004, Y1 - 0.162, SH_Z + 0.016 + ps_i * 0.002),
            m_polaroid_border,
            rot=(0, 0, -0.22 + ps_i * 0.16),
        )
    )

# Small Runner's Trophy + Race Finisher Medal Hanging on a Ribbon Over Front-Right Shelf Edge!
TRP_X, TRP_Y = SH_X + 0.325, Y1 - 0.115
S(box("shelf_trophy_base", (0.044, 0.044, 0.024), (TRP_X, TRP_Y, SH_Z + 0.027), m_wood_dark, bevel=0.002))
S(cyl("shelf_trophy_stem", 0.006, 0.046, (TRP_X, TRP_Y, SH_Z + 0.062), m_brass))
S(cyl("shelf_trophy_cup", 0.022, 0.042, (TRP_X, TRP_Y, SH_Z + 0.098), m_brass, r2=0.010))

MED_X, MED_Y, MED_Z = SH_X + 0.315, Y1 - 0.212, SH_Z - 0.088
S(
    bezier_tube(
        "race_medal_ribbon_l",
        [(MED_X - 0.018, Y1 - 0.13, SH_Z + 0.018), (MED_X - 0.016, MED_Y, SH_Z + 0.006), (MED_X - 0.004, MED_Y, MED_Z + 0.024)],
        0.0048,
        m_ribbon_crimson,
    )
)
S(
    bezier_tube(
        "race_medal_ribbon_r",
        [(MED_X + 0.018, Y1 - 0.13, SH_Z + 0.018), (MED_X + 0.016, MED_Y, SH_Z + 0.006), (MED_X + 0.004, MED_Y, MED_Z + 0.024)],
        0.0048,
        m_lanyard,
    )
)
S(cyl("race_medal_disc", 0.022, 0.0045, (MED_X, MED_Y, MED_Z), m_brass, rot=(R90, 0, 0.08), verts=28))
S(cyl("race_medal_inner", 0.015, 0.0055, (MED_X, MED_Y, MED_Z), m_brass, rot=(R90, 0, 0.08), verts=24))

# 2 Airplane Luggage Tags Hanging Off the Front of the Shelf (generic kraft/striped tags, zero airline logos)
for lt_i, (ltx, ltz_drop, lt_rot) in enumerate([(SH_X - 0.075, 0.074, 0.12), (SH_X - 0.020, 0.092, -0.10)]):
    S(
        bezier_tube(
            f"luggage_tag_cord_{lt_i}",
            [(ltx, Y1 - 0.16, SH_Z + 0.016), (ltx, Y1 - 0.212, SH_Z + 0.002), (ltx, Y1 - 0.212, SH_Z - ltz_drop + 0.036)],
            0.0014,
            m_charcoal,
        )
    )
    S(plane(f"luggage_tag_card_{lt_i}", 0.038, 0.072, (ltx, Y1 - 0.213, SH_Z - ltz_drop), (R90, lt_rot, 0), m_luggage[lt_i]))
    S(cyl(f"luggage_tag_eyelet_{lt_i}", 0.0038, 0.002, (ltx, Y1 - 0.213, SH_Z - ltz_drop + 0.028), m_brass, rot=(R90, 0, 0), verts=14))


# ---------------------------------------------------------------------------
# 13. Tech x Nature: Trailing Wall Ivy + Potted Plants
# ---------------------------------------------------------------------------
# Planter pot on left walnut shelf with 10 lush cascading ivy vines down the painted brick wall & shelf front
IVY_PX, IVY_PY, IVY_PZ = SH_X - 0.27, Y1 - 0.105, SH_Z + 0.015
S(cyl("ivy_pot", 0.068, 0.125, (IVY_PX, IVY_PY, IVY_PZ + 0.062), m_terracotta, r2=0.052))
S(cyl("ivy_pot_rim", 0.073, 0.020, (IVY_PX, IVY_PY, IVY_PZ + 0.116), m_terracotta))
S(cyl("ivy_soil", 0.064, 0.008, (IVY_PX, IVY_PY, IVY_PZ + 0.122), m_soil))

leaf_mats = (m_leaf_dark, m_leaf_mid, m_leaf_bright)

# Crown leaves overflowing the top of the shelf pot
for ki in range(12):
    ang = ki * 2.39996
    lf = leaf_blade(f"ivy_crown_{ki}", 0.075, 0.044, 0.45, leaf_mats[ki % 3])
    lf.location = (IVY_PX + math.cos(ang) * 0.04, IVY_PY + math.sin(ang) * 0.04, IVY_PZ + 0.128)
    lf.rotation_euler = Euler((math.radians(55), 0, ang - R90), "ZXY")
    S(lf)

# 9 cascading trailing ivy vines draping down the left brick wall, corner & shelf lip
vine_specs = [
    (-0.08, -0.05, 0.96, 0.055),
    (-0.03, -0.06, 1.12, -0.045),
    (0.03, -0.06, 0.86, 0.042),
    (0.08, -0.05, 0.72, -0.038),
    (0.14, -0.07, 0.56, 0.036),
    (-0.14, -0.04, 1.02, 0.050),
    (-0.20, -0.03, 0.82, -0.040),
    (0.20, -0.08, 0.42, -0.032),
    (-0.06, -0.09, 0.68, 0.046),
]
for v_idx, (dx0, dy0, v_len, sway_amp) in enumerate(vine_specs):
    pts = []
    steps = 9
    for si in range(steps):
        t = si / (steps - 1)
        vx = IVY_PX + dx0 + sway_amp * math.sin(t * math.pi * 2.3 + v_idx)
        vy = min(Y1 - 0.022, IVY_PY + dy0 - 0.02 * math.sin(t * math.pi))
        vz = (IVY_PZ + 0.11) - t * v_len
        pts.append((vx, vy, vz))
    S(bezier_tube(f"ivy_vine_{v_idx}", pts, 0.0024, m_leaf_dark))

    # Attach alternating ivy leaves along each hanging vine
    n_leaves = int(v_len / 0.062)
    for li in range(n_leaves):
        lt = (li + 0.4) / n_leaves
        lx_v = IVY_PX + dx0 + sway_amp * math.sin(lt * math.pi * 2.3 + v_idx) + (0.014 if li % 2 == 0 else -0.014)
        ly_v = min(Y1 - 0.028, IVY_PY + dy0 - 0.02 * math.sin(lt * math.pi) - 0.008)
        lz_v = (IVY_PZ + 0.10) - lt * v_len
        lf = leaf_blade(f"ivy_leaf_{v_idx}_{li}", 0.068 + 0.018 * ((li + v_idx) % 3), 0.042, 0.35, leaf_mats[(li + v_idx) % 3])
        lf.location = (lx_v, ly_v, lz_v)
        lf.rotation_euler = Euler(
            (math.radians(98 + (li % 3) * 10), math.radians((1 if li % 2 == 0 else -1) * 18), math.radians(-90 + (1 if li % 2 == 0 else -1) * 28)),
            "XYZ",
        )
        S(lf)

# Additional trailing wall ivy vine high on the left brick wall corner
corner_pts = [(-1.58, 0.35, 2.25 - k * 0.14 + 0.02 * math.sin(k)) for k in range(9)]
for k_p in range(len(corner_pts)):
    corner_pts[k_p] = (-1.56 + 0.03 * math.sin(k_p * 1.1), 0.25 + k_p * 0.05, 2.22 - k_p * 0.13)
S(bezier_tube("left_wall_vine", corner_pts, 0.0026, m_leaf_dark))
for k_p, cp in enumerate(corner_pts):
    lf = leaf_blade(f"left_wall_leaf_{k_p}", 0.082, 0.048, 0.32, leaf_mats[k_p % 3])
    lf.location = (cp[0] + 0.02, cp[1], cp[2])
    lf.rotation_euler = Euler((math.radians(95), math.radians(15), math.radians(-25 + (k_p % 2) * 35)), "XYZ")
    S(lf)


# Potted plant helper (for window sill & right floor Monstera)
def build_potted_plant(prefix, loc, pot_r, pot_h, n_leaves, leaf_len, leaf_w):
    px, py, pz = loc
    S(cyl(f"{prefix}_pot", pot_r, pot_h, (px, py, pz + pot_h / 2), m_terracotta, r2=pot_r * 0.78))
    S(cyl(f"{prefix}_rim", pot_r * 1.08, pot_h * 0.16, (px, py, pz + pot_h * 0.94), m_terracotta))
    S(cyl(f"{prefix}_soil", pot_r * 0.94, 0.008, (px, py, pz + pot_h * 0.98), m_soil))
    for k in range(n_leaves):
        yaw = k * 2.39996 + 0.4
        lift = 0.42 + 0.45 * ((k * 5) % 7) / 7.0
        base = Vector((px + math.cos(yaw) * pot_r * 0.2, py + math.sin(yaw) * pot_r * 0.2, pz + pot_h))
        tip = base + Vector((math.cos(yaw) * leaf_len * 0.45 * (1 - lift * 0.5), math.sin(yaw) * leaf_len * 0.45 * (1 - lift * 0.5), leaf_len * (0.45 + 0.45 * lift)))
        S(rod(f"{prefix}_stem_{k}", base, tip, max(0.0024, pot_r * 0.042), m_leaf_dark))
        lf = leaf_blade(f"{prefix}_leaf_{k}", leaf_len * (0.85 + 0.25 * (k % 3) / 2), leaf_w, 0.38, leaf_mats[k % 3])
        lf.location = tip
        lf.rotation_euler = Euler((math.radians(66 * lift), 0, yaw - R90), "ZXY")
        S(lf)


# Two Potted Plants of Different Heights on the Right Window Sill (silhouetted against dusk sky)
build_potted_plant("sill_plant", (WX0 + 0.46, Y1 - 0.07, WZ0 - 0.046), 0.060, 0.118, 15, 0.140, 0.040)
build_potted_plant("sill_pothos", (WX0 + 0.18, Y1 - 0.07, WZ0 - 0.046), 0.046, 0.082, 12, 0.105, 0.034)

# Trailing Ivy Swagged Across the Top of the Window & Curtain Rod + Hanging Tendrils!
win_top_vine_pts = [
    (WX0 - 0.14 + (WX1 - WX0 + 0.28) * (k / 10.0), Y1 - 0.085 - 0.015 * math.sin(k * 1.3), WZ1 + 0.13 - 0.055 * math.sin((k / 10.0) * math.pi))
    for k in range(11)
]
S(bezier_tube("win_top_ivy_runner", win_top_vine_pts, 0.0028, m_leaf_dark))
for w_k, wp_v in enumerate(win_top_vine_pts):
    for s_side in (-1, 1):
        lf = leaf_blade(f"win_top_leaf_{w_k}_{s_side}", 0.072, 0.044, 0.34, leaf_mats[(w_k + (0 if s_side < 0 else 1)) % 3])
        lf.location = (wp_v[0] + s_side * 0.016, wp_v[1] - 0.008, wp_v[2] - 0.008)
        lf.rotation_euler = Euler((math.radians(88 + (w_k % 3) * 12), math.radians(s_side * 22), math.radians(-90 + s_side * 34)), "XYZ")
        S(lf)

for hv_i, (hvx, hv_len) in enumerate([(WX0 + 0.05, 0.44), (WX0 + 0.27, 0.32), (WX0 + 0.50, 0.38), (WX1 - 0.06, 0.52)]):
    h_pts = [
        (hvx + 0.022 * math.sin(t * 5.0 + hv_i), Y1 - 0.082, (WZ1 + 0.10) - t * hv_len)
        for t in np.linspace(0.0, 1.0, 7)
    ]
    S(bezier_tube(f"win_hang_vine_{hv_i}", h_pts, 0.0022, m_leaf_dark))
    n_hl = int(hv_len / 0.065)
    for hli in range(n_hl):
        ht = (hli + 0.35) / n_hl
        lf = leaf_blade(f"win_hang_leaf_{hv_i}_{hli}", 0.064, 0.038, 0.32, leaf_mats[(hli + hv_i) % 3])
        lf.location = (hvx + 0.022 * math.sin(ht * 5.0 + hv_i) + (0.012 if hli % 2 == 0 else -0.012), Y1 - 0.088, (WZ1 + 0.09) - ht * hv_len)
        lf.rotation_euler = Euler((math.radians(96), math.radians(16 if hli % 2 == 0 else -16), math.radians(-90 + (24 if hli % 2 == 0 else -24))), "XYZ")
        S(lf)

# Lush potted floor Monstera right of the desk (tallest floor plant)
build_potted_plant("floor_monstera", (1.26, 0.05, 0.0), 0.148, 0.27, 16, 0.35, 0.118)

# Medium-Tall Potted Snake Plant (Sansevieria) on a Taller Wooden Stand by the Left Desk Edge so sword leaves rise proudly into frame!
SNK_X, SNK_Y = -1.10, 0.48
S(cyl("snake_stand_top", 0.115, 0.020, (SNK_X, SNK_Y, 0.46), m_wood_dark))
for sl_i in range(3):
    sla = sl_i * (2.0 * math.pi / 3.0) + 0.3
    S(rod(f"snake_stand_leg_{sl_i}", (SNK_X + math.cos(sla) * 0.075, SNK_Y + math.sin(sla) * 0.075, 0.45), (SNK_X + math.cos(sla) * 0.105, SNK_Y + math.sin(sla) * 0.105, 0.0), 0.011, m_wood_dark))
S(cyl("snake_pot", 0.108, 0.22, (SNK_X, SNK_Y, 0.58), m_ceramic, r2=0.092))
S(cyl("snake_soil", 0.100, 0.010, (SNK_X, SNK_Y, 0.686), m_soil))
for sb_i in range(11):
    sba = sb_i * 2.39996
    sbr = 0.025 + 0.048 * ((sb_i % 4) / 3.0)
    sb_h = 0.34 + 0.15 * ((sb_i * 3) % 5) / 4.0
    sw_blade = leaf_blade(f"snake_blade_{sb_i}", sb_h, 0.036, 0.08, leaf_mats[sb_i % 3])
    sw_blade.location = (SNK_X + math.cos(sba) * sbr, SNK_Y + math.sin(sba) * sbr, 0.685)
    sw_blade.rotation_euler = Euler((math.radians(82 + (sb_i % 3) * 4), math.radians((sb_i % 2 - 0.5) * 8), sba), "XYZ")
    S(sw_blade)

# --- Fitness (Subtle Under Desk: Pair of Hex Dumbbells by Right Desk Leg + Running Shoes Under Desk) ---
for db_i, (dbx, dby, db_yaw) in enumerate([(0.72, 0.50, 0.36), (0.84, 0.58, 0.68)]):
    db_ca, db_sa = math.cos(db_yaw), math.sin(db_yaw)
    p_l = (dbx - 0.072 * db_ca, dby - 0.072 * db_sa, 0.050)
    p_r = (dbx + 0.072 * db_ca, dby + 0.072 * db_sa, 0.050)
    S(rod(f"dumbbell_grip_{db_i}", p_l, p_r, 0.014, m_silver, verts=16))
    for end_k, ep in enumerate((p_l, p_r)):
        S(cyl(f"dumbbell_hex_{db_i}_{end_k}", 0.050, 0.046, ep, m_charcoal, rot=(0, R90, db_yaw), verts=6))

for sh_i, (shx, shy, sh_yaw) in enumerate([(0.20, 0.48, 0.16), (0.33, 0.51, -0.10)]):
    sh_ca, sh_sa = math.cos(sh_yaw), math.sin(sh_yaw)
    S(box(f"runner_sole_{sh_i}", (0.096, 0.265, 0.028), (shx, shy, 0.015), m_shoe_sole, bevel=0.008, rot=(0, 0, sh_yaw)))
    S(sphere(f"runner_upper_{sh_i}", 0.058, (shx, shy - 0.012 * sh_ca, 0.050), m_shoe_knit, scale=(0.76, 1.95, 0.68), segs=20, rings=14))
    bpy.data.objects[f"runner_upper_{sh_i}"].rotation_euler = (0, 0, sh_yaw)
    S(cyl(f"runner_collar_{sh_i}", 0.038, 0.036, (shx - 0.055 * (-sh_sa), shy - 0.055 * sh_ca, 0.074), m_charcoal, rot=(math.radians(-12), 0, sh_yaw), verts=18))
    # Subtle cream lace bars across tongue (zero brand logos)
    for lc_i in range(3):
        ly_l = 0.005 + lc_i * 0.022
        S(box(f"runner_lace_{sh_i}_{lc_i}", (0.034, 0.006, 0.004), (shx - ly_l * sh_sa, shy + ly_l * sh_ca, 0.078 - lc_i * 0.005), m_paper, rot=(0, 0, sh_yaw)))

# Content-Creator Small Phone Tripod + Subtle Standby Ring Light (tucked off to the right edge so it sits partly in frame without glare!)
RLX, RLY, RL_Z = 1.14, 0.24, 1.07
RL_YAW = math.radians(-42)
for tl_i in range(3):
    tla = RL_YAW + tl_i * (2.0 * math.pi / 3.0)
    S(rod(f"ringlight_leg_{tl_i}", (RLX, RLY, 0.34), (RLX + math.cos(tla) * 0.18, RLY + math.sin(tla) * 0.18, 0.0), 0.0085, m_charcoal))
S(rod("ringlight_mast", (RLX, RLY, 0.32), (RLX, RLY, RL_Z - 0.105), 0.010, m_charcoal))
bpy.ops.mesh.primitive_torus_add(
    major_radius=0.094,
    minor_radius=0.011,
    major_segments=34,
    minor_segments=12,
    location=(RLX, RLY, RL_Z),
    rotation=(R90, 0, RL_YAW),
)
rl_torus = bpy.context.active_object
rl_torus.name = "ringlight_halo"
bpy.ops.object.shade_smooth()
S(assign_mat(rl_torus, m_ring_light))
# Outer dark housing ring on back of LED diffuser + center phone clamp
bpy.ops.mesh.primitive_torus_add(
    major_radius=0.095,
    minor_radius=0.009,
    major_segments=34,
    minor_segments=10,
    location=(RLX - math.sin(RL_YAW) * 0.008, RLY + math.cos(RL_YAW) * 0.008, RL_Z),
    rotation=(R90, 0, RL_YAW),
)
rl_back = bpy.context.active_object
rl_back.name = "ringlight_housing"
bpy.ops.object.shade_smooth()
S(assign_mat(rl_back, m_charcoal))
S(rod("ringlight_neck", (RLX, RLY, RL_Z - 0.09), (RLX, RLY, RL_Z - 0.015), 0.0045, m_charcoal))
S(box("ringlight_clamp", (0.064, 0.020, 0.024), (RLX, RLY, RL_Z), m_charcoal, bevel=0.003, rot=(0, 0, RL_YAW)))

# Tiny desk succulent pot tucked between ZimaBoard and left speaker
S(cyl("desk_succ_pot", 0.030, 0.045, (-0.55, 0.49, DZ + 0.0225), m_ceramic, r2=0.024))
for sk in range(8):
    sa = sk * (math.pi * 2 / 8)
    S(
        sphere(
            f"desk_succ_{sk}",
            0.014,
            (-0.55 + math.cos(sa) * 0.014, 0.49 + math.sin(sa) * 0.014, DZ + 0.050),
            m_leaf_mid if sk % 2 else m_leaf_bright,
            scale=(0.75, 0.75, 1.35),
        )
    )


# ---------------------------------------------------------------------------
# 14. Glowing Warm String Lights Draped Across Wall & Window Frame (Visible in Tighter Frame!)
# ---------------------------------------------------------------------------
STRING_PINS = [
    (-1.42, 1.88),
    (-0.80, 1.85),
    (-0.18, 1.84),
    (0.45, 1.85),
    (WX0 - 0.02, 1.89),
    ((WX0 + WX1) / 2, 1.83),
    (WX1 + 0.02, 1.89),
]
STRING_SAGS = [0.068, 0.062, 0.062, 0.060, 0.055, 0.055]
BULB_POSITIONS = []
wire_pts = []
for (xa, za), (xb, zb), sag in zip(STRING_PINS[:-1], STRING_PINS[1:], STRING_SAGS):
    n_seg = max(4, int(round(abs(xb - xa) / 0.055)))
    for k in range(n_seg):
        u = k / n_seg
        px = xa + (xb - xa) * u
        pz = za + (zb - za) * u - sag * 4.0 * u * (1.0 - u)
        wire_pts.append((px, Y1 - 0.018, pz))
wire_pts.append((STRING_PINS[-1][0], Y1 - 0.018, STRING_PINS[-1][1]))
# Trailing vertical drop on right window edge
for kd in range(1, 9):
    wire_pts.append((WX1 + 0.045 + 0.005 * math.sin(kd), Y1 - 0.018, WZ1 + 0.08 - kd * 0.11))

S(bezier_tube("string_light_wire", wire_pts[::2], 0.0020, m_charcoal))
for idx_b, wp in enumerate(wire_pts):
    if idx_b % 2 == 1:
        b_loc = (wp[0], wp[1] - 0.008, wp[2] - 0.014)
        S(cyl(f"fairy_cap_{idx_b}", 0.0038, 0.008, (wp[0], wp[1] - 0.005, wp[2] - 0.005), m_charcoal))
        fb = S(sphere(f"fairy_bulb_{idx_b}", 0.0110, b_loc, m_fairy_bulb, scale=(0.88, 0.88, 1.22), segs=14, rings=10))
        fb.visible_shadow = False
        BULB_POSITIONS.append(list(b_loc))

# Camera-only soft optical bloom halos around each warm string-light bulb (NOT in STATIC_MESHES so room.glb stays compact!)
m_bulb_bloom = bpy.data.materials.new("stringBulbBloom")
m_bulb_bloom.use_nodes = True
_bb_nt = m_bulb_bloom.node_tree
for _n in list(_bb_nt.nodes):
    if _n.type != "OUTPUT_MATERIAL":
        _bb_nt.nodes.remove(_n)
_bb_out = [n for n in _bb_nt.nodes if n.type == "OUTPUT_MATERIAL"][0]
_bb_tr = _bb_nt.nodes.new("ShaderNodeBsdfTransparent")
_bb_em = _bb_nt.nodes.new("ShaderNodeEmission")
_bb_em.inputs["Color"].default_value = (1.0, 0.48, 0.14, 1.0)
_bb_em.inputs["Strength"].default_value = 1.25
_bb_lw = _bb_nt.nodes.new("ShaderNodeLayerWeight")
_bb_lw.inputs["Blend"].default_value = 0.62
_bb_math = _bb_nt.nodes.new("ShaderNodeMath")
_bb_math.operation = "POWER"
_bb_nt.links.new(_bb_lw.outputs["Facing"], _bb_math.inputs[0])
_bb_math.inputs[1].default_value = 4.6
# Facing = 1 - Blend -> invert via SUBTRACT so center of sphere blooms gently and fades smoothly to 0 at grazing edge!
_bb_inv = _bb_nt.nodes.new("ShaderNodeMath")
_bb_inv.operation = "SUBTRACT"
_bb_inv.inputs[0].default_value = 1.0
_bb_nt.links.new(_bb_lw.outputs["Fresnel"], _bb_inv.inputs[1])
_bb_nt.links.new(_bb_inv.outputs["Value"], _bb_math.inputs[0])
_bb_mx = _bb_nt.nodes.new("ShaderNodeMixShader")
_bb_nt.links.new(_bb_math.outputs["Value"], _bb_mx.inputs["Fac"])
_bb_nt.links.new(_bb_tr.outputs["BSDF"], _bb_mx.inputs[1])
_bb_nt.links.new(_bb_em.outputs["Emission"], _bb_mx.inputs[2])
_bb_nt.links.new(_bb_mx.outputs["Shader"], _bb_out.inputs["Surface"])

for hb_i, hb_loc in enumerate(BULB_POSITIONS):
    bh_obj = sphere(f"_bloom_fairy_{hb_i}", 0.025, hb_loc, m_bulb_bloom, segs=12, rings=10)
    bh_obj.visible_shadow = False
    bh_obj.visible_diffuse = False
    bh_obj.visible_glossy = False
    bh_obj.visible_transmission = False
    bh_obj.visible_volume_scatter = False


# ---------------------------------------------------------------------------
# 15. Foreground Studio Chair (Turned in Bottom-Left Corner, Below Desk Line)
#     + Cloth-Simulated Heavyweight Fleece Hoodie (Slumped Shoulders, 1 Hanging Sleeve, Small #A89C87 BA5 Mark)
# ---------------------------------------------------------------------------
CHX, CHY = -0.58, -0.03
CH_YAW = math.radians(-24)  # Turned toward monitor so hoodie sits partly in bottom-left corner & never blocks desk


def chair_pt(lx, ly, lz):
    ca, sa = math.cos(CH_YAW), math.sin(CH_YAW)
    return (CHX + lx * ca - ly * sa, CHY + lx * sa + ly * ca, lz)


# 5-star caster base + gas lift cylinder (low-slung studio height so top crest stays cleanly below z=0.75m desk line)
S(cyl("chair_gaslift", 0.024, 0.23, (CHX, CHY, 0.175), m_charcoal))
for leg_i in range(5):
    la = CH_YAW + leg_i * (2 * math.pi / 5)
    tip_x, tip_y = CHX + math.cos(la) * 0.26, CHY + math.sin(la) * 0.26
    S(rod(f"chair_star_{leg_i}", (CHX, CHY, 0.072), (tip_x, tip_y, 0.046), 0.015, m_charcoal))
    S(cyl(f"chair_wheel_{leg_i}", 0.022, 0.020, (tip_x, tip_y, 0.023), m_charcoal, rot=(0, R90, la), verts=16))

# Contoured seat cushion (+Y in chair local space faces forward toward the desk/monitor)
S(box("chair_seat", (0.44, 0.42, 0.052), chair_pt(0, 0.03, 0.32), m_chair_mesh, bevel=0.018, rot=(0, 0, CH_YAW)))

# Curved ergonomic low-back mesh backrest (top rail at z ~ 0.718m -> draped hoodie crest ~0.742m, 0% desk overlap!)
def build_curved_chair_back():
    bm = bmesh.new()
    nx, nz = 18, 14
    grid = []
    for k in range(nz + 1):
        vz = k / nz
        lz = 0.34 + vz * 0.378  # 0.34 .. 0.718
        # Gentle ergonomic taper near top corners
        half_w = 0.198 * (1.0 - 0.08 * (vz**3))
        row = []
        for i in range(nx + 1):
            u = (i / nx) * 2.0 - 1.0
            lx = u * half_w
            # Rounded top arch
            z_arch = lz - 0.020 * (u * u) * (vz**2)
            # Ergonomic forward wrap at outer edges + slight lumbar recline
            ly = -0.182 + 0.038 * (u * u) - 0.016 * vz
            row.append(bm.verts.new(chair_pt(lx, ly, z_arch)))
        grid.append(row)
    for k in range(nz):
        for i in range(nx):
            bm.faces.new((grid[k][i], grid[k][i + 1], grid[k + 1][i + 1], grid[k + 1][i]))
    me = bpy.data.meshes.new("chair_back_mesh")
    bm.to_mesh(me)
    bm.free()
    me.uv_layers.new(name="UVMap")
    o = bpy.data.objects.new("chair_back_mesh", me)
    bpy.context.collection.objects.link(o)
    for p in me.polygons:
        p.use_smooth = True
    sol = o.modifiers.new("sol", "SOLIDIFY")
    sol.thickness = 0.026
    sol.offset = 0.0
    sub = o.modifiers.new("sub", "SUBSURF")
    sub.levels = 1
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.object.modifier_apply(modifier="sol")
    bpy.ops.object.modifier_apply(modifier="sub")
    return assign_mat(o, m_chair_mesh)


S(build_curved_chair_back())

# T-armrests (kept low at z=0.475m so the hanging right sleeve drapes naturally beside/over the armrest)
for sx in (-1, 1):
    S(rod(f"chair_arm_post_{sx}", chair_pt(sx * 0.218, 0.00, 0.32), chair_pt(sx * 0.228, 0.00, 0.465), 0.012, m_charcoal))
    S(box(f"chair_arm_pad_{sx}", (0.056, 0.195, 0.020), chair_pt(sx * 0.228, 0.03, 0.475), m_charcoal, bevel=0.007, rot=(0, 0, CH_YAW)))


def build_cloth_simulated_hoodie():
    """Simulate a real heavyweight black fleece hoodie casually draped over the chair backrest:
    - Asymmetric gathered drape leaving the top-right curve of the chair backrest peeking out (zero stiff box-shell look!)
    - Slumped dropped shoulders & real Blender cloth-simulated vertical/diagonal gravity folds
    - Closed slouchy fleece hood draped naturally over the upper-left neckline (zero chair poking through!)
    - Small, subtle #A89C87 BA5 chest-logo mark preserved cleanly via cloth bending-stiffness vertex group
    - One connected heavyweight fleece sleeve hanging visibly down across/beside the right side of the chair back."""
    t_sim0 = time.time()

    # 1) Smooth invisible collision proxy around the curved chair backrest & right armrest
    #    (Sized +1.6cm proud of chair_back_mesh post-subdivision so cloth NEVER lets chair mesh poke through!)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=chair_pt(0.0, -0.178, 0.532), rotation=(math.radians(-3), 0, CH_YAW))
    col_back = bpy.context.active_object
    col_back.name = "_tmp_chair_collider"
    col_back.scale = (0.404, 0.058, 0.404)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bev_c = col_back.modifiers.new("bev", "BEVEL")
    bev_c.width = 0.024
    bev_c.segments = 4
    bpy.ops.object.modifier_apply(modifier="bev")
    sub_c = col_back.modifiers.new("sub", "SUBSURF")
    sub_c.levels = 2
    bpy.ops.object.modifier_apply(modifier="sub")

    # Right armrest + seat-side shelf collider so the hanging sleeve drapes forward/downward in full view
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=chair_pt(0.215, -0.04, 0.478), rotation=(0, 0, CH_YAW))
    col_arm = bpy.context.active_object
    col_arm.name = "_tmp_arm_collider"
    col_arm.scale = (0.085, 0.240, 0.028)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bev_a = col_arm.modifiers.new("bev", "BEVEL")
    bev_a.width = 0.012
    bev_a.segments = 3
    bpy.ops.object.modifier_apply(modifier="bev")

    bpy.ops.object.select_all(action="DESELECT")
    col_back.select_set(True)
    col_arm.select_set(True)
    bpy.context.view_layer.objects.active = col_back
    bpy.ops.object.join()

    col_back.modifiers.new("Collision", "COLLISION")
    col_back.collision.thickness_outer = 0.007
    col_back.collision.thickness_inner = 0.004
    col_back.collision.cloth_friction = 32.0
    col_back.collision.damping_factor = 0.85

    # 2) Build unified pullover hoodie mesh draped asymmetrically across lx in [-0.25 .. +0.145]
    #    (exposing lx = +0.145 .. +0.20 of the curved chair backrest rim behind the slumped right shoulder & hanging sleeve!)
    bm = bmesh.new()
    nu, nv = 46, 48
    grid = []
    pin_weights = {}
    stiff_weights = {}

    for j in range(nv + 1):
        v = j / nv
        row = []
        for i in range(nu + 1):
            u = i / nu
            hem_flare = 1.0 + 0.04 * max(0.0, (v - 0.45) / 0.55)
            # Keep right torso edge vertical around lx = +0.135 so it never tugs the hanging sleeve leftward across BA5!
            lx_min = -0.250 * hem_flare
            lx_max = 0.142 - 0.010 * max(0.0, (v - 0.30) / 0.70)
            lx = lx_min + u * (lx_max - lx_min)
            u_chair = max(-1.2, min(1.2, lx / 0.196))
            back_curve_y = 0.036 * min(1.0, u_chair * u_chair)

            # Slumped shoulders slope naturally downward on both outer sides
            right_slump = 0.038 * (max(0.0, (u - 0.74) / 0.26) ** 1.45)
            left_slump = 0.034 * (max(0.0, (0.24 - u) / 0.24) ** 1.5)
            shoulder_slump = right_slump + left_slump

            if v < 0.20:
                t_f = v / 0.20
                lz = 0.585 + t_f * 0.156 - shoulder_slump
                ly = -0.130 + back_curve_y - 0.012 * math.sin(u * math.pi * 4.0) * (1.0 - t_f)
            elif v < 0.30:
                t_c = (v - 0.20) / 0.10
                ang_c = t_c * math.pi
                gather_crest = 0.006 * math.sin(u * math.pi * 5.0 + 0.4)
                lz = 0.741 + 0.016 * math.sin(ang_c) - 0.010 * (u_chair * u_chair) - shoulder_slump + gather_crest
                ly = -0.130 - (1.0 - math.cos(ang_c)) * 0.048 + back_curve_y
            else:
                t_b = (v - 0.30) / 0.70
                lz = 0.741 - t_b * 0.405 - shoulder_slump * (1.0 - 0.35 * t_b)
                # Keep small 4cm chest-print patch (u~0.735, v~0.355) smooth while rich deep folds cascade across center, left, & lower drape
                logo_calm = 1.0 - 0.90 * math.exp(-(((u - 0.735) / 0.115) ** 2 + ((v - 0.355) / 0.08) ** 2))
                wave = (
                    logo_calm
                    * (
                        0.018 * math.sin(u * math.pi * 4.8 + 0.35 + t_b * 1.6)
                        + 0.011 * math.cos(u * math.pi * 8.2 - t_b * 2.3)
                    )
                    * (0.24 + 0.76 * t_b)
                )
                ly = -0.226 + back_curve_y - 0.014 * math.sin(t_b * math.pi * 0.8) + wave

            vert = bm.verts.new(chair_pt(lx, ly, lz))
            row.append(vert)

            # Soft friction anchor ONLY on center-left hidden seat-side wrap (u in 0.16..0.72)
            # Leaving the entire right shoulder (u > 0.72) 100% free to slump smoothly over the rounded chair corner (no stiff wing!)
            if 0.16 <= u <= 0.72 and 0.13 <= v <= 0.22:
                ux = 1.0 - abs((u - 0.44) / 0.30)
                vy = 1.0 - abs((v - 0.175) / 0.048)
                pin_weights[vert] = max(0.12, 0.68 * ux * vy)

            # Screen-print plastisol bending stiffness on the 4cm chest-logo zone + bottom ribbed waistband hem
            d_logo = math.sqrt(((u - 0.735) / 0.115) ** 2 + ((v - 0.355) / 0.075) ** 2)
            if d_logo < 1.0:
                stiff_weights[vert] = 0.94 * (1.0 - d_logo * d_logo)
            elif v > 0.90:
                stiff_weights[vert] = 0.55

        grid.append(row)

    uv_layer = bm.loops.layers.uv.new("UVMap")
    for j in range(nv):
        for i in range(nu):
            f = bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
            uvs = [
                (i / nu, 1.0 - j / nv),
                ((i + 1) / nu, 1.0 - j / nv),
                ((i + 1) / nu, 1.0 - (j + 1) / nv),
                (i / nu, 1.0 - (j + 1) / nv),
            ]
            for loop, uv_co in zip(f.loops, uvs):
                loop[uv_layer].uv = uv_co

    # 3) Extrude ONE connected 3D tubular sleeve + ribbed cuff hanging straight/slightly-outward down the right side!
    j_seat, j_front = 8, 21
    armhole_edge_verts = [grid[j][nu] for j in range(j_seat, j_front + 1)]  # 14 verts over the slumped right shoulder
    v_front_pt = Vector(grid[j_front][nu].co)
    v_seat_pt = Vector(grid[j_seat][nu].co)
    armpit_mid = []
    for k_b in (1, 2, 3):
        tb = k_b / 4.0
        p_lin = v_front_pt.lerp(v_seat_pt, tb)
        p_lin.z -= 0.016 * math.sin(tb * math.pi)
        bv = bm.verts.new(p_lin)
        armpit_mid.append(bv)

    bm.faces.new((grid[j_front][nu], grid[j_front - 1][nu], armpit_mid[0]))
    bm.faces.new((grid[j_front - 1][nu], grid[j_seat + 1][nu], armpit_mid[2], armpit_mid[0]))
    bm.faces.new((armpit_mid[0], armpit_mid[2], armpit_mid[1]))
    bm.faces.new((grid[j_seat + 1][nu], grid[j_seat][nu], armpit_mid[2]))

    ring_prev = armhole_edge_verts + armpit_mid  # 17-vertex closed manifold armhole loop
    n_ring = len(ring_prev)

    n_slv_steps = 26
    for s_i in range(1, n_slv_steps + 1):
        ts = s_i / n_slv_steps
        # Slumps smoothly down from shoulder corner (lx: +0.145 -> +0.195, z: 0.665 -> 0.355), hanging straight down on right!
        cx_l = 0.152 + 0.048 * math.sin(ts * math.pi * 0.65) + 0.010 * ts
        cy_l = -0.214 - 0.028 * math.sin(ts * math.pi * 0.78)
        cz_l = 0.665 - ts * 0.315
        if ts < 0.84:
            rad_y = 0.046 * (1.0 - 0.20 * (ts / 0.84))
            rad_x = 0.042 * (1.0 - 0.16 * (ts / 0.84))
        else:
            tc = (ts - 0.84) / 0.16
            rad_y = 0.0368 * (1.0 - 0.20 * math.sin(tc * math.pi * 0.7))
            rad_x = 0.0353 * (1.0 - 0.20 * math.sin(tc * math.pi * 0.7))

        ring_cur = []
        for k_v in range(n_ring):
            ang = -R90 - (k_v / n_ring) * (2.0 * math.pi) + 0.50
            crease = 1.0 + 0.08 * math.sin(ang * 3.0 + ts * 6.5) * math.sin(ts * math.pi)
            ox = cx_l + math.cos(ang) * rad_x * crease * 0.80
            oy = cy_l + math.sin(ang) * rad_y * crease * 0.76
            oz = cz_l - math.cos(ang) * rad_x * 0.24 * (1.0 - ts * 0.6)
            sv = bm.verts.new(chair_pt(ox, oy, oz))
            ring_cur.append(sv)
            # Gentle chair-contact guide on inner back side of mid-sleeve so it hangs vertically down the right side (never across BA5)
            if 0.24 <= ts <= 0.62 and k_v in (0, 1, n_ring - 1):
                pin_weights[sv] = 0.22
            if ts > 0.84:
                stiff_weights[sv] = 0.65

        for k_v in range(n_ring):
            k_next = (k_v + 1) % n_ring
            f_s = bm.faces.new((ring_prev[k_v], ring_prev[k_next], ring_cur[k_next], ring_cur[k_v]))
            for lp in f_s.loops:
                lp[uv_layer].uv = (0.05 + 0.16 * (k_v / n_ring), 0.05 + 0.18 * ts)
        ring_prev = ring_cur

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me_h = bpy.data.meshes.new("hoodie_drape")
    bm.to_mesh(me_h)
    vert_pin_list = [(v.index, w_p) for v, w_p in pin_weights.items()]
    vert_stiff_list = [(v.index, w_s) for v, w_s in stiff_weights.items()]
    bm.free()

    hoodie_obj = bpy.data.objects.new("hoodie_drape", me_h)
    bpy.context.collection.objects.link(hoodie_obj)
    for p in me_h.polygons:
        p.use_smooth = True

    vg = hoodie_obj.vertex_groups.new(name="hoodie_pin")
    for v_idx, w_p in vert_pin_list:
        vg.add([v_idx], w_p, "REPLACE")

    vg_stiff = hoodie_obj.vertex_groups.new(name="fleece_stiff")
    for v_idx, w_s in vert_stiff_list:
        vg_stiff.add([v_idx], w_s, "REPLACE")

    # 4) Run Blender CLOTH simulation on body + connected hanging sleeve
    cloth_mod = hoodie_obj.modifiers.new("Cloth", "CLOTH")
    cs = cloth_mod.settings
    cs.quality = 7
    cs.mass = 0.76
    cs.air_damping = 1.35
    cs.tension_stiffness = 24.0
    cs.compression_stiffness = 24.0
    cs.shear_stiffness = 15.0
    cs.bending_stiffness = 1.15
    if hasattr(cs, "vertex_group_bending"):
        cs.vertex_group_bending = "fleece_stiff"
        cs.bending_stiffness_max = 14.0
    cs.tension_damping = 9.0
    cs.compression_damping = 9.0
    cs.bending_damping = 2.8
    cs.vertex_group_mass = "hoodie_pin"
    cs.pin_stiffness = 0.58

    ccs = cloth_mod.collision_settings
    ccs.use_collision = True
    ccs.distance_min = 0.004
    ccs.use_self_collision = True
    ccs.self_distance_min = 0.0045
    ccs.self_friction = 14.0

    N_SIM_BODY = 30
    scene.frame_start = 1
    scene.frame_end = N_SIM_BODY
    for fr in range(1, N_SIM_BODY + 1):
        scene.frame_set(fr)

    deps = bpy.context.evaluated_depsgraph_get()
    baked_body_me = bpy.data.meshes.new_from_object(hoodie_obj.evaluated_get(deps))
    baked_body_me.name = "hoodie_drape_baked"
    hoodie_obj.modifiers.remove(cloth_mod)
    hoodie_obj.data = baked_body_me
    scene.frame_set(1)

    # 5) Natural Over-the-Top Fleece Hood Collar Cowl (hood pouch hangs over the seat side, while its plush
    #    folded hood collar/cowl wraps smoothly over the top center-left neckline into a soft V-throat lapel —
    #    zero bag pucker on the front chest, leaving the left torso folds & upper-left-chest BA5 mark completely clean!)
    hood_col_mod = hoodie_obj.modifiers.new("Collision", "COLLISION")
    hoodie_obj.collision.thickness_outer = 0.006
    hoodie_obj.collision.cloth_friction = 30.0

    bm_hd = bmesh.new()
    nu_h, nv_h = 28, 22
    hd_grid = []
    hd_pins = {}
    for jh in range(nv_h + 1):
        vh = jh / nv_h  # vh=0..0.42 hood pouch on seat side -> 0.42..0.68 collar cowl crest -> 0.68..1.0 front V-collar lapel
        h_row = []
        # Smooth width profile: wide soft hood cowl over top neckline, tapering gently to rounded V-collar front throat
        if vh < 0.55:
            half_w_h = 0.122 * (0.82 + 0.18 * math.sin((vh / 0.55) * math.pi * 0.65))
        else:
            tv = (vh - 0.55) / 0.45
            half_w_h = 0.122 * (1.0 - 0.46 * (tv**1.25))

        for ih in range(nu_h + 1):
            uh = ih / nu_h  # 0 left side of hood cowl .. 1 right side of hood cowl (ending left of BA5!)
            s_sym = (uh - 0.5) * 2.0  # -1..+1
            # Center of neckline sits at lx ~ -0.065m (aligned between left shoulder -0.25m and right shoulder +0.14m)
            lx_h = -0.068 + s_sym * half_w_h
            u_ch_h = max(-1.2, min(1.2, lx_h / 0.196))
            back_c_y = 0.036 * min(1.0, u_ch_h * u_ch_h)

            if vh < 0.40:
                # Seat-side hood pouch draping down behind the backrest (+Y side)
                tp = vh / 0.40
                lz_h = 0.610 + tp * 0.142
                ly_h = -0.112 + back_c_y + 0.020 * math.cos(s_sym * R90) * (1.0 - tp)
            elif vh < 0.70:
                # Continuous slouchy hood cowl rolling smoothly over the top neckline (no sharp cut seam!)
                tc = (vh - 0.40) / 0.30
                ang_c = tc * math.pi
                cowl_wave = 0.007 * math.sin(uh * math.pi * 3.0 + 0.5) * math.sin(ang_c)
                # Sides curve higher like a real hood cheek rim, center dips subtly into the open hood throat!
                cheek_lift = 0.014 * (s_sym * s_sym) * math.sin(ang_c)
                lz_h = 0.752 + 0.018 * math.sin(ang_c) + cheek_lift + cowl_wave - 0.008 * (u_ch_h * u_ch_h)
                ly_h = -0.112 - (1.0 - math.cos(ang_c)) * 0.062 + back_c_y
            else:
                # Front folded V-neck hood collar resting softly against the upper chest (z: 0.75 -> 0.692, above/left of BA5)
                tf = (vh - 0.70) / 0.30
                # Center V dips slightly lower than outer collar wings
                v_dip = 0.024 * (1.0 - 0.65 * (s_sym * s_sym)) * tf
                fold_f = 0.005 * math.sin(uh * math.pi * 4.0) * (1.0 - 0.4 * tf)
                lz_h = 0.752 - tf * 0.042 - v_dip
                # Tuck outer & bottom collar seam close to the torso surface while keeping plush rolled brim above it
                roll_out = 0.014 * math.sin((1.0 - tf) * math.pi * 0.8) * (0.4 + 0.6 * (s_sym * s_sym))
                ly_h = -0.236 + back_c_y - roll_out + fold_f

            hv = bm_hd.verts.new(chair_pt(lx_h, ly_h, lz_h))
            h_row.append(hv)
            # Anchor seat-side inner wrap & front V-collar seam so cowl settles snugly onto shoulders without sliding
            if 0.28 <= vh <= 0.42 and 0.20 <= uh <= 0.80:
                hd_pins[hv] = 0.55
            elif jh == nv_h:
                hd_pins[hv] = 0.78
            elif jh >= nv_h - 3 and (ih == 0 or ih == nu_h):
                hd_pins[hv] = 0.65
        hd_grid.append(h_row)

    uv_hd = bm_hd.loops.layers.uv.new("UVMap")
    for jh in range(nv_h):
        for ih in range(nu_h):
            fh = bm_hd.faces.new((hd_grid[jh][ih], hd_grid[jh][ih + 1], hd_grid[jh + 1][ih + 1], hd_grid[jh + 1][ih]))
            for lp in fh.loops:
                lp[uv_hd].uv = (0.06 + 0.14 * (ih / nu_h), 0.06 + 0.14 * (jh / nv_h))

    bmesh.ops.recalc_face_normals(bm_hd, faces=bm_hd.faces)
    me_hd = bpy.data.meshes.new("hoodie_hood")
    bm_hd.to_mesh(me_hd)
    hd_pin_list = [(v.index, wp) for v, wp in hd_pins.items()]
    bm_hd.free()

    hood_obj = bpy.data.objects.new("hoodie_hood", me_hd)
    bpy.context.collection.objects.link(hood_obj)
    for p in me_hd.polygons:
        p.use_smooth = True
    vg_hd = hood_obj.vertex_groups.new(name="hood_collar_pin")
    for v_idx, wp in hd_pin_list:
        vg_hd.add([v_idx], wp, "REPLACE")

    hd_cloth = hood_obj.modifiers.new("Cloth", "CLOTH")
    hcs = hd_cloth.settings
    hcs.quality = 6
    hcs.mass = 0.78
    hcs.air_damping = 1.4
    hcs.tension_stiffness = 24.0
    hcs.compression_stiffness = 24.0
    hcs.bending_stiffness = 1.45
    hcs.vertex_group_mass = "hood_collar_pin"
    hcs.pin_stiffness = 0.76
    hd_cloth.collision_settings.use_collision = True
    hd_cloth.collision_settings.distance_min = 0.004
    hd_cloth.collision_settings.use_self_collision = True
    hd_cloth.collision_settings.self_distance_min = 0.004

    N_SIM_HOOD = 22
    scene.frame_end = N_SIM_HOOD
    for fr in range(1, N_SIM_HOOD + 1):
        scene.frame_set(fr)

    deps2 = bpy.context.evaluated_depsgraph_get()
    baked_hd_me = bpy.data.meshes.new_from_object(hood_obj.evaluated_get(deps2))
    baked_hd_me.name = "hoodie_hood_baked"
    hood_obj.modifiers.remove(hd_cloth)
    hood_obj.data = baked_hd_me
    hoodie_obj.modifiers.remove(hood_col_mod)
    scene.frame_set(1)

    bpy.data.objects.remove(col_back, do_unlink=True)

    # 6) Smooth micro-facets -> apply Heavyweight Fleece Thickness (SOLIDIFY ~10mm) -> Subdivision
    for h_o, thick in ((hoodie_obj, 0.0095), (hood_obj, 0.0110)):
        assign_mat(h_o, m_hoodie)
        bpy.ops.object.select_all(action="DESELECT")
        bpy.context.view_layer.objects.active = h_o
        h_o.select_set(True)

        sm_mod = h_o.modifiers.new("fleece_relax", "SMOOTH")
        sm_mod.factor = 0.42
        sm_mod.iterations = 4
        bpy.ops.object.modifier_apply(modifier="fleece_relax")

        sol_mod = h_o.modifiers.new("fleece_thick", "SOLIDIFY")
        sol_mod.thickness = thick
        sol_mod.offset = 0.0
        sol_mod.use_even_offset = False
        sol_mod.use_rim = True
        bpy.ops.object.modifier_apply(modifier="fleece_thick")

        sub_base = h_o.modifiers.new("sub_base", "SUBSURF")
        sub_base.levels = 1
        sub_base.render_levels = 1
        bpy.ops.object.modifier_apply(modifier="sub_base")
        bpy.ops.object.shade_smooth()

        sub_ren = h_o.modifiers.new("sub_render", "SUBSURF")
        sub_ren.levels = 1
        sub_ren.render_levels = 1

    print(f"CLOTH_HOODIE_SIMULATED in {time.time() - t_sim0:.2f}s")
    return hoodie_obj, hood_obj


_h_body, _h_hood = build_cloth_simulated_hoodie()
S(_h_body)
S(_h_hood)


# ---------------------------------------------------------------------------
# 16. Apply Procedural PBR Node Graphs + Glowing Curtains + Volumetric Room Haze
# ---------------------------------------------------------------------------
apply_pbr_recipes()

# Make window curtains glow warmly where the dusk horizon light & string lights hit them (Principled + Translucent BSDF)
if "linenCurtain" in bpy.data.materials:
    _cm = bpy.data.materials["linenCurtain"]
    _cnt = _cm.node_tree
    _cout = [n for n in _cnt.nodes if n.type == "OUTPUT_MATERIAL"][0]
    _cbsdf = _cnt.nodes["Principled BSDF"]
    _ctr = _cnt.nodes.new("ShaderNodeBsdfTranslucent")
    _ctr.inputs["Color"].default_value = (1.0, 0.72, 0.48, 1.0)
    _cmx = _cnt.nodes.new("ShaderNodeMixShader")
    _cmx.inputs["Fac"].default_value = 0.48
    _cnt.links.new(_cbsdf.outputs["BSDF"], _cmx.inputs[1])
    _cnt.links.new(_ctr.outputs["BSDF"], _cmx.inputs[2])
    _cnt.links.new(_cmx.outputs["Shader"], _cout.inputs["Surface"])

# Subtle Volumetric Room Haze so the window dusk light and desk lamp draw soft atmospheric light shafts!
# (Intentionally NOT added to STATIC_MESHES so room.glb only exports solid surface geometry)
HAZE_DENSITY = float(os.environ.get("HAZE", "0.016"))
if HAZE_DENSITY > 0.0:
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=((X0 + X1) / 2, (Y0 + Y1) / 2, H / 2))
    haze_box = bpy.context.active_object
    haze_box.name = "_RoomHazeVolume"
    haze_box.scale = (X1 - X0 - 0.03, Y1 - Y0 - 0.03, H - 0.03)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    m_haze = bpy.data.materials.new("roomHazeVol")
    m_haze.use_nodes = True
    _hnt = m_haze.node_tree
    for _hn in list(_hnt.nodes):
        if _hn.type != "OUTPUT_MATERIAL":
            _hnt.nodes.remove(_hn)
    _hout = [n for n in _hnt.nodes if n.type == "OUTPUT_MATERIAL"][0]
    _hvs = _hnt.nodes.new("ShaderNodeVolumeScatter")
    _hvs.inputs["Color"].default_value = (0.94, 0.90, 0.88, 1.0)
    _hvs.inputs["Density"].default_value = HAZE_DENSITY
    _hvs.inputs["Anisotropy"].default_value = 0.62
    _hnt.links.new(_hvs.outputs["Volume"], _hout.inputs["Volume"])
    haze_box.data.materials.append(m_haze)


# ---------------------------------------------------------------------------
# 17. Cinematic Dusk Lighting: Warm Desk Lamp Key + Cool Twilight Window Fill
# ---------------------------------------------------------------------------
world = bpy.data.worlds.new("StudioWorld")
scene.world = world
world.use_nodes = True
bg_node = world.node_tree.nodes["Background"]
bg_node.inputs["Color"].default_value = (0.07, 0.11, 0.22, 1.0)
bg_node.inputs["Strength"].default_value = float(os.environ.get("AMB", "0.025"))

# 1) Desk Lamp Warm Key Spotlight (2700K tungsten cone onto 1.5x ZimaBoard, notebook, mat & keyboard)
LAMP_ENERGY = float(os.environ.get("LAMP", "175.0"))
LAMP_ORIGIN = J2 + LAMP_DIR * 0.11
bpy.ops.object.light_add(type="SPOT", location=LAMP_ORIGIN)
lamp_spot = bpy.context.active_object
lamp_spot.name = "LampSpot"
lamp_spot.data.energy = LAMP_ENERGY
lamp_spot.data.color = (1.0, 0.66, 0.33)
lamp_spot.data.spot_size = math.radians(108.0)
lamp_spot.data.spot_blend = 0.72
lamp_spot.data.shadow_soft_size = 0.045
lamp_spot.rotation_euler = LAMP_DIR.to_track_quat("-Z", "Y").to_euler()
lamp_spot.visible_glossy = False

# Co-located wide cross-desk tungsten reach from the same lamp bulb so the 1.5x Cyberdeck & 1.5x Globe on the right are warmly lit!
RIGHT_REACH_DIR = (Vector((0.68, 0.34, DZ + 0.10)) - LAMP_ORIGIN).normalized()
bpy.ops.object.light_add(type="SPOT", location=LAMP_ORIGIN)
lamp_right_reach = bpy.context.active_object
lamp_right_reach.name = "LampRightReach"
lamp_right_reach.data.energy = LAMP_ENERGY * 0.72
lamp_right_reach.data.color = (1.0, 0.67, 0.35)
lamp_right_reach.data.spot_size = math.radians(64.0)
lamp_right_reach.data.spot_blend = 0.82
lamp_right_reach.data.shadow_soft_size = 0.065
lamp_right_reach.rotation_euler = RIGHT_REACH_DIR.to_track_quat("-Z", "Y").to_euler()
lamp_right_reach.visible_glossy = False

# Subtle warm shade bounce fill right under the lamp head so nearby brick & ivy glow softly
bpy.ops.object.light_add(type="POINT", location=J2 + LAMP_DIR * 0.17)
lamp_bounce = bpy.context.active_object
lamp_bounce.name = "LampBounce"
lamp_bounce.data.energy = LAMP_ENERGY * 0.08
lamp_bounce.data.color = (1.0, 0.62, 0.28)
lamp_bounce.data.shadow_soft_size = 0.14
lamp_bounce.visible_glossy = False

# 2) Cool Twilight Blue Area Fill from the Right Window
bpy.ops.object.light_add(type="AREA", location=((WX0 + WX1) / 2, Y1 - 0.06, (WZ0 + WZ1) / 2))
win_fill = bpy.context.active_object
win_fill.name = "WindowDuskFill"
win_fill.data.shape = "RECTANGLE"
win_fill.data.size = WX1 - WX0
win_fill.data.size_y = WZ1 - WZ0
win_fill.data.energy = float(os.environ.get("FILL", "8.5"))
win_fill.data.color = (0.30, 0.50, 1.0)
win_fill.rotation_euler = (math.radians(90), 0.0, 0.0)  # points -Y into the room
win_fill.visible_glossy = False

# Low dusk horizon sun beam entering through the right window so curtains glow & soft light shafts cut through the room haze!
DUSK_DIR = Vector((-0.62, -0.56, -0.55)).normalized()
bpy.ops.object.light_add(type="SUN", location=(1.8, 1.8, 2.4))
dusk_sun = bpy.context.active_object
dusk_sun.name = "DuskRim"
dusk_sun.data.energy = float(os.environ.get("SUN", "2.35"))
dusk_sun.data.color = (0.86, 0.62, 0.88)
dusk_sun.data.angle = math.radians(3.8)
dusk_sun.rotation_euler = DUSK_DIR.to_track_quat("-Z", "Y").to_euler()
dusk_sun.visible_glossy = False

# Exterior dusk-afterglow backlight kissing the translucent linen curtains from just outside the window panes
for cur_x in (WX0 + 0.04, WX1 - 0.04):
    bpy.ops.object.light_add(type="AREA", location=(cur_x, Y1 + 0.14, (WZ0 + WZ1) / 2))
    cur_gl = bpy.context.active_object
    cur_gl.name = f"CurtainDuskBacklight_{cur_x:.2f}"
    cur_gl.data.shape = "RECTANGLE"
    cur_gl.data.size = 0.28
    cur_gl.data.size_y = WZ1 - WZ0
    cur_gl.data.energy = 11.5
    cur_gl.data.color = (0.96, 0.54, 0.34)
    cur_gl.rotation_euler = (math.radians(90), 0.0, 0.0)
    cur_gl.visible_glossy = False

# Emissive Monitor Screen Spill Light casting cool desktop blue/amber glow onto the mechanical keyboard, coiled cable & desk mat!
SCREEN_SPILL_DIR = Vector((0.0, -0.78, -0.62)).normalized()
bpy.ops.object.light_add(type="AREA", location=(MX, SCR_Y - 0.018, MZ_CENTER - 0.02))
scr_spill = bpy.context.active_object
scr_spill.name = "MonitorDeskSpill"
scr_spill.data.shape = "RECTANGLE"
scr_spill.data.size = SW * 0.90
scr_spill.data.size_y = SH * 0.82
scr_spill.data.energy = 3.8
scr_spill.data.color = (0.38, 0.60, 1.0)
scr_spill.rotation_euler = SCREEN_SPILL_DIR.to_track_quat("-Z", "Y").to_euler()
scr_spill.visible_glossy = False

# 3) Warmer String-Light Glow along the Upper Wall & Window
for sl_x in (-0.90, 0.02, 1.05):
    bpy.ops.object.light_add(type="POINT", location=(sl_x, Y1 - 0.12, 1.86))
    sl_pt = bpy.context.active_object
    sl_pt.data.energy = 4.4
    sl_pt.data.color = (1.0, 0.56, 0.20)
    sl_pt.data.shadow_soft_size = 0.16
    sl_pt.visible_glossy = False

# 4) Calibrated Foreground Chair & Fleece Drape Lighting:
#    Raking twilight room fill + warm left-wall desk-lamp bounce so the vertical black fleece folds,
#    slumped shoulders, hanging sleeve, subtle cotton fuzz, and #A89C87 BA5 chest mark read clearly (never washed gray, never pitch void!)
ROOM_FILL_POS = Vector((0.08, -1.24, 0.82))
ROOM_FILL_DIR = (Vector((-0.62, -0.24, 0.60)) - ROOM_FILL_POS).normalized()
bpy.ops.object.light_add(type="AREA", location=ROOM_FILL_POS)
room_fill = bpy.context.active_object
room_fill.name = "RoomSoftFill"
room_fill.data.size = 0.95
room_fill.data.energy = 15.5
room_fill.data.color = (0.68, 0.74, 0.94)
room_fill.rotation_euler = ROOM_FILL_DIR.to_track_quat("-Z", "Y").to_euler()
room_fill.visible_glossy = False

# Warm desk-lamp bounce off the left brick wall onto the foreground draped hoodie (zeroed in projA_off when lamp is off!)
HOODIE_RIM_POS = Vector((-1.02, -0.68, 0.82))
HOODIE_RIM_DIR = (Vector((-0.62, -0.24, 0.62)) - HOODIE_RIM_POS).normalized()
bpy.ops.object.light_add(type="AREA", location=HOODIE_RIM_POS)
hoodie_lamp_rim = bpy.context.active_object
hoodie_lamp_rim.name = "HoodieLampRim"
hoodie_lamp_rim.data.size = 0.60
hoodie_lamp_rim.data.energy = LAMP_ENERGY * 0.068
hoodie_lamp_rim.data.color = (1.0, 0.70, 0.38)
hoodie_lamp_rim.rotation_euler = HOODIE_RIM_DIR.to_track_quat("-Z", "Y").to_euler()
hoodie_lamp_rim.visible_glossy = False

bpy.ops.object.light_add(type="POINT", location=(0.45, 0.35, 0.42))
under_desk_bounce = bpy.context.active_object
under_desk_bounce.name = "UnderDeskBounce"
under_desk_bounce.data.energy = 3.6
under_desk_bounce.data.color = (1.0, 0.68, 0.36)
under_desk_bounce.data.shadow_soft_size = 0.38
under_desk_bounce.visible_glossy = False


# ---------------------------------------------------------------------------
# 18. Cameras: Chair View (CamA & CamPreview) + Screen Close-Up (CamB)
# ---------------------------------------------------------------------------
def add_camera(name, loc, target, fov_deg, use_dof=False, fstop=5.6):
    bpy.ops.object.camera_add(location=loc)
    c = bpy.context.active_object
    c.name = name
    d = Vector(target) - Vector(loc)
    c.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    c.data.sensor_fit = "HORIZONTAL"
    c.data.sensor_width = 36.0
    c.data.lens = 18.0 / math.tan(math.radians(fov_deg) / 2.0)
    c.data.clip_start = 0.03
    if use_dof:
        c.data.dof.use_dof = True
        c.data.dof.focus_distance = d.length
        c.data.dof.aperture_fstop = fstop
    return c


# Closer & slightly lower chair-view camera: desk fills ~90% of frame width, much less floor,
# centered ~40%-width ultrawide monitor, crisp BA5 hoodie mark bottom-left, 1.5x ZimaBoard left,
# and 1.5x Cyberdeck + 1.5x Globe warmly lit on the right!
A_POS = Vector((0.02, -1.40, 1.18))
A_TGT = Vector((0.00, 0.38, 0.935))
FOV_A = 75.5
FOV_B = float(os.environ.get("FOVB", "96.0"))
B_POS = SC + Vector((0.0, -0.55, 0.0))

camA = add_camera("CamA", A_POS, A_TGT, FOV_A, use_dof=False)
camB = add_camera("CamB", B_POS, SC, FOV_B, use_dof=False)
camPreview = add_camera("CamPreview", A_POS, A_TGT, 71.5, use_dof=True, fstop=8.2)

print(f"SCENE_BUILT in {time.time() - T_START:.2f}s (objects={len(bpy.data.objects)})")
sys.stdout.flush()


def render_still(cam, w, h, samples, out_path):
    scene.camera = cam
    scene.render.resolution_x = w
    scene.render.resolution_y = h
    scene.render.resolution_percentage = 100
    scene.cycles.samples = samples
    scene.render.filepath = out_path
    t0 = time.time()
    bpy.ops.render.render(write_still=True)
    dt = time.time() - t0
    print(f"RENDERED {out_path} ({w}x{h} @ {samples} spp) in {dt:.1f}s")
    sys.stdout.flush()
    return dt


# ---------------------------------------------------------------------------
# MODE 0: High-Detail Bottom-Left Corner Crop Preview (Fast Hoodie & Framing Inspection)
# ---------------------------------------------------------------------------
if MODE == "corner":
    cw = int(os.environ.get("PW", "1920"))
    ch = int(os.environ.get("PH", "1200"))
    cspp = int(os.environ.get("SPP", "84"))
    scene.render.use_border = True
    scene.render.use_crop_to_border = True
    scene.render.border_min_x = 0.0
    scene.render.border_max_x = float(os.environ.get("BX1", "0.42"))
    scene.render.border_min_y = 0.0
    scene.render.border_max_y = float(os.environ.get("BY1", "0.52"))
    corner_path = os.path.join(OUT, "corner_preview.png")
    render_still(camPreview, cw, ch, cspp, corner_path)
    scene.render.use_border = False
    scene.render.use_crop_to_border = False

    nums = [int(m.group(1)) for f in os.listdir(OUT) for m in [re.match(r"(\d\d)-", f)] if m]
    next_n = (max(nums) + 1) if nums else 1
    safe_lbl = re.sub(r"[^a-z0-9-]+", "-", LABEL.lower()).strip("-") or "corner"
    snap_path = os.path.join(OUT, f"{next_n:02d}-{safe_lbl}.png")
    shutil.copyfile(corner_path, snap_path)
    print(f"CORNER_SNAPSHOT_SAVED {snap_path}")
    sys.exit(0)


# ---------------------------------------------------------------------------
# MODE 1: Phase A Quick Preview Render from Chair View
# ---------------------------------------------------------------------------
if MODE == "preview":
    pw = int(os.environ.get("PW", "1280"))
    ph = int(os.environ.get("PH", "800"))
    pspp = int(os.environ.get("SPP", "48"))
    prev_path = os.path.join(OUT, "preview.png")
    render_still(camPreview, pw, ph, pspp, prev_path)

    nums = [int(m.group(1)) for f in os.listdir(OUT) for m in [re.match(r"(\d\d)-", f)] if m]
    next_n = (max(nums) + 1) if nums else 1
    safe_lbl = re.sub(r"[^a-z0-9-]+", "-", LABEL.lower()).strip("-") or "preview"
    snap_path = os.path.join(OUT, f"{next_n:02d}-{safe_lbl}.png")
    shutil.copyfile(prev_path, snap_path)
    print(f"SNAPSHOT_SAVED {snap_path}")
    sys.exit(0)


# ---------------------------------------------------------------------------
# MODE 2: Phase B Push-In Camera Path Frames (CamA -> CamB)
# ---------------------------------------------------------------------------
def render_push_in_path():
    n_frames = int(os.environ.get("FRAMES", "48"))
    res = int(os.environ.get("PATH_RES", os.environ.get("RES", "1080")))
    pspp = int(os.environ.get("PATH_SPP", os.environ.get("SPP", "38")))
    pdir = os.path.join(OUT, "path")
    os.makedirs(pdir, exist_ok=True)
    scene.render.use_persistent_data = True

    def ease_in_out(x):
        return 4 * x * x * x if x < 0.5 else 1 - ((-2 * x + 2) ** 3) / 2

    upA = camA.matrix_world.to_3x3() @ Vector((0, 1, 0))
    fwdA = (A_TGT - A_POS).normalized()
    lookA = A_POS + fwdA * (SC - A_POS).length
    t0_tan = math.tan(math.radians(FOV_A / 2.0))
    t1_tan = math.tan(math.radians(FOV_B / 2.0))
    camPath = add_camera("CamPath", A_POS, A_TGT, FOV_A)

    for i in range(n_frames):
        fp = os.path.join(pdir, f"f{i:03d}.png")
        if os.path.exists(fp):
            continue
        e = ease_in_out(i / max(1, n_frames - 1))
        pos = A_POS.lerp(B_POS, e)
        look = lookA.lerp(SC, e)
        up = upA.lerp(Vector((0, 0, 1)), e).normalized()
        z_ax = (pos - look).normalized()
        x_ax = up.cross(z_ax).normalized()
        y_ax = z_ax.cross(x_ax)
        camPath.matrix_world = Matrix(
            (
                (x_ax.x, y_ax.x, z_ax.x, pos.x),
                (x_ax.y, y_ax.y, z_ax.y, pos.y),
                (x_ax.z, y_ax.z, z_ax.z, pos.z),
                (0.0, 0.0, 0.0, 1.0),
            )
        )
        camPath.data.lens = 18.0 / (t0_tan + (t1_tan - t0_tan) * e)
        bpy.context.view_layer.update()
        render_still(camPath, res, res, pspp, fp)

    with open(os.path.join(pdir, "path.json"), "w", encoding="utf-8") as f:
        json.dump(
            {"frames": n_frames, "fps": int(os.environ.get("FPS", "24")), "res": res, "fov0": FOV_A, "fov1": FOV_B},
            f,
            indent=2,
        )


if MODE == "path":
    render_push_in_path()
    sys.exit(0)


# ---------------------------------------------------------------------------
# MODE 3: Phase B Final Renders (projA, projB, projA_off), room.json & Draco room.glb
#         (MODE == "all" also renders the 48 push-in frames in the same persistent BVH session!)
# ---------------------------------------------------------------------------
if MODE in ("final", "all", "glb"):
    if MODE != "glb":
        res_a = int(os.environ.get("RES_A", "2200"))
        res_b = int(os.environ.get("RES_B", "1920"))
        spp = int(os.environ.get("SPP", "128"))
        scene.render.use_persistent_data = True

        render_still(camA, res_a, res_a, spp, os.path.join(OUT, "projA.png"))
        render_still(camB, res_b, res_b, spp, os.path.join(OUT, "projB.png"))

        # Lamp-off render (projA_off) — switches off all desk-lamp light components
        e_spot0, e_reach0, e_bnc0, e_hrim0 = (
            lamp_spot.data.energy,
            lamp_right_reach.data.energy,
            lamp_bounce.data.energy,
            hoodie_lamp_rim.data.energy,
        )
        lamp_spot.data.energy = 0.0
        lamp_right_reach.data.energy = 0.0
        lamp_bounce.data.energy = 0.0
        hoodie_lamp_rim.data.energy = 0.0
        bulb_bsdf = m_lamp_bulb.node_tree.nodes["Principled BSDF"]
        s_bulb0 = bulb_bsdf.inputs["Emission Strength"].default_value
        bulb_bsdf.inputs["Emission Strength"].default_value = 0.04
        for _sm in m_stickies:
            _sm.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 0.025
        render_still(camA, int(res_a * 0.75), int(res_a * 0.75), int(spp * 0.75), os.path.join(OUT, "projA_off.png"))
        for _sm in m_stickies:
            _sm.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 0.14
        lamp_spot.data.energy, lamp_right_reach.data.energy, lamp_bounce.data.energy, hoodie_lamp_rim.data.energy = (
            e_spot0,
            e_reach0,
            e_bnc0,
            e_hrim0,
        )
        bulb_bsdf.inputs["Emission Strength"].default_value = s_bulb0

    def cam_dict(c, fov):
        mw = c.matrix_world
        r3 = mw.to_3x3()
        return {
            "pos": [round(v, 5) for v in mw.translation],
            "fwd": [round(v, 5) for v in (r3 @ Vector((0, 0, -1)))],
            "up": [round(v, 5) for v in (r3 @ Vector((0, 1, 0)))],
            "fov": fov,
        }

    def bbox_for(prefixes, skip=()):
        pts = [
            o.matrix_world @ Vector(corner)
            for o in bpy.data.objects
            if o.type == "MESH"
            and any(o.name.startswith(p) for p in prefixes)
            and not any(o.name.startswith(s) for s in skip)
            for corner in o.bound_box
        ]
        if not pts:
            return None
        return [
            [round(min(p[i] for p in pts), 5) for i in range(3)],
            [round(max(p[i] for p in pts), 5) for i in range(3)],
        ]

    # Exact 4 corners of the flat Screen quad (TL, TR, BR, BL in Blender world coordinates)
    hw, hh = SW / 2.0, SH / 2.0
    screen_corners = [
        [round(SC.x - hw, 5), round(SC.y, 5), round(SC.z + hh, 5)],
        [round(SC.x + hw, 5), round(SC.y, 5), round(SC.z + hh, 5)],
        [round(SC.x + hw, 5), round(SC.y, 5), round(SC.z - hh, 5)],
        [round(SC.x - hw, 5), round(SC.y, 5), round(SC.z - hh, 5)],
    ]

    hot_defs = {
        "monitor": (["mon_", "Screen"], ()),
        "keyboard": (["kb_"], ()),
        "zimaboard": (["zima_", "net_switch_", "switch_port_", "homelab_ssd_"], ()),
        "cyberdeck": (["cyberdeck_", "pi_"], ()),
        "globe": (["globe_"], ()),
        "lamp": (["lamp_"], ()),
        "hoodie": (["hoodie_"], ()),
        "notebook": (["notebook_"], ()),
        "mug": (["mug_"], ()),
        "badge": (["badge_"], ()),
        "certificate": (["shelf_cert_"], ()),
        "poster_1700": (["poster_1700_"], ()),
        "poster_worldmap": (["poster_worldmap_"], ()),
        "poster_botanical": (["poster_botanical_"], ()),
        "poster_music": (["poster_music_"], ()),
        "bull": (["bull_"], ()),
        "headphones": (["hp_"], ()),
        "controller": (["ctrl_"], ()),
        "watch": (["watch_"], ()),
        "race_bib": (["race_bib_"], ()),
        "medal": (["race_medal_", "shelf_trophy_"], ()),
        "sketch_server": (["sketch_server_rack"], ()),
        "sketch_palm": (["sketch_palm_runner"], ()),
        "ringlight": (["ringlight_"], ()),
        "dumbbells": (["dumbbell_"], ()),
        "shoes": (["runner_"], ()),
    }

    notes_meta = []
    for n_obj, n_txt in NOTE_OBJS:
        vs = [n_obj.matrix_world @ v.co for v in n_obj.data.vertices]
        corners = [
            [round(v, 5) for v in max(vs, key=fn)]
            for fn in (
                lambda p: p.z - p.x,
                lambda p: p.z + p.x,
                lambda p: p.x - p.z,
                lambda p: -p.x - p.z,
            )
        ]
        notes_meta.append({"text": n_txt, "corners": corners})

    meta = {
        "camA": cam_dict(camA, FOV_A),
        "camB": cam_dict(camB, FOV_B),
        "screen": {
            "center": [round(v, 5) for v in SC],
            "w": SW,
            "h": SH,
            "corners": screen_corners,
        },
        "window": {"x0": WX0, "x1": WX1, "z0": WZ0, "z1": WZ1, "y": Y1},
        "duskDir": [round(v, 5) for v in DUSK_DIR],
        "lampBulb": [round(v, 5) for v in BULB_POS],
        "mugSteamOrigin": [MGX, MGY, round(DZ + 0.104, 5)],
        "zimaLed": [
            round(z_front_x - 0.068 * math.cos(Z_YAW), 5),
            round(z_front_y - 0.068 * math.sin(Z_YAW) - 0.004, 5),
            round(DZ + 0.018, 5),
        ],
        "bulbs": [[round(c, 5) for c in b] for b in BULB_POSITIONS],
        "hot": {k: b for k, b in ((k, bbox_for(*v)) for k, v in hot_defs.items()) if b},
        "notes": notes_meta,
    }
    with open(os.path.join(OUT, "room.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2)
    print("WROTE room.json")
    sys.stdout.flush()

    if MODE == "all":
        render_push_in_path()

    # Export Draco-compressed depth-only room.glb (skip sub-4mm wire/bead/button detail & auto-decimate to ~320 KB so Desktop Lighthouse >= 80!)
    SKIP_GLB_PREFIXES = (
        "travel_string_",
        "kb_cable_coil",
        "fairy_cap_",
        "lamp_chain_bead_",
        "shelf_book_band_",
        "runner_lace_",
        "luggage_tag_cord_",
        "notebook_ring_",
        "ctrl_btn_",
        "ctrl_dpad_",
        "ctrl_menu_",
        "watch_btn_",
        "race_bib_pin_",
    )
    meshes_to_join = [
        o
        for o in STATIC_MESHES
        if o.name in bpy.data.objects
        and o.type == "MESH"
        and not any(o.name.startswith(sp) for sp in SKIP_GLB_PREFIXES)
    ]
    for o in meshes_to_join:
        for md in list(o.modifiers):
            o.modifiers.remove(md)
    bpy.ops.object.select_all(action="DESELECT")
    for o in meshes_to_join:
        o.select_set(True)
    bpy.context.view_layer.objects.active = meshes_to_join[0]
    bpy.ops.object.join()
    room_joined = bpy.context.active_object
    room_joined.name = "Room"
    room_joined.data.materials.clear()

    def export_draco_glb(path_out):
        bpy.ops.object.select_all(action="DESELECT")
        room_joined.select_set(True)
        scr.select_set(True)
        bpy.ops.export_scene.gltf(
            filepath=path_out,
            use_selection=True,
            export_format="GLB",
            export_texcoords=True,
            export_normals=False,
            export_materials="NONE",
            export_cameras=False,
            export_apply=True,
            export_draco_mesh_compression_enable=True,
            export_draco_mesh_compression_level=6,
        )
        return os.path.getsize(path_out)

    glb_path = os.path.join(OUT, "room.glb")
    glb_sz = export_draco_glb(glb_path)
    dec_pass = 0
    while glb_sz > 350 * 1024 and dec_pass < 4:
        dec_pass += 1
        ratio = max(0.42, min(0.76, ((305.0 * 1024.0) / glb_sz) ** 1.35))
        print(f"room.glb pass {dec_pass}: {glb_sz / 1024:.1f} KB > 350 KB; applying DECIMATE ratio={ratio:.3f}...")
        sys.stdout.flush()
        bpy.ops.object.select_all(action="DESELECT")
        bpy.context.view_layer.objects.active = room_joined
        room_joined.select_set(True)
        dec_mod = room_joined.modifiers.new(f"dec_glb_{dec_pass}", "DECIMATE")
        dec_mod.ratio = ratio
        bpy.ops.object.modifier_apply(modifier=dec_mod.name)
        glb_sz = export_draco_glb(glb_path)
    print(f"EXPORTED {glb_path} ({glb_sz / 1024:.1f} KB)")
    sys.stdout.flush()
