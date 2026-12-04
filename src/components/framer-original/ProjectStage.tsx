const RenderTarget={current:()=> 'preview',canvas:'canvas',thumbnail:'thumbnail',export:'export'};
import * as React from "react"
import { useEffect, useRef } from "react"

/**
 * ProjectStage: a project card visual for the home page. A free-form halftone dot cloud
 * (same family as the hero DitherCluster) with a large media screen and a smaller
 * overlapping screen. Media can be cropped from a larger source image or video.
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 */

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)
function hash(x: number, y: number) {
    let k = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0
    k = Math.imul(k ^ (k >>> 13), 1274126177)
    k ^= k >>> 16
    return (k >>> 0) / 4294967295
}
function vn(x: number, y: number) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1)
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf)
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}
const fbm = (x: number, y: number) => vn(x, y) * 0.6 + vn(x * 2.03 + 17.1, y * 2.03 - 9.4) * 0.3 + vn(x * 4.1 - 3.3, y * 4.1 + 5.7) * 0.1
const sm = (t: number) => { const c = t < 0 ? 0 : t > 1 ? 1 : t; return c * c * (3 - 2 * c) }
const isVideo = (s?: string) => !!s && /\.(mp4|mov|m4v|webm)(?:$|[?#])/i.test(s)

type Crop = { src?: string; w: number; h: number; x: number; y: number; cw: number; ch: number; start?: number; alt?: string }

function CroppedMedia({ m, play }: { m: Crop; play: boolean }) {
    const ref = useRef<HTMLVideoElement>(null)
    const cw = m.cw || m.w, ch = m.ch || m.h
    const style: React.CSSProperties = {
        position: "absolute", display: "block", maxWidth: "none",
        width: (m.w / cw) * 100 + "%", height: (m.h / ch) * 100 + "%",
        left: (-m.x / cw) * 100 + "%", top: (-m.y / ch) * 100 + "%",
    }
    useEffect(() => {
        const v = ref.current
        if (!v || !m.start) return
        const seek = () => { try { v.currentTime = m.start || 0 } catch (e) {} }
        if (v.readyState >= 1) seek(); else v.addEventListener("loadedmetadata", seek, { once: true })
    }, [m.src, m.start])
    if (!m.src) return <div style={{ position: "absolute", inset: 0, background: "#1c1c1c" }} />
    return (
        <div style={{ position: "relative", width: "100%", aspectRatio: cw + " / " + ch, overflow: "hidden" }}>
            {isVideo(m.src) ? (
                <video ref={ref} key={m.src} src={m.start ? `${m.src}#t=${m.start}` : m.src} aria-label={m.alt} muted playsInline preload="auto"
                    autoPlay={play && !m.start} loop={play && !m.start} disablePictureInPicture style={style} />
            ) : (
                <img src={m.src} alt={m.alt || ""} loading="lazy" style={style} />
            )}
        </div>
    )
}

export default function ProjectStage(props) {
    const { layout, main, over, dotColor, brightColor, accent, style } = props
    const wrap = useRef<HTMLDivElement>(null)
    const cv = useRef<HTMLCanvasElement>(null)
    const [hover, setHover] = React.useState(false)
    const isStatic = RenderTarget.current() === RenderTarget.canvas || RenderTarget.current() === RenderTarget.thumbnail

    useEffect(() => {
        const canvas = cv.current, el = wrap.current
        if (!canvas || !el) return
        const ctx = canvas.getContext("2d")
        if (!ctx) return
        const st = { w: 0, h: 0, mx: -1e4, my: -1e4, tx: -1e4, ty: -1e4, on: false, vis: true, raf: 0, last: 0 }
        const seed = layout === "config" ? 34.7 : 3
        const sh = layout === "config" ? { ox: 0.02, oy: 0.1, sx: 1, sy: 1.1 } : { ox: 0.12, oy: -0.08, sx: 0.95, sy: 1.15 }
        const reduce = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches
        const fit = () => {
            const r = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2)
            st.w = r.width; st.h = r.height
            canvas.width = Math.max(1, r.width * dpr); canvas.height = Math.max(1, r.height * dpr)
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        }
        const CELL = 4, DOT = 2.4, R = 150
        const draw = (t: number) => {
            const { w, h } = st
            if (!w) return
            ctx.clearRect(0, 0, w, h)
            st.mx += (st.tx - st.mx) * 0.15; st.my += (st.ty - st.my) * 0.15
            const tt = reduce || isStatic ? 0 : t * 0.00004
            const cols = Math.ceil(w / CELL), rows = Math.ceil(h / CELL)
            for (let y = 0; y < rows; y++) {
                const py = y * CELL, ey = sm(Math.min(py, h - py) / (h * 0.22))
                if (ey <= 0) continue
                for (let x = 0; x < cols; x++) {
                    const px = x * CELL, ex = sm(Math.min(px, w - px) / (w * 0.16))
                    if (ex <= 0) continue
                    const cx = (px / w - 0.5 - sh.ox) * sh.sx, cy = (py / h - 0.5 - sh.oy) * sh.sy
                    const shape = fbm(px * 0.0028 + seed + tt * 3, py * 0.0028 - seed - tt * 2) * 1.4 - Math.sqrt(cx * cx + cy * cy) * 1.5
                    if (shape < -0.1) continue
                    const tex = fbm(px * 0.006 + tt * 6 + seed, py * 0.006 - tt * 4)
                    let v = Math.min(1, Math.max(0, (shape + 0.1) * 3)) * Math.min(1, Math.max(0, (tex - 0.2) * 2.6)) * ex * ey
                    let lime = false
                    if (st.on) {
                        const dx = px - st.mx, dy = py - st.my, dd = Math.sqrt(dx * dx + dy * dy)
                        if (dd < R) { const f = 1 - dd / R; v *= 1 - f * 0.85; if (f > 0.55 && f < 0.7 && hash(x, y) > 0.6) lime = true }
                    }
                    if (v > BAYER[(y & 3) * 4 + (x & 3)]) {
                        ctx.fillStyle = lime ? accent : v > 0.72 ? brightColor : v > 0.4 ? dotColor : "#474747"
                        ctx.fillRect(px, py, DOT, DOT)
                    }
                }
            }
        }
        const loop = (t: number) => {
            st.raf = requestAnimationFrame(loop)
            if (!st.vis || t - st.last < 33) return
            st.last = t; draw(t)
        }
        fit()
        const ro = new ResizeObserver(() => { fit(); draw(performance.now()) })
        ro.observe(canvas)
        const io = new IntersectionObserver(([e]) => { st.vis = e.isIntersecting })
        io.observe(el)
        const move = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); st.tx = e.clientX - r.left; st.ty = e.clientY - r.top; st.on = true }
        const leave = () => { st.on = false }
        el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave)
        if (isStatic || reduce) draw(0); else st.raf = requestAnimationFrame(loop)
        return () => { cancelAnimationFrame(st.raf); ro.disconnect(); io.disconnect(); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave) }
    }, [layout, dotColor, brightColor, accent, isStatic])

    const pos = layout === "config"
        ? { main: { left: "0%", top: "16%", width: "80%" }, over: { right: "0%", top: "-9%", width: "25%" } }
        : { main: { left: "2%", top: "13%", width: "78%" }, over: { right: "0%", bottom: "7%", width: "40%" } }
    const screen: React.CSSProperties = {
        position: "absolute", borderRadius: 3, overflow: "hidden", background: "transparent",
        outline: "1px solid rgba(255,255,255,.12)", outlineOffset: -1,
        boxShadow: "0 1px 2px rgba(0,0,0,.3), 0 8px 20px rgba(0,0,0,.3), 0 24px 48px rgba(0,0,0,.25)",
        transition: "transform .5s cubic-bezier(.2,.8,.2,1)",
    }
    return (
        <div ref={wrap} onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}
            style={{ ...style, position: "relative", width: "100%", height: "100%" }}>
            <canvas ref={cv} aria-hidden="true" style={{ position: "absolute", top: -56, left: -10, width: "calc(100% + 10px)", height: "calc(100% + 112px)", pointerEvents: "none" }} />
            <div style={{ ...screen, ...pos.main, zIndex: 1, transform: hover ? "translateY(-4px)" : "none" }}>
                <CroppedMedia m={main} play={!isStatic} />
            </div>
            <div style={{ ...screen, ...pos.over, zIndex: 2, transform: hover ? "translateY(-10px)" : "none" }}>
                <CroppedMedia m={over} play={!isStatic} />
            </div>
        </div>
    )
}

