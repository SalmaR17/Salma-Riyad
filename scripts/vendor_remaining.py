#!/usr/bin/env python3
"""Archive original Framer media embedded in Astro source. Keep remote URLs on failures."""
from pathlib import Path
import re, urllib.request, tempfile, warnings
from PIL import Image, ImageOps

ROOT=Path(__file__).resolve().parents[1]
MEDIA=ROOT/"public/media";MEDIA.mkdir(parents=True,exist_ok=True)
paths=list((ROOT/"src").rglob("*.astro"))+list((ROOT/"src/data").glob("*.ts"))
pattern=re.compile(r"https://framerusercontent\.com/(images|assets)/([A-Za-z0-9]+)\.(webp|png|jpg|jpeg|gif|mp4|webm)")
seen={};ok=set();fail=set()
req_headers={"User-Agent":"Mozilla/5.0 (compatible; portfolio-migration/2.0)"}
def fetch(url):
    req=urllib.request.Request(url,headers=req_headers)
    with urllib.request.urlopen(req,timeout=80) as f:
        data=bytearray()
        while True:
            buf=f.read(1024*1024)
            if not buf:break
            data.extend(buf)
            if len(data)>100*1024*1024:raise ValueError("File exceeds 100MB cap")
    return bytes(data)
def save(url,category,stem,ext):
    if url in seen:return seen[url]
    target=MEDIA/(stem+(".webp" if ext in ("png","jpg","jpeg","webp") else "."+ext))
    if target.exists() and target.stat().st_size>100:
        seen[url]=target;return target
    try:
        raw=fetch(url)
        if ext in ("png","jpg","jpeg","webp"):
            with tempfile.NamedTemporaryFile(suffix="."+ext) as tmp:
                tmp.write(raw);tmp.flush()
                with Image.open(tmp.name) as im:
                    im.seek(0)
                    if im.width*im.height>150_000_000:raise ValueError("Oversized source; retaining external fallback")
                    im=ImageOps.exif_transpose(im)
                    im.thumbnail((2600,2600),Image.Resampling.LANCZOS)
                    if im.mode not in ("RGB","RGBA"):im=im.convert("RGB")
                    im.save(target,"WEBP",quality=86,method=5)
        else:target.write_bytes(raw)
        print("OK",target.name,len(raw),flush=True);ok.add(target.name);seen[url]=target;return target
    except Exception as e:
        print("FAILED",url,str(e),flush=True);fail.add(url);seen[url]=None;return None
for p in paths:
    content=p.read_text()
    def replace(m):
        url,cat,stem,ext=m.group(0),*m.groups()
        target=save(url,cat,stem,ext)
        return "/Salma-Riyad/media/"+target.name if target else url
    changed=pattern.sub(replace,content)
    if changed!=content:p.write_text(changed);print("Updated",str(p.relative_to(ROOT)),flush=True)
print("SUMMARY",len(ok),"copied",len(fail),"remote fallback files",flush=True)
