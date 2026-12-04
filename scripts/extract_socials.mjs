import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const page=await browser.newPage({viewport:{width:1440,height:900}});
await page.goto('https://salmariyad.framer.ai/about',{waitUntil:'domcontentloaded',timeout:45000});
await page.waitForTimeout(1400);
const names={linkedin:'linkedin.com',instagram:'instagram.com',github:'github.com'};
const found=await page.evaluate(keys=>{
 const links=[...document.querySelectorAll('a[href]')];
 return Object.fromEntries(Object.entries(keys).map(([name,term])=>{
  const anchor=links.find(a=>a.href.toLowerCase().includes(term)&&a.querySelector('svg'));
  if(!anchor)return[name,null];
  const svg=anchor.querySelector('svg'),s=getComputedStyle(svg);const use=svg.querySelector('use');const ref=(use?.getAttribute('href')||use?.getAttribute('xlink:href')||'').replace(/^#/,'');const root=svg.getRootNode();const symbol=(ref&&document.getElementById(ref))||(ref&&root.querySelector?.('[id="'+ref+'"]'))||null;
  return [name,{svg:svg.outerHTML,symbol:symbol?.outerHTML||'',symbolCount:document.querySelectorAll('symbol').length,rootName:root?.constructor?.name||'',ref,href:anchor.href,css:{width:s.width,height:s.height,color:s.color,stroke:s.stroke,strokeWidth:s.strokeWidth},viewBox:svg.getAttribute('viewBox')}];
 }));
},names);
await browser.close();
const diagnostics={icons:found};
await fs.writeFile('audit/svg-source-diagnostics.json',JSON.stringify(diagnostics,null,2));console.log('SVG_DIAGNOSTICS',JSON.stringify(Object.fromEntries(Object.entries(found).map(([k,v])=>[k,{ref:v?.ref,symbolCount:v?.symbolCount,rootName:v?.rootName,symbolBytes:v?.symbol?.length}]))));
for(const [name,v] of Object.entries(found))if(!v||!v.svg||!v.svg.includes('<svg')||!v.symbol||!v.symbol.includes('id="'+v.ref+'"'))throw new Error('Original Framer '+name+' SVG symbol unavailable; logged diagnostics, refusing substitutes.');
const output={original:'https://salmariyad.framer.ai/about',icons:Object.fromEntries(Object.entries(found).map(([k,v])=>[k,{...v,sha256:createHash('sha256').update(v.svg).digest('hex')}]))};
await fs.writeFile('src/data/framerSocials.json',JSON.stringify(output,null,2));
console.log(JSON.stringify(Object.fromEntries(Object.entries(output.icons).map(([k,v])=>[k,{bytes:v.svg.length,sha:v.sha256,css:v.css}]))));
