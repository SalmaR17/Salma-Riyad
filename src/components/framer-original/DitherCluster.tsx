const RenderTarget={current:()=> 'preview',canvas:'canvas',thumbnail:'thumbnail',export:'export'};
import * as React from "react"
import { useEffect, useRef } from "react"

// DitherCluster: ordered-dither noise "cloud" with a seamless ambient loop, an anchored
// stepped dot band at the bottom, and independent cursor effects that all share one
// smoothed cursor path: pointer movement, green glow, dot magnification and a trail.
// Original pattern made for Salma Riyad's portfolio.

const BAYER4: number[] = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)

function hash(x: number, y: number): number {
    let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0
    h = Math.imul(h ^ (h >>> 13), 1274126177)
    h ^= h >>> 16
    return (h >>> 0) / 4294967295
}

function vnoise(x: number, y: number): number {
    const xi = Math.floor(x)
    const yi = Math.floor(y)
    const xf = x - xi
    const yf = y - yi
    const a = hash(xi, yi)
    const b = hash(xi + 1, yi)
    const c = hash(xi, yi + 1)
    const d = hash(xi + 1, yi + 1)
    const u = xf * xf * (3 - 2 * xf)
    const v = yf * yf * (3 - 2 * yf)
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}

function fbm(x: number, y: number): number {
    return vnoise(x, y) * 0.6 + vnoise(x * 2.03 + 17.1, y * 2.03 - 9.4) * 0.3 + vnoise(x * 4.1 - 3.3, y * 4.1 + 5.7) * 0.1
}

function smooth01(t: number): number {
    const c = t < 0 ? 0 : t > 1 ? 1 : t
    return c * c * (3 - 2 * c)
}

interface ClusterParams {
    dotColor: string
    highlightColor: string
    background: string
    topColor: string
    cellSize: number
    dotScale: number
    scale: number
    density: number
    contrast: number
    clusterSize: number
    fadeTop: number
    band: boolean
    bandHeight: number
    seed: number
}

interface ClusterState {
    phase: number
    cx: number
    cy: number
}

interface BandInfo {
    step: number
    edge: Float32Array
    top: number
    len: number
}

// Static stepped profile for the bottom band (anchored, never moves with the cluster).
function computeBand(w: number, h: number, p: ClusterParams): BandInfo {
    const cs = Math.max(2, Math.round(p.cellSize))
    const step = cs * 6
    const n = Math.ceil(w / step) + 1
    const edge = new Float32Array(n)
    const zone = (Math.max(0, p.bandHeight) / 100) * h
    const s = p.seed | 0
    const rowQ = cs * 4
    for (let i = 0; i < n; i++) {
        const run = Math.floor(i / (1 + Math.floor(hash(Math.floor(i / 4), s + 3) * 3)))
        const v = vnoise(i * 0.12 + s * 1.31, s * 0.77) * 0.6 + hash(run, s + 11) * 0.4
        const y = h - zone * (0.62 - 0.32 * v)
        edge[i] = Math.round(y / rowQ) * rowQ
    }
    return { step, edge, top: h - zone, len: zone * 0.42 }
}

function bandEnv(px: number, py: number, h: number, band: BandInfo, cs: number): number {
    if (py < band.top - band.len) return 0
    const e = band.edge[Math.min(band.edge.length - 1, Math.floor(px / band.step))]
    const up = smooth01((py - (band.top - band.len)) / band.len)
    if (py <= e) return 0.9 * up
    const q = cs * 2
    const t = (Math.floor((py - e) / q) * q) / Math.max(q, band.len)
    return t >= 1 ? 0 : 0.9 * (1 - t) * (1 - t)
}

interface FxFrame {
    maps: FxMaps | null
    glowOn: boolean
    glowColor: string
    glowAlpha: number
    magScale: number
    haze: { x: number; y: number; r: number; soft: number; a: number; ring: number } | null
}

function clearOf(c: string): string {
    const m = /^#([0-9a-f]{6})/i.exec(c)
    if (m) { const n = parseInt(m[1], 16); return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + ",0)" }
    const r = /rgba?\(([^,]+),([^,]+),([^,)]+)/.exec(c)
    return r ? "rgba(" + r[1] + "," + r[2] + "," + r[3] + ",0)" : "rgba(0,0,0,0)"
}

