"""Atlas hero: 7 second loop. Change timing in state(), colours in compose.py (BG).
python animate.py mp4 | gif | poster | screen | frames OUT_DIR t1 t2 ..."""
import sys, os, subprocess, numpy as np, cv2
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
from compose import *
OUT = f'{ROOT}/out'; DUR = 7.0
A, B, C, D = (ui(k) for k in 'ABCD')
START, CREATE, REST, CONT = (1050, 610), (1301, 408), (1170, 640), (1263, 742)   # cursor stops, 1440x900 space

def ease(t, a, b):
    x = min(max((t-a)/(b-a), 0), 1); return x*x*x*(x*(6*x-15)+10)
def path(p, q, e, bend):
    """Slightly curved move from p to q."""
    dx, dy = q[0]-p[0], q[1]-p[1]; k = bend*4*e*(1-e)
    return p[0]+dx*e-dy*k, p[1]+dy*e+dx*k
def press(t, t0, d=.15): return 1-.08*np.sin(np.pi*min(max((t-t0)/d, 0), 1))
def mix(a, b, e): return a if e <= 0 else b if e >= 1 else cv2.addWeighted(a, 1-e, b, e, 0)
def wipe(a, b, e, soft=170*2):
    if e <= 0: return a
    if e >= 1: return b
    x = np.arange(DW, dtype=np.float32); m = np.clip((e*(DW+soft)-x)/soft, 0, 1); m = (m*m*(3-2*m))[None, :, None]
    return (a*(1-m)+b*m+.5).astype(np.uint8)
def snap(s): return round(s*2)/2          # whole Figma pixels, so text stays sharp while scrolling

def state(t):
    """Screen image and cursor (x, y, scale) at time t."""
    t %= DUR
    if t < 1.2: scr = view(A)
    elif t < 1.5: scr = mix(view(A), view(B), ease(t, 1.2, 1.5))
    elif t < 3.2: scr = view(B, snap(300*ease(t, 1.5, 2.4)))
    elif t < 4.0: scr = wipe(view(B, 300), view(C, 300), ease(t, 3.2, 4.0))
    elif t < 5.0: scr = view(C, snap(300+376*ease(t, 4.0, 4.6)))
    elif t < 5.3: scr = mix(view(C, 676), view(D), ease(t, 5.0, 5.3))
    elif t < 6.5: scr = view(D)
    else: scr = mix(view(D), view(A), ease(t, 6.5, 7.0))
    if t < 1.5: xy = path(START, CREATE, ease(t, .1, .95), .10)
    elif t < 4.0: xy = path(CREATE, REST, ease(t, 1.5, 2.4), .10)
    elif t < 6.5: xy = path(REST, CONT, ease(t, 4.0, 4.6), -.12)
    else: xy = path(CONT, START, ease(t, 6.5, 7.0), .08)
    return scr, (*xy, press(t, 1.0)*press(t, 4.7))

# standard arrow, black with a white outline, drawn at 16x and placed with subpixel accuracy
SS = 16; ARROW = np.array([(0, 0), (0, 17), (3.9, 13.4), (6.5, 19.3), (9.0, 18.2), (6.4, 12.5), (11.8, 12.2)], np.float32)
def _sprite(size=1.42):
    P = 4; n = int(34*SS); o = np.zeros((n, n), np.uint8); pts = np.round((ARROW*size+P)*SS).astype(np.int32)
    i = o.copy(); cv2.fillPoly(i, [pts], 255); cv2.fillPoly(o, [pts], 255); cv2.polylines(o, [pts], True, 255, int(2.1*2*SS), cv2.LINE_AA)
    return np.dstack([255-i, 255-i, 255-i, o]).astype(np.float32), P
SPR, PAD = _sprite()
def cursor(scr, x, y, s):
    n = 72; ox, oy = int(x*2)-10, int(y*2)-10; k = 2*s/SS       # sprite px -> screen px
    M = np.float32([[k, 0, x*2-ox-PAD*SS*k], [0, k, y*2-oy-PAD*SS*k]])
    big = cv2.warpAffine(cv2.GaussianBlur(SPR, (0, 0), 3), M, (n, n), flags=cv2.INTER_LINEAR, borderValue=(255, 255, 255, 0))
    y1, x1 = min(oy+n, DH), min(ox+n, DW); a = big[:y1-oy, :x1-ox, 3:]/255
    out = scr.copy(); r = np.s_[oy:y1, ox:x1]; out[r] = (scr[r]*(1-a)+big[:y1-oy, :x1-ox, :3]*a+.5).astype(np.uint8); return out

