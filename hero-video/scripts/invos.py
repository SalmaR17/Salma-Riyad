"""InvOS loops in the same laptop, cursor and easing as Atlas (animate.py).
python invos.py configurator|store mp4 | poster | screen | frames OUT_DIR t1 t2 ...  (screen: the UI only, no laptop)"""
import sys, os, numpy as np, cv2
import animate as an
from animate import ease, path, press, mix, snap, DW, DH, ROOT
name, cmd = sys.argv[1:3]
def load(k): return cv2.imread(f'{ROOT}/ui/{name}/{k}.png')[:, :, :3]
def tall(img, first):
    """Configurator screens are 16:9, the display is 16:10. The canvas grid repeats every 27 rows, so an empty part of it is
    repeated 8 times: the canvas gets taller and the bottom controls move down with it. Only the screen's own pixels are used."""
    def grow(x0, x1, y, p, n): c = img[:, x0:x1]; return np.vstack([c[:y], np.tile(c[y:y+p], (n, 1, 1)), c[y:1600]])[:DH]
    if first: return np.hstack([grow(0, 2500, 1392, 27, 8), grow(2500, DW, 1335, 27, 8)])     # below the popup, above the iXi button
    return np.hstack([grow(0, 2161, 1342, 27, 8), grow(2161, DW, 1342, 1, 200)])               # canvas, and the plain chat panel
def page(img, s=0.0):
    """1440x900 viewport at 2x, the whole page scrolls."""
    return img[int(s*2):int(s*2)+DH]

# clicks: (press time, x, y); after each click the next screen fades in. scrolls: screen -> (from, to, start, end)
if name == 'configurator':
    DUR, START, MOVE = 10.8, (1090, 700), .8
    CLICKS = [(1.1, 957, 634), (3.1, 1163, 413), (4.7, 1150, 278), (6.7, 1137, 343), (8.5, 1215, 429)]
    SCROLL, LAST, FADE = {}, None, .5
else:
    DUR, START, MOVE = 8.2, (760, 640), .9
    CLICKS = [(2.1, 1115, 524), (4.2, 226, 798)]
    SCROLL, LAST, FADE = {0: (0, 300, .4, 1.4), 2: (0, 250, 5.0, 6.0)}, (5.0, 6.1, 1090, 647), .6
S = [load(i+1) for i in range(len(CLICKS)+1)]
if name == 'configurator': S = [tall(m, i == 0) for i, m in enumerate(S)]
def shot(i, t):
    if i not in SCROLL: return page(S[i])
    a, b, t0, t1 = SCROLL[i]; return page(S[i], snap(a+(b-a)*ease(t, t0, t1)))
def state(t):
    t %= DUR; scr = shot(0, t); xy = START; p = 1
    for i, (tc, x, y) in enumerate(CLICKS):
        if t >= tc+.2: scr = mix(shot(i, t), shot(i+1, t), ease(t, tc+.2, tc+.5))
        if t > tc-MOVE-.15: xy = path(xy, (x, y), ease(t, tc-MOVE-.15, tc-.15), .10 if i % 2 == 0 else -.10)
        p *= press(t, tc)
    if LAST and t > LAST[0]: xy = path(xy, LAST[2:], ease(t, *LAST[:2]), .08)
    if t > DUR-FADE: e = ease(t, DUR-FADE, DUR); scr = mix(scr, shot(0, 0), e); xy = path(xy, START, e, .08)
    return scr, (*xy, p)
an.state, an.DUR, an.OUT = state, DUR, f'{ROOT}/out/{name}'
os.makedirs(an.OUT, exist_ok=True)
if cmd == 'mp4': an.mp4()
if cmd == 'poster': cv2.imwrite(f'{an.OUT}/hero-poster.png', an.Renderer(1920)(0))
if cmd == 'screen': an.screen()
if cmd == 'frames':
    R = an.Renderer(1920)
    for t in sys.argv[4:]: cv2.imwrite(f'{sys.argv[3]}/{name[0]}{t}.png', R(float(t)))