// One frame. Phase drives every time input through cos/sin, so the loop is seamless.
function drawCluster(ctx: any, w: number, h: number, p: ClusterParams, st: ClusterState, band: BandInfo | null, fx?: FxFrame | null): void {
    const cs = Math.max(2, Math.round(p.cellSize))
    const dot = Math.max(1, Math.round(cs * p.dotScale))
    const off = Math.floor((cs - dot) / 2)
    ctx.fillStyle = p.background
    ctx.fillRect(0, 0, w, h)
    if (fx && fx.haze && fx.haze.a > 0.004) {
        const hz = fx.haze
        const gr = hz.ring > 0 ? hz.r + hz.ring : hz.r * 1.6
        const g = ctx.createRadialGradient(hz.x, hz.y, 0, hz.x, hz.y, gr)
        if (hz.ring > 0) {
            // stroke: a soft ring around the cursor, clear in the middle
            g.addColorStop(Math.max(0, (hz.r - hz.ring * 1.5) / gr), clearOf(fx.glowColor))
            g.addColorStop(Math.max(0.01, (hz.r - hz.ring / 2) / gr), fx.glowColor)
            g.addColorStop(1, clearOf(fx.glowColor))
        } else {
            g.addColorStop(0, fx.glowColor)
            if (hz.soft < 0.99) g.addColorStop(Math.max(0.01, (1 - hz.soft) * 0.6), fx.glowColor)
            g.addColorStop(1, clearOf(fx.glowColor))
        }
        ctx.save()
        ctx.globalAlpha = hz.a
        ctx.fillStyle = g
        ctx.fillRect(hz.x - gr, hz.y - gr, gr * 2, gr * 2)
        ctx.restore()
    }

    const ns = p.scale / 100
    const th = st.phase * Math.PI * 2
    const R = 0.12
    const ca = Math.cos(th) * R
    const sa = Math.sin(th) * R
    const cb = Math.cos(th + 2.1) * R * 0.7
    const sb = Math.sin(th + 2.1) * R * 0.7
    const rad = Math.max(40, ((p.clusterSize / 100) * w) / 2)
    const ft = (p.fadeTop / 100) * h

    const step = cs * 2
    const gw = Math.ceil(w / step) + 2
    const gh = Math.ceil(h / step) + 2
    const V = new Float32Array(gw * gh)
    const fxm = fx && fx.maps && fx.maps.gw === gw && fx.maps.gh === gh ? fx.maps : null
    for (let j = 0; j < gh; j++) {
        for (let i = 0; i < gw; i++) {
            let px = i * step
            let py = j * step
            if (fxm && fxm.pushing) {
                // sample from closer to the cursor, so the pattern appears pushed outwards
                const kd = j * gw + i
                px -= fxm.dx[kd]
                py -= fxm.dy[kd]
            }
            const lx = (px - st.cx) / (rad * 1.25)
            const ly = (py - st.cy) / rad
            const d = Math.sqrt(lx * lx + ly * ly)
            let env = 0
            if (d < 1.6) {
                const rag = fbm(lx * 1.3 + 40 + ca * 3, ly * 1.3 - 20 + sa * 3) - 0.5
                env = smooth01((1.0 - d) / 0.45 + rag * 2.4)
            }
            const benv = band ? bandEnv(px, py, h, band, cs) : 0
            const e = Math.max(env, benv)
            if (e <= 0.001) {
                V[j * gw + i] = -1
                continue
            }
            const k = env >= benv ? 1 : 0
            const ox = k ? px - st.cx : px
            const oy = k ? py - st.cy : py
            const nx = ox * ns + 11.3
            const ny = oy * ns - 7.7
            const wx = fbm(nx * 0.5 + ca, ny * 0.5 + sa)
            const wy = fbm(nx * 0.5 - 4.2 - sa, ny * 0.5 + 3.1 + ca)
            const n = fbm(nx + wx * 1.4 + cb, ny + wy * 1.4 + sb)
            V[j * gw + i] = k ? ((n - 0.5) * p.contrast + p.density + 0.25) * e : ((n - 0.5) * p.contrast * 0.45 + 0.62) * e
        }
    }

    const cols = Math.ceil(w / cs)
    const rows = Math.ceil(h / cs)
    const hi: number[] = []
    const acc: number[] = []
    const big: number[] = []
    const maps = fxm
    const magOn = !!(fx && fx.magScale > 1.001)
    const glowOn = !!(fx && fx.glowOn)
    ctx.fillStyle = p.dotColor
    ctx.beginPath()
    for (let j = 0; j < rows; j++) {
        const py = j * cs + cs / 2
        let ef = 1
        if (ft > 0) ef = smooth01(py / ft)
        if (ef <= 0) continue
        const gy = py / step
        const j0 = Math.floor(gy)
        const fy = gy - j0
        for (let i = 0; i < cols; i++) {
            const px = i * cs + cs / 2
            const gx = px / step
            const i0 = Math.floor(gx)
            const tx = gx - i0
            const kk = j0 * gw + i0
            const a = V[kk]
            const b2 = V[kk + 1]
            const c2 = V[kk + gw]
            const d2 = V[kk + gw + 1]
            if (a < 0 && b2 < 0 && c2 < 0 && d2 < 0) continue
            const A = a < 0 ? 0 : a
            const B = b2 < 0 ? 0 : b2
            const Cc = c2 < 0 ? 0 : c2
            const D = d2 < 0 ? 0 : d2
            const top = A + (B - A) * tx
            const bot = Cc + (D - Cc) * tx
            let v = (top + (bot - top) * fy) * ef
            const t = BAYER4[(j & 3) * 4 + (i & 3)]
            let gv = 0
            let mv = 0
            if (maps && maps.active) {
                const kr = Math.round(gy) * gw + Math.round(gx)
                gv = maps.g[kr]
                mv = maps.m[kr]
                if (glowOn && gv > 0) v += gv * 0.6
            }
            if (v > t) {
                const green = glowOn && gv > BAYER4[((j + 2) & 3) * 4 + ((i + 1) & 3)] * 0.9 + 0.12
                if (magOn && mv > 0.01) big.push(i, j, mv, green ? 1 : v > t + 0.62 ? 2 : 0)
                else if (green) acc.push(i, j)
                else if (v > t + 0.62) hi.push(i, j)
                else ctx.rect(i * cs + off, j * cs + off, dot, dot)
            }
        }
    }
    ctx.fill()
    if (hi.length) {
        ctx.fillStyle = p.highlightColor
        ctx.beginPath()
        for (let k = 0; k < hi.length; k += 2) ctx.rect(hi[k] * cs + off, hi[k + 1] * cs + off, dot, dot)
        ctx.fill()
    }
    if (acc.length && fx) {
        ctx.save()
        ctx.globalAlpha = fx.glowAlpha
        ctx.fillStyle = fx.glowColor
        ctx.beginPath()
        for (let k = 0; k < acc.length; k += 2) ctx.rect(acc[k] * cs + off, acc[k + 1] * cs + off, dot, dot)
        ctx.fill()
        ctx.restore()
    }
    if (big.length && fx) {
        // magnified dots: centred on their cell, growing toward the centre of the effect
        for (let kind = 0; kind < 3; kind++) {
            ctx.save()
            if (kind === 1) {
                ctx.globalAlpha = fx.glowAlpha
                ctx.fillStyle = fx.glowColor
            } else ctx.fillStyle = kind === 2 ? p.highlightColor : p.dotColor
            ctx.beginPath()
            for (let k = 0; k < big.length; k += 4) {
                if (big[k + 3] !== kind) continue
                const s = dot * (1 + (fx.magScale - 1) * big[k + 2])
                ctx.rect(big[k] * cs + cs / 2 - s / 2, big[k + 1] * cs + cs / 2 - s / 2, s, s)
            }
            ctx.fill()
            ctx.restore()
        }
    }

    if (ft > 0 && p.topColor !== p.background) {
        const bs = cs * 3
        ctx.fillStyle = p.topColor
        ctx.beginPath()
        const s = p.seed | 0
        for (let by = 0; by * bs < ft; by++) {
            const e = (by * bs + bs / 2) / ft
            for (let bx = 0; bx * bs < w; bx++) {
                const r = (BAYER4[(by & 3) * 4 + (bx & 3)] + hash(bx, by + s) * 0.35) / 1.35
                if (r > e) ctx.rect(bx * bs, by * bs, bs, bs)
            }
        }
        ctx.fill()
    }
}