PL, MASK = plate(); PL8 = (PL+.5).astype(np.uint8)
RX, RY, RX1, RY1 = 550, 200, 3450, 2025                       # display plus some bezel; lands on whole pixels in every output size
RP, RM = PL[RY:RY1, RX:RX1], MASK[RY:RY1, RX:RX1]
SOFT = (RM > 0) & (RM < 1)
def master_region(t):
    scr, c = state(t); scr = cursor(scr, *c); out = PL8[RY:RY1, RX:RX1].copy()
    f = out.copy(); f[DY-RY:DY-RY+DH, DX-RX:DX-RX+DW] = scr
    out = np.where(RM >= 1, f, out); e = SOFT[..., 0]
    out[e] = (RP[e]*(1-RM[e])+f[e]*RM[e]+.5).astype(np.uint8); return out
def shrink(a, size): return np.asarray(Image.fromarray(a).resize(size, Image.BICUBIC))
class Renderer:
    def __init__(s, w):
        s.k = w/W; s.base = shrink(PL8, (w, round(H*s.k))); s.o = [round(v*s.k) for v in (RX, RY, RX1, RY1)]
    def __call__(s, t):
        f = s.base.copy(); x, y, x1, y1 = s.o; f[y:y1, x:x1] = shrink(master_region(t), (x1-x, y1-y)); return f
class Screen:
    """The UI only, without the laptop."""
    def __init__(s, w): s.size = (w, round(w/1.6))
    def __call__(s, t): scr, c = state(t); return shrink(cursor(scr, *c), s.size)
def frames(w, fps, kind=None):
    R = (kind or Renderer)(w); n = round(DUR*fps); cv2.setNumThreads(1)
    with ThreadPoolExecutor(os.cpu_count()) as ex:
        for i in range(0, n, 16): yield from ex.map(lambda j: R(j/fps), range(i, min(i+16, n)))

def mp4(name='hero', kind=None):
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', '1920x1200', '-r', '60', '-i', '-',
        '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int+bicubic,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-profile:v', 'high',
        '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', '-an', f'{OUT}/{name}.mp4'], stdin=subprocess.PIPE)
    for f in frames(1920, 60, kind): p.stdin.write(f.tobytes())
    p.stdin.close(); assert p.wait() == 0
def screen():
    mp4('screen', Screen); cv2.imwrite(f'{OUT}/screen-poster.png', Screen(1920)(0))
def gif(w=1600):
    fs = list(frames(w, 20)); assert len(fs) == 140
    # one palette from light, dark, wipe and crossfade frames; the exact background colour is locked in
    px = np.concatenate([fs[i][::2, ::2].reshape(-1, 3) for i in (0, 26, 48, 68, 70, 72, 74, 90, 102, 120, 134)])
    u, c = np.unique(px, axis=0, return_counts=True); keep = u[np.argsort(-c)[:48]]
    cv2.setNumThreads(4); cv2.setRNGSeed(1); sel = np.argsort(-c)[:60000]
    pts = np.repeat(u[sel], np.clip(np.sqrt(c[sel]/8).astype(int), 1, 60), axis=0).astype(np.float32)
    _, _, cen = cv2.kmeans(pts, 207, None, (3, 25, .5), 1, cv2.KMEANS_PP_CENTERS)
    pal = np.vstack([keep, np.clip(cen+.5, 0, 255).astype(np.uint8)])[:255]
    # nearest colour lookup, no dithering, so still areas can never flicker
    from scipy.spatial import cKDTree
    tree = cKDTree(pal.astype(float)); lut = {}
    def index(f):
        v = f.astype(np.uint32); key = v[..., 0] | v[..., 1] << 8 | v[..., 2] << 16; q, inv = np.unique(key, return_inverse=True)
        cols = np.stack([q & 255, q >> 8 & 255, q >> 16 & 255], 1); return tree.query(cols)[1].astype(np.uint8)[inv.reshape(key.shape)]
    P = pal[:, ::-1].tobytes()+b'\0\0\0'; tmp = f'{OUT}/_g'; os.makedirs(tmp, exist_ok=True)
    for i, f in enumerate(fs):
        im = Image.fromarray(index(f), 'P'); im.putpalette(P); im.save(f'{tmp}/{i:03}.gif', optimize=False)
    subprocess.check_call(['gifsicle', '--no-warnings', '-O3', '-Okeep-empty', '--no-interlace', '--loopcount=forever', '--delay=5', *[f'{tmp}/{i:03}.gif' for i in range(140)], '-o', f'{OUT}/hero.gif'])
    for i in range(140): os.remove(f'{tmp}/{i:03}.gif')
    os.rmdir(tmp); print('gif MB', os.path.getsize(f'{OUT}/hero.gif')/1e6)
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); cmd = sys.argv[1]
    if cmd == 'mp4': mp4()
    if cmd == 'screen': screen()
    if cmd == 'gif': gif(*map(int, sys.argv[2:]))
    if cmd == 'poster': cv2.imwrite(f'{OUT}/hero-poster.png', Renderer(1920)(0))
    if cmd == 'frames':
        R = Renderer(1920)
        for t in sys.argv[3:]: cv2.imwrite(f'{sys.argv[2]}/f{t}.png', R(float(t)))
