#!/usr/bin/env python3
"""One-time, idempotent migration of Framer-owned portfolio media into GitHub.
Rewrites references ONLY for successfully downloaded assets.
"""
import re, pathlib, os, sys, urllib.request, subprocess, tempfile, time
from PIL import Image, ImageOps

ROOT=pathlib.Path(__file__).resolve().parents[1]
MEDIA=ROOT/"public"/"media"; MEDIA.mkdir(parents=True,exist_ok=True)
DATA=ROOT/"src"/"data"/"media.ts"
STAGE=ROOT/"src"/"components"/"Stage.astro"
source=DATA.read_text()
stage=STAGE.read_text()
MAX_BYTES=85*1024*1024
headers={"User-Agent":"Mozilla/5.0 (compatible; portfolio-migration/1.0)"}
stats={"ok":[],"failed":[]}

def download(url):
    request=urllib.request.Request(url,headers=headers)
    with urllib.request.urlopen(request,timeout=60) as response:
        chunks=[]; total=0
        while True:
            chunk=response.read(1024*1024)
            if not chunk:break
            chunks.append(chunk);total+=len(chunk)
            if total>MAX_BYTES:raise ValueError("Exceeded size cap")
    return b"".join(chunks)

def image_asset(hash, ext):
    target=MEDIA/(hash+".webp")
    if target.exists() and target.stat().st_size>100:return True
    url=f"https://framerusercontent.com/images/{hash}.{ext}"
    try:
        raw=download(url)
        with tempfile.NamedTemporaryFile(suffix="."+ext) as tmp:
            tmp.write(raw);tmp.flush()
            with Image.open(tmp.name) as im:
                im.seek(0)
                im=ImageOps.exif_transpose(im)
                im.thumbnail((2600,2600),Image.Resampling.LANCZOS)
                if im.mode not in ("RGB","RGBA"):im=im.convert("RGBA" if "A" in im.getbands() else "RGB")
                im.save(target,"WEBP",quality=86,method=5)
        stats["ok"].append(str(target.relative_to(ROOT)))
        print("OK",hash,ext,len(raw),"->",target.stat().st_size,flush=True)
        return True
    except Exception as e:
        print("FAILED",url,str(e),flush=True);stats["failed"].append(url)
        return False

def media_asset(hash,ext):
    target=MEDIA/(hash+"."+ext)
    if target.exists() and target.stat().st_size>100:return True
    domain="images" if ext=="gif" else "assets"
    url=f"https://framerusercontent.com/{domain}/{hash}.{ext}"
    try:
        raw=download(url);target.write_bytes(raw)
        print("OK",hash,ext,len(raw),flush=True)
        stats["ok"].append(str(target.relative_to(ROOT)));return True
    except Exception as e:
        print("FAILED",url,str(e),flush=True);stats["failed"].append(url);return False

# Pull images referenced by the existing portfolio's case-study data.
items=re.findall(r"photo\('([A-Za-z0-9]+)'(?:,'(webp|png|jpg|jpeg)')?\)",source)
available=set()
for hash,ext in sorted(set(items)):
    if image_asset(hash,ext or "png"):available.add(hash)

# Replace the central image URL builder only where the local asset actually exists.
old="const photo=(hash:string,extension='png')=>\x60https://framerusercontent.com/images/\x24{hash}.\x24{extension}\x60;"
# Works for TypeScript source without interpolating Python variables.
if available and "const photo=" in source:
    new="const localMedia = new Set("+repr(sorted(available)).replace("'",'"')+");\n"
    new+="const photo=(hash:string,extension='png')=>localMedia.has(hash) ? \x60/Salma-Riyad/media/\x24{hash}.webp\x60 : \x60https://framerusercontent.com/images/\x24{hash}.\x24{extension}\x60;"
    source=re.sub(r"const photo=\(hash:string,extension='png'\)=>[^;]+;",lambda _:new,source,count=1)
    DATA.write_text(source)

# Home and case-study visual media. Keep remote references for files that cannot be fetched.
video_hashes=set(re.findall(r"framerusercontent.com/assets/([A-Za-z0-9]+)\.mp4",stage))
for hash in video_hashes:
    if media_asset(hash,"mp4"):
        stage=stage.replace(f"https://framerusercontent.com/assets/{hash}.mp4",f"/Salma-Riyad/media/{hash}.mp4")
image_urls=re.findall(r"https://framerusercontent.com/images/([A-Za-z0-9]+)\.(gif|png|webp)",stage)
for hash,ext in image_urls:
    if ext=="gif":
        if media_asset(hash,"gif"):
            stage=stage.replace(f"https://framerusercontent.com/images/{hash}.gif",f"/Salma-Riyad/media/{hash}.gif")
    else:
        if image_asset(hash,ext):
            stage=stage.replace(f"https://framerusercontent.com/images/{hash}.{ext}",f"/Salma-Riyad/media/{hash}.webp")
STAGE.write_text(stage)
print("SUMMARY",len(stats["ok"]),"downloaded",len(stats["failed"]),"remote fallbacks",flush=True)