interface FollowParams {
    startX: number
    startY: number
    boundsX: number
    boundsY: number
    boundsW: number
    boundsH: number
    followSpeed: number
}

function clampToBounds(x: number, y: number, w: number, h: number, f: FollowParams) {
    const x0 = (f.boundsX / 100) * w
    const y0 = (f.boundsY / 100) * h
    const x1 = x0 + (f.boundsW / 100) * w
    const y1 = y0 + (f.boundsH / 100) * h
    return { x: Math.min(x1, Math.max(x0, x)), y: Math.min(y1, Math.max(y0, y)) }
}

function startPoint(w: number, h: number, f: FollowParams) {
    return clampToBounds((f.startX / 100) * w, (f.startY / 100) * h, w, h, f)
}

// Effect maps on the same coarse grid as the noise (one node per 2x2 cells).
// g = glow strength, m = magnification, dx/dy = how far nearby dots are pushed.
interface FxMaps {
    gw: number
    gh: number
    step: number
    g: Float32Array
    m: Float32Array
    dx: Float32Array
    dy: Float32Array
    active: boolean
    pushing: boolean
}

function makeMaps(w: number, h: number, cellSize: number): FxMaps {
    const cs = Math.max(2, Math.round(cellSize))
    const step = cs * 2
    const gw = Math.ceil(w / step) + 2
    const gh = Math.ceil(h / step) + 2
    const n = gw * gh
    return { gw, gh, step, g: new Float32Array(n), m: new Float32Array(n), dx: new Float32Array(n), dy: new Float32Array(n), active: false, pushing: false }
}

