"""Side views of the suppressors on the shelf, drawn in code at 4x and reduced.
Usage: python3 scripts/build-suppressor-art.py  (needs Pillow and numpy)"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
W, H, K = 480, 96, 4
OUT = Path(__file__).resolve().parent.parent / 'public/art/depot'

def part(img, x0, x1, half, color, box=False, knurl=0, rings=(), wear=0, seed=1, drop=0):
    """One turned length: x in 0..1, half its radius in 0..1 of the height."""
    w, h = img.shape[1], img.shape[0]
    a, b, r, c = int(x0 * w), int(x1 * w), half * h / 2, h / 2 + drop * h
    y = np.arange(h)[:, None]; t = (y - c) / r; inside = np.abs(t) <= 1
    if box:
        light = np.where(t < -.82, 1.9, np.where(t < -.1, 1.12, np.where(t < .8, .8, .45)))
    else:
        light = .32 + 1.25 * np.exp(-((t + .45) / .3) ** 2) + .35 * np.exp(-((t - .72) / .2) ** 2)
    tile = np.repeat(light, b - a, 1); x = np.arange(b - a)[None]
    if knurl:
        tile = tile * (1 + .38 * (((x + y) // knurl + (x - y) // knurl) % 2 - .5))
    for ring in rings:
        at = int(ring * (b - a)); tile[:, at:at + 7] *= .35; tile[:, at + 7:at + 11] *= 1.5
    tile[:, :6] *= 1.35; tile[:, -6:] *= .5
    rng = np.random.default_rng(seed); tile = tile * (1 + rng.normal(0, .035, (h, 1)))
    rgb = tile[..., None] * np.array(color)
    if wear:
        n = Image.fromarray((rng.random((h // 5, (b - a) // 9)) * 255).astype('uint8')).resize((b - a, h), 3)
        m = np.clip((np.asarray(n) / 255. - .8) * 3, 0, 1)[..., None] * wear
        rgb = rgb * (1 - m) + np.array([112, 110, 108]) * tile[..., None] * m
    mask = np.repeat(inside, b - a, 1)
    img[:, a:b, :3] = np.where(mask[..., None], rgb, img[:, a:b, :3]); img[:, a:b, 3] = np.where(mask, 255, img[:, a:b, 3])

BLACK, GREY, SAND, BLUED = (62, 64, 67), (84, 88, 93), (112, 102, 86), (58, 62, 74)
MODELS = {
    'suppressor': [(.03, .1, .5, BLACK, dict(drop=-.1, knurl=9)), (.1, .97, .86, BLACK, dict(box=True, rings=(.06, .9)))],
    'obsidian-9': [(.04, .1, .42, GREY, {}), (.1, .6, .72, BLACK, dict(rings=(.08, .16, .24))), (.6, .68, .78, GREY, dict(knurl=10)), (.68, .96, .72, BLACK, dict(rings=(.82,)))],
    'mask-22': [(.16, .21, .3, GREY, {}), (.21, .84, .5, SAND, dict(rings=(.1, .86, .93)))],
    'skorpion-can': [(.12, .19, .38, BLUED, dict(knurl=9)), (.19, .88, .6, BLUED, dict(wear=.5, seed=5, rings=(.94,)))],
    'rotex-46': [(.05, .19, .66, BLACK, dict(knurl=11)), (.19, .95, .6, GREY, dict(rings=(.02, .95)))],
    'pbs-1': [(.02, .3, .84, BLUED, dict(wear=.7, seed=3, rings=(.9,))), (.3, .36, .9, BLUED, dict(knurl=11)), (.36, .98, .84, BLUED, dict(wear=.8, seed=9, rings=(.5, .95)))],
    'socom-556': [(.04, .16, .78, BLACK, dict(knurl=12, rings=(.8,))), (.16, .86, .7, SAND, dict(rings=(.04,), wear=.25, seed=7)), (.86, .95, .76, BLACK, dict(rings=(.3, .6)))],
}
for name, parts in MODELS.items():
    img = np.zeros((H * K, W * K, 4), float)
    for x0, x1, half, color, more in parts:
        part(img, x0, x1, half, color, **more)
    art = Image.fromarray(np.clip(img, 0, 255).astype('uint8'), 'RGBA').resize((W, H), 3).filter(ImageFilter.UnsharpMask(1, 60))
    art.save(OUT / ('suppressor.webp' if name == 'suppressor' else name + '.webp'), quality=88)
