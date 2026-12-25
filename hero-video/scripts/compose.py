"""2D compositing: puts the untouched Figma pixels into the rendered laptop. No tone mapping on the UI.
python compose.py stills   -> stills/pricing-light.png, stills/pricing-dark.png"""
import sys, os, numpy as np, cv2
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BG = (0xEC, 0xEC, 0xEA)                 # same grey as the project box on the site
W, H = 4000, 2500                       # master frame
DX, DY, DW, DH = 560, 209, 2880, 1800   # display inside the master (1440x900 at 2x)
BAR, SIDE = 48, 232                     # fixed top bar and side menu, in 1440 px space

def ui(k): return cv2.imread(f'{ROOT}/ui/{k}.png')[:, :, :3]
def view(img, scroll=0.0):
    """1440x900 viewport at 2x. Only the content right of the menu and below the bar scrolls."""
    v = img[:DH].copy(); s = scroll*2; i = int(np.floor(s)); f = s-i
    top, x = BAR*2, SIDE*2; h = DH-top
    a = img[top+i:top+i+h, x:]
    if f > 1e-3: a = cv2.addWeighted(a, 1-f, img[top+i+1:top+i+1+h, x:], f, 0) if top+i+1+h <= img.shape[0] else a
    v[top:, x:] = a; return v
def plate():
    """Laptop on the flat background. Returns float BGR plate and the display mask."""
    im = cv2.imread(f'{ROOT}/render/laptop.png', -1).astype(np.float32)/65535
    m = cv2.imread(f'{ROOT}/render/mask.png', -1).astype(np.float32)/65535
    mask = m[..., 3] if m.ndim == 3 else m
    al = im[..., 3].copy()
    # fade the faint shadow residue to nothing before the borders, so the edge is exactly the hex colour
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    edge = np.minimum(np.minimum(xx, W-1-xx)/250, np.minimum(yy, H-1-yy)/110)
    e = np.clip(edge, 0, 1); al *= e*e*(3-2*e); al = np.clip(al-.012, 0, 1)/.988
    bg = np.array(BG[::-1], np.float32)
    # the render is straight alpha (PNG)
    return im[..., :3]*255*al[..., None] + bg*(1-al[..., None]), mask[..., None]
def put(pl, mask, screen):
    out = pl.copy(); r = np.s_[DY:DY+DH, DX:DX+DW]; m = mask[r]
    out[r] = pl[r]*(1-m) + screen.astype(np.float32)*m; return out
def save(path, img, size):
    s = cv2.resize(img, size, interpolation=cv2.INTER_AREA) if size[0] != W else img
    cv2.imwrite(path, np.clip(s+.5, 0, 255).astype(np.uint8))
if __name__ == '__main__' and sys.argv[1:] == ['stills']:
    pl, mask = plate(); os.makedirs(f'{ROOT}/stills', exist_ok=True)
    for n, k in (('light', 'B'), ('dark', 'C')):
        save(f'{ROOT}/stills/pricing-{n}.png', put(pl, mask, view(ui(k), 300)), (3200, 2000))