// 1 inside the core, easing to 0 at the radius. soft 0 = defined edge, 1 = gradual from the centre.
function profile(d: number, R: number, soft: number): number {
    if (d >= R) return 0
    const core = R * (1 - soft)
    if (d <= core) return 1
    const t = (d - core) / Math.max(0.001, R - core)
    return Math.pow(1 - t, 1.6)
}

// ring > 0 draws a stroke of that width just inside the radius instead of a filled circle.
function stamp(m: FxMaps, arr: Float32Array, x: number, y: number, R: number, soft: number, val: number, ring = 0): void {
    if (val <= 0.002 || R < 1) return
    const i0 = Math.max(0, Math.floor((x - R) / m.step))
    const i1 = Math.min(m.gw - 1, Math.ceil((x + R) / m.step))
    const j0 = Math.max(0, Math.floor((y - R) / m.step))
    const j1 = Math.min(m.gh - 1, Math.ceil((y + R) / m.step))
    for (let j = j0; j <= j1; j++) {
        const dy = j * m.step - y
        for (let i = i0; i <= i1; i++) {
            const dx = i * m.step - x
            const d = Math.sqrt(dx * dx + dy * dy)
            const v = (ring > 0 ? profile(Math.abs(d - (R - ring / 2)), ring / 2, soft) : profile(d, R, soft)) * val
            const k = j * m.gw + i
            if (v > arr[k]) arr[k] = v
        }
    }
}

function stampPush(m: FxMaps, x: number, y: number, R: number, falloff: number, dist: number): void {
    if (dist <= 0.01 || R < 1) return
    const i0 = Math.max(0, Math.floor((x - R) / m.step))
    const i1 = Math.min(m.gw - 1, Math.ceil((x + R) / m.step))
    const j0 = Math.max(0, Math.floor((y - R) / m.step))
    const j1 = Math.min(m.gh - 1, Math.ceil((y + R) / m.step))
    for (let j = j0; j <= j1; j++) {
        const dy = j * m.step - y
        for (let i = i0; i <= i1; i++) {
            const dx = i * m.step - x
            const d = Math.sqrt(dx * dx + dy * dy)
            if (d >= R || d < 0.5) continue
            const q = d / R
            const core = 1 - falloff
            const pr = q <= core ? 1 : smooth01(1 - (q - core) / Math.max(0.001, falloff))
            const mag = dist * pr
            const k = j * m.gw + i
            if (mag * mag > m.dx[k] * m.dx[k] + m.dy[k] * m.dy[k]) {
                m.dx[k] = (dx / d) * mag
                m.dy[k] = (dy / d) * mag
            }
        }
    }
}

