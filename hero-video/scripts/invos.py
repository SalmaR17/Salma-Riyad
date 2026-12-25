"""InvOS loops in the same laptop, cursor and easing as Atlas (animate.py).
python invos.py configurator|store mp4 | poster | frames OUT_DIR t1 t2 ..."""
import sys, os, numpy as np, cv2
import animate as an
from animate import ease, path, press, mix, snap, DW, DH, ROOT
name, cmd = sys.argv[1:3]
def load(k): return cv2.imread(f'{ROOT}/ui/{name}/{k}.png')[:, :, :3]
def page(img, s=0.0):
    """1440x900 viewport at 2x, the whole page scrolls."""
    v = img[int(s*2):int(s*2)+DH]
    # Configurator screens are 16:9: the white at the bottom of the page continues down to the 16:10 display
    return v if len(v) == DH else np.vstack([v, np.repeat(v[-1:], DH-len(v), 0)])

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
if cmd == 'frames':
    R = an.Renderer(1920)
    for t in sys.argv[4:]: cv2.imwrite(f'{sys.argv[3]}/{name[0]}{t}.png', R(float(t)))
