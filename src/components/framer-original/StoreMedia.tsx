import * as React from "react"
import {createPortal} from "react-dom"

/** @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto */
export default function StoreGallery(props){
 const {items="[]",style}=props
 const records=React.useMemo(()=>JSON.parse(items),[items])
 const data=records.map((record,i)=>{
  if(record.motion) return {...record,src:props.animationFile || record.src}
  const replacement=props["picture"+(i+1)]?.src
  return replacement ? {...record,src:replacement,thumb:replacement} : record
 })
 const tabs=Array.from(new Set(data.map(x=>x.tab).filter(Boolean))) as string[]
 const [selected,select]=React.useState(0),[index,show]=React.useState(-1),[zoom,setZoom]=React.useState(1)
 const closeButton=React.useRef(null),lastFocus=React.useRef(null),scroller=React.useRef(null),drag=React.useRef(null)
 const files=data.filter(x=>!x.link && (!x.tab || x.tab===tabs[selected]))
 const item=data[index]
 function open(i){lastFocus.current=document.activeElement;show(i)}
 function close(){show(-1);requestAnimationFrame(()=>lastFocus.current?.focus())}
 function step(d){show(i=>(i+d+data.length)%data.length)}
 React.useEffect(()=>{setZoom(1);scroller.current?.scrollTo(0,0)},[index])
 React.useEffect(()=>{if(index<0)return;const old=document.body.style.overflow;document.body.style.overflow="hidden";closeButton.current?.focus();function key(e){if(e.key==="Escape")close();if(e.key==="ArrowRight")step(1);if(e.key==="ArrowLeft")step(-1);if(e.key==="Tab"){let buttons=Array.from(closeButton.current.parentElement.querySelectorAll("button")) as HTMLElement[];if(e.shiftKey&&document.activeElement===buttons[0]){e.preventDefault();buttons[buttons.length-1].focus()}else if(!e.shiftKey&&document.activeElement===buttons[buttons.length-1]){e.preventDefault();buttons[0].focus()}}}document.addEventListener("keydown",key);return()=>{document.body.style.overflow=old;document.removeEventListener("keydown",key)}},[index>=0])
 if(data[0]?.motion) return <div style={{...style,width:"100%",display:"flex",justifyContent:props.mediaAlignment || "flex-start",overflow:"visible"}}><figure style={{width:(props.mediaWidth ?? 100)+"%",flexShrink:0,margin:0,transform:`translate(${props.axisX ?? 0}px, ${props.axisY ?? 0}px) scale(${props.mediaScale ?? 1})`,transformOrigin:"center"}}>{/\.(mp4|mov|m4v|webm)(?:$|[?#])/i.test(data[0].src) ? <video key={data[0].src} src={data[0].src} aria-label={data[0].title} autoPlay muted loop playsInline preload="auto" disablePictureInPicture style={{display:"block",width:"100%",height:"auto"}}/> : <img src={data[0].src} alt={data[0].title} style={{display:"block",width:"100%",height:"auto"}}/>}{data[0].caption&&<figcaption style={{fontFamily:"Geist,sans-serif",color:"#C8C8C8",fontSize:15,marginTop:10}}>{data[0].caption}</figcaption>}</figure></div>
 const btn={background:"transparent",border:0,color:"inherit",font:"inherit",cursor:"pointer",padding:"7px 5px"}
 return <div style={{...style,width:"100%",fontFamily:"Geist, sans-serif",color:"white",containerType:"inline-size"}}><style>{".cx-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 14px}@container(max-width:390px){.cx-grid{grid-template-columns:1fr}}"}</style>
 {tabs.length>0&&<div style={{display:"flex",flexWrap:"wrap",gap:10,marginBottom:16}}>{tabs.map((t,i)=><button key={t} aria-pressed={selected===i} onClick={()=>select(i)} style={{...btn,color:i===selected?"#CEFF48":"#C8C8C8",borderBottom:i===selected?"1px solid currentColor":"none"}}>{t}</button>)}</div>}
 <div className="cx-grid" style={files.length===1?{gridTemplateColumns:"1fr"}:{}}>{files.map(x=><button key={x.src} onClick={()=>open(data.indexOf(x))} style={{...btn,textAlign:"left",padding:0,minWidth:0}}><div style={{position:"relative",overflow:"hidden",aspectRatio:"1.5",background:"transparent"}}><img loading="lazy" alt="" src={x.thumb} style={{width:"100%",height:"100%",objectFit:"cover",objectPosition:"top"}}/>{x.tab&&<div style={{position:"absolute",inset:"70% 0 0",background:"linear-gradient(transparent,#242424)"}}/>}</div>{x.label&&<small style={{display:"block",fontFamily:"Geist Mono,monospace",color:"#CEFF48",marginTop:10,textTransform:"uppercase"}}>{x.label}</small>}<div style={{fontSize:18,marginTop:6}}>{x.title}</div><div style={{fontSize:15,color:"#C8C8C8",lineHeight:1.45,marginTop:4}}>{x.caption}</div></button>)}</div>
 {data.some(x=>x.link)&&<button style={{...btn,color:"#CEFF48",marginTop:16}} onClick={()=>open(data.findIndex(x=>x.link))}>View full research board ↗</button>}
 {item&&typeof document!=="undefined"&&createPortal(<div role="dialog" aria-modal="true" aria-label={item.title} style={{position:"fixed",inset:0,zIndex:2147483647,background:"#161616",color:"white",display:"flex",flexDirection:"column",fontFamily:"Geist,sans-serif",padding:16}}><div style={{display:"flex",justifyContent:"flex-end",gap:12}}><button style={btn} onClick={()=>step(-1)} aria-label="Previous image">←</button><button style={btn} onClick={()=>setZoom(z=>Math.max(1,z-.5))} aria-label="Zoom out">−</button><button style={btn} onClick={()=>setZoom(z=>Math.min(5,z+.5))} aria-label="Zoom in">+</button><button style={btn} onClick={()=>step(1)} aria-label="Next image">→</button><button style={btn} ref={closeButton} onClick={close} aria-label="Close">×</button></div><div ref={scroller} style={{overflow:"auto",flex:1,cursor:"grab"}} onPointerDown={e=>{if(e.pointerType==="mouse"){drag.current=[e.clientX,e.clientY,e.currentTarget.scrollLeft,e.currentTarget.scrollTop];e.currentTarget.setPointerCapture(e.pointerId)}}} onPointerUp={()=>drag.current=null} onPointerMove={e=>{if(drag.current){const [x,y,l,t]=drag.current;e.currentTarget.scrollTo(l+x-e.clientX,t+y-e.clientY)}}}><img draggable={false} src={item.src} alt={item.title} style={{display:"block",width:(100*zoom)+"%",maxWidth:"none",height:"auto"}}/></div><div style={{paddingTop:10}}>{item.title} <span style={{color:"#C8C8C8"}}>{item.caption}</span></div></div>,document.body)}</div>
}
function recordsFor(props){try{return JSON.parse(props.items || "[]")}catch{return []}}
const controls:any={
 mediaAlignment:{type:ControlType.Enum,title:"Alignment",options:["flex-start","center","flex-end"],optionTitles:["Left","Center","Right"],defaultValue:"flex-start",hidden:props=>!recordsFor(props)[0]?.motion},
 axisX:{type:ControlType.Number,title:"Axis X",defaultValue:0,step:1,unit:"px",hidden:props=>!recordsFor(props)[0]?.motion},
 axisY:{type:ControlType.Number,title:"Axis Y",defaultValue:0,step:1,unit:"px",hidden:props=>!recordsFor(props)[0]?.motion},
 mediaWidth:{type:ControlType.Number,title:"Media Width",defaultValue:100,min:1,max:100,unit:"%",hidden:props=>!recordsFor(props)[0]?.motion},
 mediaScale:{type:ControlType.Number,title:"Scale",defaultValue:1,min:0.1,max:3,step:0.05,hidden:props=>!recordsFor(props)[0]?.motion},
 items:{type:ControlType.String,title:"Media data",defaultValue:"[]",hidden:()=>true},
 animationFile:{type:ControlType.File,title:"Animation",allowedFileTypes:["gif","webp","mp4","mov","m4v","webm"],description:"GIF, WebP or video (MP4, MOV, M4V, WebM). Videos autoplay muted on loop.",hidden:props=>!recordsFor(props)[0]?.motion}
}
for(let i=0;i<15;i++){
 controls["picture"+(i+1)]={type:ControlType.ResponsiveImage,title:"Image "+(i+1),description:"Replaces this image in the gallery and full-screen view.",hidden:props=>{const rows=recordsFor(props);return !rows[i] || !!rows[i].motion}}
}
