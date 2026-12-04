import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium} from 'playwright';
const HOSTS={framer:'https://salmariyad.framer.ai',astro:'https://salmar17.github.io/Salma-Riyad'};
const routes=[['home','/'],['store','/work/invos-store'],['configurator','/work/invos-configurator'],['about','/about'],['contact','/contact']];
const viewports=[['desktop',1440,900],['tablet',900,1024],['mobile',390,844]];
const cssKeys=['fontFamily','fontSize','fontWeight','fontStyle','lineHeight','letterSpacing','textTransform','textAlign','fontFeatureSettings','WebkitFontSmoothing','color','backgroundColor','borderColor','textShadow','opacity','filter','backdropFilter','mixBlendMode'];
const output={reference:HOSTS.framer,comparison:HOSTS.astro,created:new Date().toISOString(),viewports,results:[],method:'Playwright Chromium getComputedStyle, network responses, rendered asset metadata, screenshots; reduced motion snapshots'};
await fs.mkdir('audit/screenshots',{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});

const gate=await browser.newPage({viewport:{width:1440,height:900}});
let published=false;
for(let attempt=0;attempt<48;attempt++){
  try {
    await gate.goto('https://salmar17.github.io/Salma-Riyad/?exactAudit='+Date.now()+'-'+attempt,{waitUntil:'domcontentloaded',timeout:25000});
    const actual=await gate.evaluate(()=>({stage:getComputedStyle(document.querySelector('#work .project>a')).height,hasPhoneDots:!!document.querySelector('.framer-dots-phone'),hasSupportingRow:!!document.querySelector('.framer-supporting-row'),svgCount:document.querySelectorAll('.home-bottom .framer-social-icon svg use').length,mono:getComputedStyle(document.querySelector('.home-contact .text-link')).fontFamily}));
    if(actual.stage==='480px'&&actual.hasPhoneDots&&actual.hasSupportingRow&&actual.svgCount===3&&actual.mono==='"Geist Mono"'){published=true;console.log('PUBLISHED CORRECTED PORT',JSON.stringify(actual),'attempt',attempt+1);break;}
    console.log('WAITING FOR CORRECTED DEPLOYMENT',JSON.stringify(actual),'attempt',attempt+1);
  } catch(e){console.log('WAITING FOR DEPLOYMENT',String(e).slice(0,200));}
  await new Promise(resolve=>setTimeout(resolve,5000));
}
await gate.close();
if(!published)throw new Error('Corrected Astro CSS not published; refusing stale comparison');

function keyText(text){return text.replace(/\s+/g,' ').trim()}
for(const [route,pathURL] of routes){
for(const [size,width,height] of viewports){
const pair={route,size,width,height,sites:{},typography:[],colors:[],blockers:[]};
for(const [site,base] of Object.entries(HOSTS)){
const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',deviceScaleFactor:1});
const page=await context.newPage();
const network=[];
page.on('response',resp=>{const url=resp.url();if(/\.(?:woff2?|mp4|webm|gif|png|jpg|webp|svg)(?:[?#]|$)/i.test(url))network.push({url,status:resp.status(),type:resp.headers()['content-type']||''})});
try{
const target=base+(site==='astro'?'/'+pathURL.replace(/^\//,''):pathURL)+(site==='astro'?'?exactAudit='+Date.now():'');
await page.goto(target,{waitUntil:'domcontentloaded',timeout:45000});
await page.waitForTimeout(1800);
await page.evaluate(async()=>{try{await Promise.race([document.fonts.ready,new Promise(resolve=>setTimeout(resolve,3000))])}catch(e){}}); 
const snapshot=await page.evaluate(keys=>{
 const texts=[];const counts={};
 const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 while(walk.nextNode()){const n=walk.currentNode,txt=n.textContent?.replace(/\s+/g,' ').trim();if(!txt||!n.parentElement||!n.parentElement.getClientRects().length)continue;const el=n.parentElement;const cs=getComputedStyle(el);const norm=txt.slice(0,240);const k=norm+'#'+(counts[norm]||0);counts[norm]=(counts[norm]||0)+1;const rec={text:norm,key:k,rect:(()=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}})()};for(const prop of keys)rec[prop]=cs[prop];texts.push(rec);}
 const media=[...document.querySelectorAll('img,video,svg')].map(el=>{const s=getComputedStyle(el);return {tag:el.tagName.toLowerCase(),src:el.currentSrc||el.src?.baseVal||el.src||'',poster:el.poster||'',width:el.naturalWidth||el.videoWidth||el.getBoundingClientRect().width,height:el.naturalHeight||el.videoHeight||el.getBoundingClientRect().height,duration:el.duration??null,muted:el.muted??null,autoplay:el.autoplay??null,loop:el.loop??null,playsInline:el.playsInline??null,playbackRate:el.playbackRate??null,objectFit:s.objectFit,objectPosition:s.objectPosition,filter:s.filter,opacity:s.opacity,maskImage:s.maskImage}});
 const colors={};for(const el of document.querySelectorAll('body *')){const cs=getComputedStyle(el);for(const field of ['color','backgroundColor','borderTopColor','borderBottomColor']){const c=cs[field];if(c&&c!=='rgba(0, 0, 0, 0)'&&c!=='transparent'){colors[c]=(colors[c]||0)+1}}}
 return {url:location.href,title:document.title,texts,media,colors,scrollHeight:document.documentElement.scrollHeight}
},cssKeys);
pair.sites[site]={...snapshot,network};
await page.screenshot({path:'audit/screenshots/'+route+'-'+size+'-'+site+'.png',fullPage:true,animations:'disabled',timeout:45000});
console.log('CAPTURE',route,size,site,'texts',snapshot.texts.length,'media',snapshot.media.length,'height',snapshot.scrollHeight);
}catch(e){pair.blockers.push(site+': '+String(e));console.log('ERROR',route,size,site,String(e))}
finally{await context.close()}
}
const a=pair.sites.framer?.texts||[],b=pair.sites.astro?.texts||[];
const map=new Map(b.map(x=>[x.key,x]));
for(const orig of a){const next=map.get(orig.key);if(!next){pair.typography.push({text:orig.text.slice(0,80),status:'not-found',framer:orig,astro:null});continue}const diff={};for(const k of cssKeys)if(orig[k]!==next[k])diff[k]={framer:orig[k],astro:next[k]};if(Object.keys(diff).length)pair.typography.push({text:orig.text.slice(0,80),status:'mismatch',differences:diff,rectFramer:orig.rect,rectAstro:next.rect});}
pair.colors=[...new Set([...Object.keys(pair.sites.framer?.colors||{}),...Object.keys(pair.sites.astro?.colors||{})])].sort().map(v=>({value:v,framer:pair.sites.framer?.colors?.[v]||0,astro:pair.sites.astro?.colors?.[v]||0,status:(pair.sites.framer?.colors?.[v]||0)===(pair.sites.astro?.colors?.[v]||0)?'same-count':'different-count'}));
output.results.push(pair);
}
}
await browser.close();
await fs.writeFile('audit/live-style-diff.json',JSON.stringify(output,null,2));
const reduced=output.results.map(x=>({route:x.route,breakpoint:x.size,mismatches:x.typography.length,colorDiff:x.colors.filter(c=>c.status!=='same-count').length,blockers:x.blockers,framerURL:x.sites.framer?.url,astroURL:x.sites.astro?.url}));
await fs.writeFile('audit/live-style-summary.json',JSON.stringify({created:output.created,reference:HOSTS.framer,results:reduced},null,2));
console.log('SUMMARY',JSON.stringify(reduced));
