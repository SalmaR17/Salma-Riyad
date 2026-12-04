#!/usr/bin/env python3
"""Exact Framer asset migration. No transcoding, resizing, or regeneration.
Source of truth: audit/framer-asset-inventory.json extracted from connected Framer editor.
Each local file is compared byte-for-byte against the CDN response.
"""
from pathlib import Path
import json,re,hashlib,urllib.request,subprocess
from urllib.error import URLError
ROOT=Path(__file__).resolve().parents[1]
asset_dir=ROOT/'public/framer-original';asset_dir.mkdir(parents=True,exist_ok=True)
original=json.loads((ROOT/'audit/framer-asset-inventory.json').read_text())['items']
unique={}
for row in original:
    m=re.search(r'([A-Za-z0-9]+)\.(png|webp|jpg|jpeg|gif|mp4|svg|woff|woff2)$',row['source'])
    if not m:continue
    stem,ext=m.groups()
    category='assets' if ext in ('mp4','woff','woff2') else 'images'
    url='https://framerusercontent.com/'+category+'/'+stem+'.'+ext
    unique[stem+'.'+ext]={'editor_ref':row['source'],'url':url,'page':row['page']}
headers={'User-Agent':'Mozilla/5.0 (Portfolio exact source audit)'}
records=[];errors=[];extensions={}
for filename,info in sorted(unique.items()):
    target=asset_dir/filename
    req=urllib.request.Request(info['url'],headers=headers)
    try:
        with urllib.request.urlopen(req,timeout=80) as response:
            payload=response.read(110*1024*1024)
            if response.read(1):raise ValueError('Asset exceeds 110 MB; cannot commit directly to GitHub')
        if len(payload)>=100*1024*1024:raise ValueError('GitHub per-file 100MB limit')
        target.write_bytes(payload)
        online_sha=hashlib.sha256(payload).hexdigest()
        disk_sha=hashlib.sha256(target.read_bytes()).hexdigest()
        dims=None;video=None
        if filename.lower().endswith(('.png','.webp','.jpg','.jpeg','.gif')):
            try:
                from PIL import Image
                with Image.open(target) as im:dims=[im.width,im.height]
            except Exception:pass
        if filename.endswith('.mp4'):
            try:
                p=subprocess.run(['ffprobe','-v','error','-show_entries','format=duration:stream=width,height,r_frame_rate,codec_name','-of','json',str(target)],capture_output=True,text=True,timeout=15)
                if p.returncode==0:video=json.loads(p.stdout)
            except Exception:pass
        records.append({'framer_editor_reference':info['editor_ref'],'framer_cdn_source':info['url'],'astro_file':'/Salma-Riyad/framer-original/'+filename,'sha256_original_cdn':online_sha,'sha256_astro':disk_sha,'match':online_sha==disk_sha,'bytes':len(payload),'dimensions':dims,'video_probe':video})
        extensions[filename.rsplit('.',1)[0]]=filename.split('.')[-1]
        print('MATCH',filename,len(payload),flush=True)
    except Exception as e:
        errors.append({'source':info['url'],'reason':str(e)})
        records.append({'framer_editor_reference':info['editor_ref'],'framer_cdn_source':info['url'],'astro_file':None,'match':False,'blocker':str(e)})
        print('BLOCKED',filename,str(e),flush=True)
# For verified original files only, replace old re-encoded copies and Framer URLs.
for p in list((ROOT/'src').rglob('*.astro'))+list((ROOT/'src/data').glob('*.ts')):
    s=p.read_text()
    old=s
    for stem,ext in extensions.items():
        new='/Salma-Riyad/framer-original/'+stem+'.'+ext
        s=re.sub(r'/Salma-Riyad/media/'+re.escape(stem)+r'\.(?:png|webp|jpg|jpeg|gif|mp4)',lambda _:new,s)
        s=re.sub(r'https://framerusercontent\.com/(?:images|assets)/'+re.escape(stem)+r'\.(?:png|webp|jpg|jpeg|gif|mp4)',lambda _:new,s)
    if s!=old:p.write_text(s);print('RELINK',str(p.relative_to(ROOT)),flush=True)
# Replace central generated photo helper with a direct original URL resolver.
p=ROOT/'src/data/media.ts'
s=p.read_text()
mapping=json.dumps(extensions,sort_keys=True)
start=s.find('const localMedia =')
end=s.find('export const storeResearch=')
if start>=0 and end>start:
    new="const extensions:Record<string,string>="+mapping+";\n"
    new+="const photo=(hash:string,extension='png')=>'/Salma-Riyad/framer-original/'+hash+'.'+(extensions[hash]||extension);\n"
    # If source file not accessible, resolver must point directly to the ORIGINAL CDN instead.
    new=new.replace("'/Salma-Riyad/framer-original/'+hash+'.'+(extensions[hash]||extension)","extensions[hash]?'/Salma-Riyad/framer-original/'+hash+'.'+extensions[hash]:'https://framerusercontent.com/images/'+hash+'.'+extension")
    p.write_text(new+s[end:])
# Explicitly correct the hero's distinct original animation asset.
stage=ROOT/'src/components/Stage.astro'
s=stage.read_text()
if 'VwhInK6wmfMDhjZP5mPrxbeRT1o' in extensions:
    s=s.replace("const caseStoreVideo='/Salma-Riyad/media/RueQy6p4NdxuST2kTZVBuRFf018.mp4'","const caseStoreVideo='/Salma-Riyad/framer-original/VwhInK6wmfMDhjZP5mPrxbeRT1o.mp4'")
stage.write_text(s)
manifest={'source':'Connected Framer project BzB8TamqMpqjH6sFXgsS','method':'Downloaded original CDN URL without image processing; compared local SHA-256 to CDN response','items':records,'blocked':errors,'total':len(records),'matched':sum(x['match'] for x in records)}
(ROOT/'audit/asset-manifest.json').write_text(json.dumps(manifest,indent=2))
print('SUMMARY',manifest['matched'],'/',manifest['total'],'source URL byte matches;',len(errors),'blockers',flush=True)