const media = (title: string, d: Partial<Crop>): any => ({
    type: ControlType.Object, title,
    controls: {
        src: { type: ControlType.File, title: "File", allowedFileTypes: ["mp4", "mov", "m4v", "webm", "gif", "png", "jpg", "jpeg", "webp"] },
        alt: { type: ControlType.String, title: "Alt text", defaultValue: d.alt || "" },
        w: { type: ControlType.Number, title: "Source width", defaultValue: d.w || 1920, min: 1, max: 10000, displayStepper: false },
        h: { type: ControlType.Number, title: "Source height", defaultValue: d.h || 1080, min: 1, max: 10000, displayStepper: false },
        x: { type: ControlType.Number, title: "Crop X", defaultValue: d.x || 0, min: 0, max: 10000, displayStepper: false },
        y: { type: ControlType.Number, title: "Crop Y", defaultValue: d.y || 0, min: 0, max: 10000, displayStepper: false },
        cw: { type: ControlType.Number, title: "Crop width", defaultValue: d.cw || 1920, min: 1, max: 10000, displayStepper: false },
        ch: { type: ControlType.Number, title: "Crop height", defaultValue: d.ch || 1080, min: 1, max: 10000, displayStepper: false },
        start: { type: ControlType.Number, title: "Video still at (s)", defaultValue: d.start || 0, min: 0, max: 600, step: 0.5, description: "0 = play on loop. Above 0 = show that frame as a still." },
    },
})

