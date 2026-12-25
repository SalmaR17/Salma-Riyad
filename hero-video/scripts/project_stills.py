"""Still laptop images for InvOS projects, from the original screens in public/framer-original."""
from compose import *
SRC = f'{ROOT}/../public/framer-original'; OUT = f'{ROOT}/../public/media/projects'
def fit(name):
    m = cv2.imread(f'{SRC}/{name}'); h, w = m.shape[:2]; need = round(w/1.6)
    # 16:9 screens are shorter than the display: the page background simply continues below them
    m = m[:need] if h >= need else np.vstack([m, np.repeat(m[-1:], need-h, 0)])
    return cv2.resize(m, (DW, DH), interpolation=cv2.INTER_CUBIC)
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); pl, mask = plate()
    for out, src in (('configurator', 'pMpI4p71vTinfxBZiPQHNE5WLc.png'), ('store', 'OQZ9ECBu4JeJcoOfzCKQ9O82co.webp')):
        im = cv2.resize(put(pl, mask, fit(src)), (1920, 1200), interpolation=cv2.INTER_AREA)
        cv2.imwrite(f'{OUT}/{out}.webp', np.clip(im+.5, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
