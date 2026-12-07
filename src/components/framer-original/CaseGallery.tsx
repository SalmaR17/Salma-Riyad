import * as React from "react"
import {createPortal} from "react-dom"

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export default function CaseGallery(props) {
  const {items = [], mode = "carousel", bleed = 46, slideWidth = 86, ratio = 1.6, fit = "cover", gap = 16, accent = "#CEFF48", style} = props
  const list = items.filter(i => i && (i.video || (i.image && (i.image.src || typeof i.image === "string"))))
  const srcOf = i => !i.image ? "" : typeof i.image === "string" ? i.image : i.image.src
  const Vid = ({it, st}: {it: any, st: React.CSSProperties}) => <video key={it.video} src={it.video} poster={srcOf(it) || undefined} aria-label={it.title || ""} autoPlay muted loop playsInline preload="metadata" disablePictureInPicture style={st} />
  const [cur, setCur] = React.useState(0)
  const [box, setBox] = React.useState(-1)
  const [nat, setNat] = React.useState({})
  const track = React.useRef(null)
  const n = list.length
  function go(k) {
    const i = Math.max(0, Math.min(n - 1, k)); setCur(i)
    const el = track.current; if (!el || mode !== "carousel") return
    const s = el.children[i]; if (s) el.scrollTo({left: s.offsetLeft - el.children[0].offsetLeft, behavior: "smooth"})
  }
  function onScroll() {
    const el = track.current; if (!el) return
    const w = el.children[0] ? el.children[0].getBoundingClientRect().width + gap : 1
    setCur(Math.round(el.scrollLeft / w))
  }
  React.useEffect(() => {
    if (box < 0) return
    const old = document.body.style.overflow; document.body.style.overflow = "hidden"
    const k = e => { if (e.key === "Escape") setBox(-1); if (e.key === "ArrowRight") setBox(b => (b + 1) % n); if (e.key === "ArrowLeft") setBox(b => (b - 1 + n) % n) }
    window.addEventListener("keydown", k)
    return () => { document.body.style.overflow = old; window.removeEventListener("keydown", k) }
  }, [box, n])
  if (!n) return <div style={{...style, padding: 24, border: "1px dashed #555", color: "#999", fontFamily: "Geist, sans-serif", fontSize: 14}}>Add images in the Items list (right panel)</div>
  const mono: React.CSSProperties = {fontFamily: "'Geist Mono', monospace", fontSize: 12, letterSpacing: ".04em", textTransform: "uppercase", color: accent, margin: 0}
  const title = {fontFamily: "Geist, sans-serif", fontSize: 17, color: "#fff", margin: "6px 0 0"}
  const cap = {fontFamily: "Geist, sans-serif", fontSize: 14, lineHeight: 1.45, color: "#C8C8C8", margin: "4px 0 0"}
  const btn = {width: 36, height: 36, borderRadius: 18, border: "1px solid #555", background: "transparent", color: "#fff", cursor: "pointer", fontSize: 16, display: "grid", placeItems: "center"}
  const Meta = ({i}) => <div>{list[i].label ? <p style={mono}>{list[i].label}</p> : null}{list[i].title ? <p style={title}>{list[i].title}</p> : null}{list[i].caption ? <p style={cap}>{list[i].caption}</p> : null}</div>
  const Img = ({i, h}: {i: number, h?: any}) => { const src = srcOf(list[i]); const fi = list[i].fit && list[i].fit !== "default" ? list[i].fit : fit; const auto = fi === "auto"; const r = auto ? Math.min(4, Math.max(1, nat[src] || ratio)) : ratio; const of = auto ? "contain" : fi; const op = of === "contain" ? "center" : "left top"; return <div onClick={() => setBox(i)} role="button" aria-label={"Open " + (list[i].title || "image")} style={{width: "100%", aspectRatio: h ? undefined : String(r), height: h, background: "transparent", borderRadius: 3, overflow: "hidden", cursor: "zoom-in"}}>{list[i].video ? <Vid it={list[i]} st={{width: "100%", height: "100%", objectFit: of, objectPosition: op, display: "block"}} /> : <img src={src} alt={list[i].alt || list[i].title || ""} onLoad={e => { const im = e.currentTarget; if (!im.naturalWidth) return; const v = Math.round(im.naturalWidth / im.naturalHeight * 1000) / 1000; setNat(m => m[src] === v ? m : {...m, [src]: v}) }} style={{width: "100%", height: "100%", objectFit: of, objectPosition: op, display: "block"}} />}</div> }
  const counter = <span style={{fontFamily: "'Geist Mono', monospace", fontSize: 12, color: "#C8C8C8"}}>{String(cur + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</span>
  let body
  if (mode === "viewer") {
    body = <div style={{display: "flex", flexDirection: "column", gap: 12}}>
      <Img i={cur} />
      <Meta i={cur} />
      <div style={{display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(72px, 1fr))", gap: 8, marginTop: 4}}>
        {list.map((it, i) => <button key={i} onClick={() => setCur(i)} aria-label={it.title || "Image " + (i + 1)} style={{padding: 0, border: 0, background: "none", cursor: "pointer", borderRadius: 3, outline: i === cur ? "2px solid " + accent : "1px solid #3a3a3a", outlineOffset: 2, opacity: i === cur ? 1 : .6}}>{it.video && !srcOf(it) ? <video src={it.video} muted playsInline preload="metadata" style={{width: "100%", aspectRatio: "16/10", objectFit: "cover", objectPosition: "left top", display: "block", borderRadius: 3}} /> : <img src={srcOf(it)} alt="" style={{width: "100%", aspectRatio: "16/10", objectFit: "cover", objectPosition: "left top", display: "block", borderRadius: 3}} />}</button>)}
      </div>
    </div>
  } else {
    body = <div style={{display: "flex", flexDirection: "column", gap: 14}}>
      <div ref={track} onScroll={onScroll} style={{display: "flex", gap, overflowX: "auto", scrollSnapType: "x mandatory", scrollbarWidth: "none", marginRight: -bleed, paddingRight: bleed}}>
        {list.map((it, i) => <div key={i} style={{flex: "0 0 " + slideWidth + "%", scrollSnapAlign: "start", display: "flex", flexDirection: "column", gap: 12}}><Img i={i} /><Meta i={i} /></div>)}
      </div>
      {n > 1 ? <div style={{display: "flex", alignItems: "center", gap: 10}}>
        <button style={btn} aria-label="Previous" onClick={() => go(cur - 1)}>←</button>
        <button style={btn} aria-label="Next" onClick={() => go(cur + 1)}>→</button>
        {counter}
      </div> : null}
    </div>
  }
  const lb = box >= 0 && typeof document !== "undefined" ? createPortal(
    <div className="cg-lb" role="dialog" aria-modal="true" aria-label={list[box].title || "Image viewer"} onClick={() => setBox(-1)} style={{position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,.92)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14}}>
      {list[box].video ? <div onClick={e => e.stopPropagation()} style={{display: "contents"}}><Vid it={list[box]} st={{maxWidth: "100%", maxHeight: "82vh", objectFit: "contain", borderRadius: 3}} /></div> : <img src={srcOf(list[box])} alt={list[box].alt || list[box].title || ""} onClick={e => e.stopPropagation()} style={{maxWidth: "100%", maxHeight: "82vh", objectFit: "contain", borderRadius: 3}} />}
      <div onClick={e => e.stopPropagation()} style={{display: "flex", alignItems: "center", gap: 12, color: "#fff", fontFamily: "Geist, sans-serif", fontSize: 14}}>
        {n > 1 ? <button className="cg-lb-btn" aria-label="Previous image" onClick={() => setBox((box - 1 + n) % n)}>←</button> : null}
        <span>{list[box].title || ""} · {box + 1}/{n}</span>
        {n > 1 ? <button className="cg-lb-btn" aria-label="Next image" onClick={() => setBox((box + 1) % n)}>→</button> : null}
      </div>
      <button className="cg-lb-close" aria-label="Close" onClick={e => { e.stopPropagation(); setBox(-1) }}><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg></button>
      {n > 1 ? <button className="cg-lb-side cg-lb-prev" aria-label="Previous image" onClick={e => { e.stopPropagation(); setBox((box - 1 + n) % n) }}><svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M13.5 4.5L7 11l6.5 6.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></button> : null}
      {n > 1 ? <button className="cg-lb-side cg-lb-next" aria-label="Next image" onClick={e => { e.stopPropagation(); setBox((box + 1) % n) }}><svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M8.5 4.5L15 11l-6.5 6.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></button> : null}
    </div>, document.body) : null
  return <div style={{...style, width: "100%"}}>{body}{lb}</div>
}

