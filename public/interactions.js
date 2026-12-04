(()=>{const word=document.querySelector('[data-rotate]');if(!word||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const words=['digital products','design systems','user journeys','dashboards','enterprise tools','AI experiences','mobile apps','onboarding flows','data visualisations','accessible interfaces','service experiences','marketplaces','interactive prototypes','sustainable products'];let i=0,busy=false;
setInterval(()=>{if(busy)return;busy=true;const out=word.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-9px)'}],{duration:220,fill:'forwards'});out.finished.then(()=>{i=(i+1)%words.length;word.textContent=words[i];const enter=word.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],{duration:240,fill:'forwards'});enter.finished.then(()=>{busy=false}).catch(()=>busy=false)}).catch(()=>busy=false)},1900);
})();
(()=>{const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(x=>(x+.5)/16);
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const hash=(x,y)=>{let z=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263))|0;z=Math.imul(z^(z>>>13),1274126177);z^=z>>>16;return(z>>>0)/4294967295};
const noise=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u=smooth(x-a),v=smooth(y-b);const q=hash(a,b),r=hash(a+1,b),s=hash(a,b+1),t=hash(a+1,b+1);return q+(r-q)*u+(s-q)*v+(q-r-s+t)*u*v};
const fbm=(x,y)=>noise(x,y)*.6+noise(x*2.03+17.1,y*2.03-9.4)*.3+noise(x*4.1-3.3,y*4.1+5.7)*.1;
document.querySelectorAll('[data-dither]').forEach((canvas,index)=>{const parent=canvas.parentElement,ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return;
let w=0,h=0,grid=[],gw=0,gh=0,raf=0,last=0,isVisible=true;
let ptr={x:-9999,y:-9999},smoothPtr={x:-9999,y:-9999},isHover=false;
const cell=5,dot=2.8,step=cell*2,startX=index===0?.75:.65,startY=index===0?.48:.50;
const resize=()=>{w=parent.clientWidth;h=parent.clientHeight;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.setTransform(dpr,0,0,dpr,0,0);gw=Math.ceil(w/step)+3;gh=Math.ceil(h/step)+3;grid=new Float32Array(gw*gh)};
const draw=(time)=>{ctx.clearRect(0,0,w,h);if(!w||!h)return;
const p=time/80000,th=p*Math.PI*2,cx=w*startX+Math.cos(th)*w*.05,cy=h*startY+Math.sin(th*1.7)*h*.035,rad=Math.max(40,w*.61),ns=.0043;
for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const px=i*step,py=j*step,lx=(px-cx)/(rad*1.25),ly=(py-cy)/rad,d=Math.hypot(lx,ly);
let env=0;if(d<1.6){const rag=fbm(lx*1.3+40,ly*1.3-20)-.5;env=smooth((1-d)/.45+rag*2.4)}if(env<.001){grid[j*gw+i]=-1;continue}
const nx=(px-cx)*ns+11.3,ny=(py-cy)*ns-7.7,wx=fbm(nx*.5+Math.cos(th)*.12,ny*.5+Math.sin(th)*.12),wy=fbm(nx*.5-4.2,ny*.5+3.1),n=fbm(nx+wx*1.4,ny+wy*1.4);grid[j*gw+i]=((n-.5)*3.8+.96)*env;}
const cols=Math.ceil(w/cell),rows=Math.ceil(h/cell);let normal=[],bright=[],green=[];
for(let j=0;j<rows;j++){const py=j*cell+cell/2;const gy=py/step,j0=Math.floor(gy),fy=gy-j0;for(let i=0;i<cols;i++){const px=i*cell+cell/2,gx=px/step,i0=Math.floor(gx),fx=gx-i0,k=j0*gw+i0,A=grid[k],B=grid[k+1],C=grid[k+gw],D=grid[k+gw+1];if(A<0&&B<0&&C<0&&D<0)continue;let v=((Math.max(0,A)*(1-fx)+Math.max(0,B)*fx)*(1-fy)+(Math.max(0,C)*(1-fx)+Math.max(0,D)*fx)*fy)*smooth(py/(h*.20));
if(v<=BAYER[(j&3)*4+(i&3)])continue;
let x=px,y=py,glow=0;if(isHover){const dx=x-smoothPtr.x,dy=y-smoothPtr.y,dist=Math.hypot(dx,dy);if(dist<120&&dist>0){const push=smooth(1-dist/120)*24;x+=dx/dist*push;y+=dy/dist*push}glow=Math.max(0,1-Math.hypot(x-smoothPtr.x,y-smoothPtr.y)/140)}
const size=dot*(1+glow*.5),q=[x-size/2,y-size/2,size,size];if(glow>.24)green.push(q);else if(v>.72)bright.push(q);else normal.push(q);}}
for(const [list,color] of [[normal,'#686868'],[bright,'#909090'],[green,'#ceff30']]){ctx.fillStyle=color;for(const q of list)ctx.fillRect(...q)}
if(isHover){const g=ctx.createRadialGradient(smoothPtr.x,smoothPtr.y,0,smoothPtr.x,smoothPtr.y,180);g.addColorStop(0,'rgba(203,255,48,.09)');g.addColorStop(1,'rgba(203,255,48,0)');ctx.fillStyle=g;ctx.fillRect(smoothPtr.x-180,smoothPtr.y-180,360,360)}
};
const tick=t=>{raf=requestAnimationFrame(tick);if(!isVisible||t-last<(isHover?70:115))return;last=t;if(isHover){smoothPtr.x+=(ptr.x-smoothPtr.x)*.22;smoothPtr.y+=(ptr.y-smoothPtr.y)*.22}draw(t)};
parent.addEventListener('pointermove',e=>{const r=parent.getBoundingClientRect();ptr.x=e.clientX-r.left;ptr.y=e.clientY-r.top;if(!isHover){smoothPtr={...ptr}}isHover=true});
parent.addEventListener('pointerleave',()=>{isHover=false});
const ro=new ResizeObserver(resize);ro.observe(parent);const io=new IntersectionObserver(x=>isVisible=x[0]?.isIntersecting??true);io.observe(parent);resize();draw(0);if(!reduced)raf=requestAnimationFrame(tick);
});})();
(()=>{const items=document.querySelectorAll('[data-gallery-image]');if(!items.length)return;const modal=document.createElement('dialog');modal.className='gallery-modal';modal.innerHTML='<button class="gallery-modal-close" aria-label="Close image viewer">Close ×</button><img alt=""><p></p>';document.body.appendChild(modal);const img=modal.querySelector('img');const caption=modal.querySelector('p');items.forEach(item=>item.addEventListener('click',()=>{img.src=item.dataset.galleryImage;img.alt=item.dataset.galleryCaption||'Portfolio project image';caption.textContent=item.dataset.galleryCaption||'';modal.showModal()}));modal.querySelector('button').addEventListener('click',()=>modal.close());modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});modal.addEventListener('close',()=>img.removeAttribute('src'));})();
(()=>{document.querySelectorAll('video[data-start]').forEach(video=>{const target=Number(video.dataset.start||0);const seek=()=>{try{video.currentTime=target;video.pause();}catch(e){}};if(video.readyState>=1)seek();else video.addEventListener('loadedmetadata',seek,{once:true});});})();
