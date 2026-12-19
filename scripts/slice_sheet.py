"""Recorta una lámina de ChatGPT con N personajes en sprites PNG con fondo transparente.

Uso: python scripts/slice_sheet.py lamina.png 1 2 3     (semanas, de izquierda a derecha)
Escribe www/img/avatar/wNN.png. El fondo (verde menta) se elimina con un relleno desde los bordes,
así que lo que queda dentro del contorno del personaje (camisetas verdes, etc.) no se toca.
"""
import sys, os, colorsys
from collections import deque
import numpy as np
from PIL import Image

OUT = os.path.join(os.path.dirname(__file__), '..', 'www', 'img', 'avatar')
HEIGHT = 320  # alto final del sprite


def mint_mask(a):
    r, g, b = [a[..., i].astype(float) / 255 for i in range(3)]
    mx, mn = np.maximum(np.maximum(r, g), b), np.minimum(np.minimum(r, g), b)
    v, s = mx, np.where(mx == 0, 0, (mx - mn) / np.maximum(mx, 1e-6))
    # menta: g >= b > r, saturación media-baja, luminosidad alta
    return (g >= b - 0.02) & (b > r + 0.05) & (g > r + 0.12) & (v > 0.55) & (s < 0.6)


def background(a):
    m = mint_mask(a)
    h, w = m.shape
    seen = np.zeros_like(m, bool)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if m[y, x] and not seen[y, x]: seen[y, x] = True; q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if m[y, x] and not seen[y, x]: seen[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and m[ny, nx] and not seen[ny, nx]:
                seen[ny, nx] = True; q.append((ny, nx))
    return seen


def groups(fg, n):
    cols = fg.any(axis=0)
    runs, start = [], None
    for x, c in enumerate(cols):
        if c and start is None: start = x
        if not c and start is not None: runs.append([start, x]); start = None
    if start is not None: runs.append([start, len(cols)])
    while len(runs) > n:  # unir los huecos más pequeños
        gaps = [runs[i + 1][0] - runs[i][1] for i in range(len(runs) - 1)]
        i = gaps.index(min(gaps)); runs[i] = [runs[i][0], runs[i + 1][1]]; del runs[i + 1]
    while len(runs) < n:  # personajes que se tocan: dividir el tramo más ancho por su punto más estrecho
        i = max(range(len(runs)), key=lambda k: runs[k][1] - runs[k][0])
        x0, x1 = runs[i]; w = x1 - x0
        lo, hi = x0 + int(w * 0.3), x0 + int(w * 0.7)
        cut = lo + int(np.argmin(fg[:, lo:hi].sum(axis=0)))
        runs[i:i + 1] = [[x0, cut], [cut, x1]]
    return runs


def main():
    src, weeks = sys.argv[1], [int(w) if w.isdigit() else w for w in sys.argv[2:]]
    im = Image.open(src).convert('RGB')
    a = np.array(im)
    bg = background(a)
    # huecos de fondo encerrados por el personaje (dentro de un reloj de arena, entre brazo y manillar...):
    # color de fondo por fila (el degradado cambia) y se quita cualquier píxel casi idéntico
    h = a.shape[0]
    rows = np.full((h, 3), np.nan)
    for y in range(h):
        px = a[y][bg[y]]
        if len(px) > 20: rows[y] = np.median(px, axis=0)
    ok = ~np.isnan(rows[:, 0])
    for c in range(3): rows[:, c] = np.interp(np.arange(h), np.where(ok)[0], rows[ok, c])
    dist = np.sqrt(((a.astype(float) - rows[:, None, :]) ** 2).sum(axis=2))
    bg |= dist < 34
    fg = ~bg
    # quita ruido pequeño (botones de la interfaz, etc.) conservando lo grande
    runs = groups(fg, len(weeks))
    crops = []
    for x0, x1 in runs:
        sub = fg[:, x0:x1]
        ys = np.where(sub.any(axis=1))[0]
        crops.append((x0, x1, ys.min(), ys.max() + 1))
    # sombra del suelo y huecos entre las piernas: tonos menta pálidos en el 22 % inferior de cada personaje
    r, g, b = [a[..., i].astype(float) / 255 for i in range(3)]
    mx, mn = np.maximum(np.maximum(r, g), b), np.minimum(np.minimum(r, g), b)
    sat = np.where(mx == 0, 0, (mx - mn) / np.maximum(mx, 1e-6))
    loose = (g > r + 0.08) & (b > r + 0.02) & (g >= b - 0.06) & (mx > 0.5) & (sat < 0.58)
    teal = (g > r + 0.18) & (b > 0.55 * g) & (b <= g + 0.05) & (mx > 0.55)  # sombra verde-azulada del suelo
    for x0, x1, y0, y1 in crops:
        yy = int(y1 - 0.34 * (y1 - y0))
        fg[yy:y1, x0:x1] &= ~(loose | teal)[yy:y1, x0:x1]
    # halo de menta en el borde del contorno (2 pasadas de 1 px)
    for _ in range(2):
        p = np.pad(fg, 1, constant_values=False)
        inner = p[1:-1, 1:-1] & p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]
        fg &= ~(fg & ~inner & loose)
    crops2 = []
    for x0, x1, y0, y1 in crops:
        ys = np.where(fg[:, x0:x1].any(axis=1))[0]
        crops2.append((x0, x1, ys.min(), ys.max() + 1))
    crops = crops2
    H = max(c[3] - c[2] for c in crops); W = max(c[1] - c[0] for c in crops)
    os.makedirs(OUT, exist_ok=True)
    for (x0, x1, y0, y1), wk in zip(crops, weeks):
        rgba = np.dstack([a, (fg * 255).astype(np.uint8)])[y0:y1, x0:x1]
        tile = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        tile.paste(Image.fromarray(rgba), ((W - (x1 - x0)) // 2, H - (y1 - y0)))
        k = HEIGHT / H
        tile = tile.resize((max(1, round(W * k)), HEIGHT), Image.NEAREST)
        path = os.path.join(OUT, f'w{wk:02d}.png' if isinstance(wk, int) else f'{wk}.png')
        tile.save(path, optimize=True)
        print(path, tile.size)


def write_index():
    ws = sorted(int(f[1:3]) for f in os.listdir(OUT) if f.startswith('w') and f.endswith('.png'))
    idx = os.path.join(os.path.dirname(__file__), '..', 'www', 'js', 'avatar-index.js')
    with open(idx, 'w', encoding='utf-8', newline='\r\n') as f:
        f.write('// Generado por scripts/slice_sheet.py: semanas con sprite disponible.\n')
        f.write('export const AVAILABLE = ' + str(ws) + ';\n')
    print('index:', ws)


main()
write_index()