interface PointerGroup { mode: "off" | "follow" | "push"; followDistance: number; pushDistance: number; pushRadius: number; pushFalloff: number }
interface FeelGroup { followDelay: number; returnTime: number }
interface GlowGroup { enabled: boolean; shape: "circle" | "stroke"; strokeWidth: number; color: string; opacity: number; radius: number; softness: number }
interface MagnifyGroup { enabled: boolean; scale: number; radius: number; softness: number }
interface TrailGroup { enabled: boolean; duration: number; width: number; tailFade: number; magnify: boolean }
interface PresenceGroup { fadeIn: number; onStop: "stay" | "fade"; fadeOut: number }
interface AmbientGroup { hoverSpeed: number }

const DEF_POINTER: PointerGroup = { mode: "off", followDistance: 120, pushDistance: 24, pushRadius: 120, pushFalloff: 60 }
const DEF_FEEL: FeelGroup = { followDelay: 250, returnTime: 600 }
const DEF_GLOW: GlowGroup = { enabled: true, shape: "circle", strokeWidth: 16, color: "#CEFF48", opacity: 100, radius: 80, softness: 100 }
const DEF_MAGNIFY: MagnifyGroup = { enabled: false, scale: 1.6, radius: 90, softness: 70 }
const DEF_TRAIL: TrailGroup = { enabled: true, duration: 1000, width: 160, tailFade: 100, magnify: true }
const DEF_PRESENCE: PresenceGroup = { fadeIn: 300, onStop: "stay", fadeOut: 700 }
const DEF_AMBIENT: AmbientGroup = { hoverSpeed: 100 }

interface Props extends ClusterParams, FollowParams {
    speed: number
    loopSeconds: number
    drift: number
    pointer: Partial<PointerGroup>
    feel: Partial<FeelGroup>
    glow: Partial<GlowGroup>
    magnify: Partial<MagnifyGroup>
    trail: Partial<TrailGroup>
    presence: Partial<PresenceGroup>
    ambient: Partial<AmbientGroup>
    style?: React.CSSProperties
}

const DEFAULTS: Props = {
    dotColor: "rgb(104, 104, 104)",
    highlightColor: "rgb(144, 144, 144)",
    background: "#242424",
    topColor: "#242424",
    cellSize: 4,
    dotScale: 0.5,
    scale: 0.3,
    density: 0.2,
    contrast: 3.8,
    clusterSize: 55,
    fadeTop: 0,
    band: true,
    bandHeight: 16,
    seed: 7,
    startX: 70,
    startY: 42,
    boundsX: 12,
    boundsY: 15,
    boundsW: 78,
    boundsH: 60,
    followSpeed: 4,
    speed: 1,
    loopSeconds: 30,
    drift: 2,
    pointer: DEF_POINTER,
    feel: DEF_FEEL,
    glow: DEF_GLOW,
    magnify: DEF_MAGNIFY,
    trail: DEF_TRAIL,
    presence: DEF_PRESENCE,
    ambient: DEF_AMBIENT,
}

