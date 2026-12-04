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
(()=>{
const galleries=[...document.querySelectorAll('[data-gallery]')];
if(!galleries.length)return;
const dialog=document.createElement('dialog');dialog.className='gallery-modal';
dialog.innerHTML='<div class="gallery-modal-toolbar"><button type="button" class="modal-prev" aria-label="Previous visual">←</button><span class="modal-count"></span><button type="button" class="modal-next" aria-label="Next visual">→</button><button type="button" class="modal-zoom" aria-label="Toggle full size">100%</button><button type="button" class="gallery-modal-close" aria-label="Close visual">Close ×</button></div><div class="gallery-modal-scroll"><img alt=""><video controls playsinline preload="metadata"></video></div><div class="modal-description"><strong></strong><p></p></div>';
document.body.appendChild(dialog);
const image=dialog.querySelector('img'),video=dialog.querySelector('video'),label=dialog.querySelector('.modal-description strong'),caption=dialog.querySelector('.modal-description p'),count=dialog.querySelector('.modal-count'),scroll=dialog.querySelector('.gallery-modal-scroll');
let current=[],index=0,expanded=false,lastFocused=null;
function view(i){if(!current.length)return;index=(i+current.length)%current.length;const el=current[index];const src=el.dataset.galleryImage,vid=el.dataset.galleryVideo;video.pause();video.removeAttribute('src');video.style.display='none';image.style.display='none';if(vid){video.src=vid;video.style.display='block';video.load();}else{image.src=src;image.alt=el.dataset.galleryTitle||'';image.style.display='block';}label.textContent=el.dataset.galleryTitle||'';caption.textContent=el.dataset.galleryCaption||'';count.textContent=(index+1)+' / '+current.length;scroll.scrollTop=0;scroll.scrollLeft=0;image.classList.toggle('zoomed',expanded);}
function open(button){const group=button.closest('[data-gallery]');current=[...group.querySelectorAll('.gallery-tile')];lastFocused=document.activeElement;expanded=false;view(current.indexOf(button));dialog.showModal();dialog.querySelector('.gallery-modal-close').focus();}
function close(){dialog.close();lastFocused?.focus();}
galleries.forEach(gallery=>{
 const buttons=[...gallery.querySelectorAll('.gallery-tile')],track=gallery.querySelector('.gallery-track'),isViewer=gallery.dataset.gallery==='viewer';
 let selected=0;
 buttons.forEach(b=>b.addEventListener('click',()=>open(b)));
 function setSelected(i){
  if(!buttons.length)return;selected=(i+buttons.length)%buttons.length;
  buttons.forEach((b,k)=>b.classList.toggle('active',k===selected));
  gallery.querySelectorAll('.gallery-thumb').forEach((b,k)=>{b.classList.toggle('active',k===selected);if(k===selected)b.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'})});
 }
 const go=d=>{if(isViewer){setSelected(selected+d);return;}const width=buttons[0]?.getBoundingClientRect().width||0;const gap=parseFloat(getComputedStyle(track).columnGap)||16;track.scrollBy({left:(width+gap)*d,behavior:'smooth'})};
 gallery.querySelector('.gallery-prev')?.addEventListener('click',()=>go(-1));
 gallery.querySelector('.gallery-next')?.addEventListener('click',()=>go(1));
 gallery.querySelectorAll('.gallery-thumb').forEach(thumb=>thumb.addEventListener('click',()=>setSelected(Number(thumb.dataset.slide))));
 if(!isViewer)track?.addEventListener('scroll',()=>{const currentIndex=Math.max(0,Math.round(track.scrollLeft/((buttons[0]?.offsetWidth||1)+(parseFloat(getComputedStyle(track).columnGap)||16))));gallery.querySelectorAll('.gallery-dot').forEach((d,i)=>d.classList.toggle('active',i===currentIndex));},{passive:true});
});
dialog.querySelector('.modal-next').addEventListener('click',()=>view(index+1));
dialog.querySelector('.modal-prev').addEventListener('click',()=>view(index-1));
dialog.querySelector('.gallery-modal-close').addEventListener('click',close);
dialog.querySelector('.modal-zoom').addEventListener('click',()=>{expanded=!expanded;image.classList.toggle('zoomed',expanded);dialog.querySelector('.modal-zoom').textContent=expanded?'Fit':'100%'});
dialog.addEventListener('click',e=>{if(e.target===dialog)close()});
dialog.addEventListener('close',()=>{video.pause();video.removeAttribute('src');image.removeAttribute('src')});
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();view(index+1)}if(e.key==='ArrowLeft'){e.preventDefault();view(index-1)}})
})();
(()=>{document.querySelectorAll('video[data-start]').forEach(video=>{const target=Number(video.dataset.start||0);const seek=()=>{try{video.currentTime=target;video.pause();}catch(e){}};if(video.readyState>=1)seek();else video.addEventListener('loadedmetadata',seek,{once:true});});})();

(()=>{document.querySelectorAll('.case-device-hero').forEach(section=>{const video=section.querySelector('video[data-hero-video]'),button=section.querySelector('[data-video-toggle]');if(!video||!button)return;const sync=()=>{button.textContent=video.paused?'Play animation ▶':'Pause animation ⏸';button.setAttribute('aria-label',video.paused?'Play hero video':'Pause hero video')};button.addEventListener('click',()=>{if(video.paused)video.play().catch(()=>{});else video.pause();sync()});video.addEventListener('pause',sync);video.addEventListener('play',sync);if(matchMedia('(prefers-reduced-motion: reduce)').matches){video.pause();sync()}})})();

/* Framer Store / Project context: onInView threshold 0.15, once, 0.35s tween. */
(()=>{const el=document.querySelector('.framer-inview-context');if(!el||!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){el.animate([{opacity:.75,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:350,easing:'cubic-bezier(0.2,0.7,0.3,1)',fill:'both'});observer.disconnect();break}}},{threshold:.15});observer.observe(el)})();
