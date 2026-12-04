from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
src=Path('audit/screenshots');out=Path('audit/comparisons');out.mkdir(parents=True,exist_ok=True)
for original in sorted(src.glob('*-framer.png')):
    other=src/(original.stem[:-7]+'-astro.png')
    if not other.exists():continue
    a=Image.open(original).convert('RGB');b=Image.open(other).convert('RGB')
    w=min(800,a.width,b.width)
    def fit(img):return img.resize((w,round(img.height*w/img.width)))
    a=fit(a);b=fit(b);canvas=Image.new('RGB',(w*2,max(a.height,b.height)+42),'#161616')
    canvas.paste(a,(0,42));canvas.paste(b,(w,42))
    d=ImageDraw.Draw(canvas);d.text((16,12),'FRAMER ORIGINAL',fill='#CEFF48');d.text((w+16,12),'ASTRO PORT',fill='#CEFF48')
    dest=out/(original.stem[:-7]+'.png');canvas.save(dest,optimize=True)
    print('COMPARE',dest,canvas.size)