/**
 * Dithered dot cluster with an ambient loop. Cursor effects (pointer movement, green glow,
 * dot magnification, trail) are independent and all follow one smoothed cursor path.
 * The stepped dot band stays anchored at the bottom. Keep copy and links as layers above it.
 *
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 */
export default function DitherCluster(props: Partial<Props>) {
    const p: Props = { ...DEFAULTS, ...props } as Props
    const pg: PointerGroup = { ...DEF_POINTER, ...(props.pointer || {}) }
    const fg: FeelGroup = { ...DEF_FEEL, ...(props.feel || {}) }
    const gg: GlowGroup = { ...DEF_GLOW, ...(props.glow || {}) }
    const mg: MagnifyGroup = { ...DEF_MAGNIFY, ...(props.magnify || {}) }
    const tg: TrailGroup = { ...DEF_TRAIL, ...(props.trail || {}) }
    const sg: PresenceGroup = { ...DEF_PRESENCE, ...(props.presence || {}) }
    const ag: AmbientGroup = { ...DEF_AMBIENT, ...(props.ambient || {}) }
    const { style } = props
    const wrapRef = useRef<HTMLDivElement>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const rt = RenderTarget.current()
    const isStatic = rt === RenderTarget.canvas || rt === RenderTarget.thumbnail || rt === RenderTarget.export
    const key = JSON.stringify({ ...p, style: undefined, pg, fg, gg, mg, tg, sg, ag })
    // The loop position survives prop changes, so changing a control never restarts it.
    const phaseRef = useRef(0)

    useEffect(() => {
        const wrap = wrapRef.current
        const canvas = canvasRef.current
        if (!wrap || !canvas) return
        const ctx = canvas.getContext("2d")
        if (!ctx) return
        const mm = (q: string) => typeof window !== "undefined" && !!window.matchMedia && window.matchMedia(q).matches
        const reduce = mm("(prefers-reduced-motion: reduce)")
        const touchOnly = mm("(hover: none)")
        const followOn = pg.mode === "follow"
        const pushOn = pg.mode === "push"
        const glowOn = !!gg.enabled
        const magOn = !!mg.enabled && mg.scale > 1.001
        const ringW = gg.shape === "stroke" ? Math.max(1, gg.strokeWidth) : 0
        const trailOn = !!tg.enabled && tg.duration > 0 && (glowOn || (magOn && tg.magnify))
        const tracking = (followOn || pushOn || glowOn || magOn) && !touchOnly
        const tau = Math.max(0, fg.followDelay) / 1000
        const ret = Math.max(16, fg.returnTime) / 1000
        const dur = Math.max(1, tg.duration)
        const tail = Math.max(0, Math.min(1, tg.tailFade / 100))
        let w = 1
        let h = 1
        let band: BandInfo | null = null
        let maps: FxMaps | null = null
        let raf = 0
        let last = 0
        let visible = true
        const pos = { x: 0, y: 0 }
        const off = { x: 0, y: 0 }
        let fol = 0
        let pres = 0
        let presIn = 0
        let amb = 1
        let seg = 0
        let hasHead = false
        const raw = { x: 0, y: 0, inside: false, lastMove: -1e9 }
        const sm = { x: 0, y: 0, t: 0, init: false }
        const queue: { x: number; y: number; t: number }[] = []
        type TP = { x: number; y: number; t: number; seg: number }
        let trail: TP[] = []
        let lastPath: TP | null = null

        const home = () => startPoint(w, h, p)
        // Fill the gap between successive smoothed positions so fast swipes stay one continuous trail.
        const addPoint = (x: number, y: number, t: number) => {
            if (!trailOn) return
            const sp = Math.max(2, tg.width * 0.12)
            if (lastPath && lastPath.seg === seg) {
                const dx = x - lastPath.x
                const dy = y - lastPath.y
                const L = Math.sqrt(dx * dx + dy * dy)
                if (L < sp) return
                const n = Math.ceil(L / sp)
                const a = lastPath
                for (let s = 1; s <= n; s++) {
                    const f = s / n
                    trail.push({ x: a.x + dx * f, y: a.y + dy * f, t: a.t + (t - a.t) * f, seg })
                }
            } else trail.push({ x, y, t, seg })
            lastPath = trail[trail.length - 1]
            if (trail.length > 4000) trail = trail.slice(trail.length - 4000)
        }
        // One smoothed cursor path drives position, glow, magnification and the trail.
        const advance = (tx: number, ty: number, t: number) => {
            if (!sm.init) {
                sm.x = tx
                sm.y = ty
                sm.t = t
                sm.init = true
                hasHead = true
                seg++
                lastPath = null
                addPoint(tx, ty, t)
                return
            }
            const dts = Math.max(0, (t - sm.t) / 1000)
            const k = tau <= 0 ? 1 : 1 - Math.exp(-dts / tau)
            sm.x += (tx - sm.x) * k
            sm.y += (ty - sm.y) * k
            sm.t = t
            addPoint(sm.x, sm.y, t)
        }

        const draw = () => {
            const th = phaseRef.current * Math.PI * 2
            const dx = Math.cos(th) * (p.drift / 100) * w
            const dy = Math.sin(th * 2) * (p.drift / 100) * 0.75 * h
            const fx: FxFrame | null = maps
                ? {
                      maps,
                      glowOn,
                      glowColor: gg.color,
                      glowAlpha: Math.max(0, Math.min(1, gg.opacity / 100)),
                      magScale: magOn ? mg.scale : 1,
                      haze: glowOn && hasHead && pres > 0.002 ? { x: sm.x, y: sm.y, r: gg.radius, soft: gg.softness / 100, a: 0.16 * (gg.opacity / 100) * pres, ring: ringW } : null,
                  }
                : null
            drawCluster(ctx, w, h, p, { phase: phaseRef.current, cx: pos.x + dx, cy: pos.y + dy }, band, fx)
        }
        const resize = () => {
            // offsetWidth ignores CSS transforms (Framer preview scales the page)
            w = Math.max(1, wrap.offsetWidth)
            h = Math.max(1, wrap.offsetHeight)
            const dpr = Math.min(2, window.devicePixelRatio || 1)
            canvas.width = Math.round(w * dpr)
            canvas.height = Math.round(h * dpr)
            canvas.style.width = w + "px"
            canvas.style.height = h + "px"
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            band = p.band ? computeBand(w, h, p) : null
            maps = tracking && !isStatic && !reduce ? makeMaps(w, h, p.cellSize) : null
            const s = home()
            pos.x = s.x + off.x
            pos.y = s.y + off.y
            draw()
        }
        const ro = new ResizeObserver(resize)
        ro.observe(wrap)
        resize()
        // Reduced motion and the Framer canvas: one still frame at the starting position.
        if (isStatic || reduce) return () => ro.disconnect()

        const onMove = (ev: PointerEvent) => {
            if (ev.pointerType === "touch") return
            const r = wrap.getBoundingClientRect()
            const inside = ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom
            const sx = r.width ? w / r.width : 1
            const sy = r.height ? h / r.height : 1
            const now = performance.now()
            if (inside) {
                const co = (ev as any).getCoalescedEvents ? (ev as any).getCoalescedEvents() : null
                const evs: PointerEvent[] = co && co.length ? co : [ev]
                for (const e of evs) {
                    const ts = typeof e.timeStamp === "number" && Math.abs(now - e.timeStamp) < 1000 ? e.timeStamp : now
                    queue.push({ x: (e.clientX - r.left) * sx, y: (e.clientY - r.top) * sy, t: ts })
                }
                raw.lastMove = now
            } else if (raw.inside) sm.init = false
            raw.x = (ev.clientX - r.left) * sx
            raw.y = (ev.clientY - r.top) * sy
            raw.inside = inside
        }
        const onLeave = () => {
            raw.inside = false
            sm.init = false
        }
        // Touch devices: no tracking, just the ambient loop at the starting position.
        if (tracking) {
            window.addEventListener("pointermove", onMove, { passive: true })
            document.documentElement.addEventListener("pointerleave", onLeave)
            window.addEventListener("blur", onLeave)
        }
        const io = new IntersectionObserver((entries) => {
            visible = entries[0] ? entries[0].isIntersecting : true
        })
        io.observe(wrap)

        const ramp = (v: number, target: number, dt: number, upMs: number, downMs: number) => {
            if (target > v) return upMs <= 0 ? target : Math.min(target, v + (dt * 1000) / upMs)
            if (target < v) return downMs <= 0 ? target : Math.max(target, v - (dt * 1000) / downMs)
            return v
        }

        const loop = (now: number) => {
            raf = requestAnimationFrame(loop)
            if (!visible) {
                last = now
                return
            }
            if (now - last < 16) return
            const dt = last ? Math.min(0.1, (now - last) / 1000) : 0.016
            last = now
            const t = performance.now()

            // smoothed cursor path: every pointer sample, then glide toward the last one
            for (let q = 0; q < queue.length; q++) advance(queue[q].x, queue[q].y, queue[q].t)
            queue.length = 0
            if (raw.inside && sm.init) advance(raw.x, raw.y, t)

            // entry, pause and exit
            const moving = t - raw.lastMove < 140
            const target = raw.inside && (sg.onStop === "stay" || moving) ? 1 : 0
            pres = ramp(pres, target, dt, sg.fadeIn, sg.fadeOut)
            presIn = ramp(presIn, raw.inside ? 1 : 0, dt, sg.fadeIn, sg.fadeOut)

            // ambient loop keeps running; its speed eases toward the hover speed
            const ambTarget = raw.inside ? Math.max(0, ag.hoverSpeed) / 100 : 1
            amb += (ambTarget - amb) * (1 - Math.exp(-dt / 0.5))
            phaseRef.current = (phaseRef.current + (dt * p.speed * amb) / Math.max(4, p.loopSeconds)) % 1

            // whole pattern follows: offset toward the smoothed cursor, capped at the max travel
            const hm = home()
            if (followOn && raw.inside && sm.init) {
                let ox = sm.x - hm.x
                let oy = sm.y - hm.y
                const L = Math.sqrt(ox * ox + oy * oy)
                const D = Math.max(0, pg.followDistance)
                if (L > D && L > 0) {
                    ox *= D / L
                    oy *= D / L
                }
                fol = sg.fadeIn <= 0 ? 1 : Math.min(1, fol + (dt * 1000) / sg.fadeIn)
                off.x = ox * fol
                off.y = oy * fol
            } else {
                fol = 0
                const kr = Math.exp(-dt / ret)
                off.x *= kr
                off.y *= kr
            }
            const c = clampToBounds(hm.x + off.x, hm.y + off.y, w, h, p)
            pos.x = c.x
            pos.y = c.y

            if (maps) {
                // nearby dots move away, then settle back over the return time
                const kd = Math.exp(-dt / ret)
                const n = maps.dx.length
                let any = false
                for (let k = 0; k < n; k++) {
                    maps.dx[k] *= kd
                    maps.dy[k] *= kd
                    if (!any && (maps.dx[k] > 0.05 || maps.dx[k] < -0.05 || maps.dy[k] > 0.05 || maps.dy[k] < -0.05)) any = true
                }
                if (pushOn && hasHead && presIn > 0.002) {
                    stampPush(maps, sm.x, sm.y, pg.pushRadius, Math.max(0, Math.min(1, pg.pushFalloff / 100)), pg.pushDistance * presIn)
                    any = true
                }
                maps.pushing = any

                // glow and magnification: the head plus the trail behind it
                maps.g.fill(0)
                maps.m.fill(0)
                let start = 0
                while (start < trail.length && t - trail[start].t > dur) start++
                if (start) trail = trail.slice(start)
                let active = false
                if (hasHead && pres > 0.002) {
                    if (glowOn) stamp(maps, maps.g, sm.x, sm.y, gg.radius, gg.softness / 100, pres, ringW)
                    if (magOn) stamp(maps, maps.m, sm.x, sm.y, mg.radius, mg.softness / 100, pres)
                    if (trailOn) {
                        for (let k = 0; k < trail.length; k++) {
                            const pt = trail[k]
                            const a = (t - pt.t) / dur
                            if (a >= 1) continue
                            const inten = Math.pow(1 - a, 2 * tail) * pres
                            const r = (tg.width / 2) * (1 - 0.5 * tail * a)
                            if (glowOn) stamp(maps, maps.g, pt.x, pt.y, r, gg.softness / 100, inten, ringW ? Math.min(ringW, r) : 0)
                            if (magOn && tg.magnify) stamp(maps, maps.m, pt.x, pt.y, Math.min(r, mg.radius), mg.softness / 100, inten)
                        }
                    }
                    active = true
                }
                maps.active = active
            }
            draw()
        }
        raf = requestAnimationFrame(loop)

        return () => {
            cancelAnimationFrame(raf)
            ro.disconnect()
            io.disconnect()
            window.removeEventListener("pointermove", onMove)
            window.removeEventListener("blur", onLeave)
            document.documentElement.removeEventListener("pointerleave", onLeave)
        }
    }, [isStatic, key])

    return (
        <div ref={wrapRef} aria-hidden="true" style={{ position: "relative", width: "100%", height: "100%", minHeight: 100, overflow: "hidden", pointerEvents: "none", ...style }}>
            <canvas ref={canvasRef} style={{ position: "absolute", top: 0, left: 0, display: "block" }} />
        </div>
    )
}

const pct = (title: string, def: number, max = 100) => ({ type: ControlType.Number, title, min: 0, max, step: 1, unit: "%", defaultValue: def })
const px = (title: string, def: number, min: number, max: number, hidden?: (v: any) => boolean) => ({ type: ControlType.Number, title, min, max, step: 1, unit: "px", defaultValue: def, hidden })
const ms = (title: string, def: number, max: number, hidden?: (v: any) => boolean) => ({ type: ControlType.Number, title, min: 0, max, step: 10, unit: "ms", defaultValue: def, hidden })
const pc = (title: string, def: number, hidden?: (v: any) => boolean) => ({ type: ControlType.Number, title, min: 0, max: 100, step: 1, unit: "%", defaultValue: def, hidden })

