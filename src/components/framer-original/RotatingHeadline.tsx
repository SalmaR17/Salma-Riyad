import * as React from "react"
const RenderTarget = { current: () => "preview", canvas: "canvas", thumbnail: "thumbnail" };

/**
 * Hero headline with a middle line that slides between phrases.
 * The first phrase shows on the canvas and for reduced motion.
 * Ported from the Framer code component (per-line styles + styled ending).
 *
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */
function typography(value, family, weight, colour, italic = false): React.CSSProperties {
    return { fontFamily: (value?.family || family) + ", sans-serif", fontWeight: Number(value?.weight || weight), fontStyle: (value?.italic ?? italic) ? "italic" : "normal", color: value?.colour || colour }
}
export default function RotatingHeadline(props) {
    const { before = "I design", words = "digital products", after = "for complex worlds.", fontSize = 92, minScale = 0.72, color = "#CBFF30", interval = 1.9, style } = props
    const list = (Array.isArray(words) ? words : String(words || "").split(/\n|,/)).map((w) => String(w).trim()).filter(Boolean)
    const phrases = list.length ? list : ["digital products"]
    const first = typography(props.firstStyle, "Geist Mono", 400, color)
    const middle = typography(props.middleStyle, "Geist", 700, color)
    const last = typography(props.lastStyle, "Geist", 400, color)
    const accent = typography(props.accentStyle, "Geist", 400, "#FFFFFF", true)
    const ending = props.accentText ?? "design"
    const reveal = props.revealEnding && before.endsWith(props.revealEnding) ? props.revealEnding : ""
    const intro = reveal
        ? <>{before.slice(0, -reveal.length)}<span className="rh-reveal"><span className="rh-reveal-word">{reveal}</span></span></>
        : props.useAccent !== false && ending && before.endsWith(ending)
        ? <>{before.slice(0, -ending.length)}<span style={accent}>{ending}</span></> : before
    const styleFor = (phrase) => {
        const override = props.phraseStyles?.find(entry => entry.phrase === phrase)
        return override ? typography(override, String(middle.fontFamily).split(",")[0], middle.fontWeight, middle.color, middle.fontStyle === "italic") : middle
    }
    const [i, setI] = React.useState(0)
    const [scale, setScale] = React.useState(1)
    const [fits, setFits] = React.useState<number[]>([])
    const ls = props.letterSpacing ?? "-0.035em"
    const lastLs = props.lastLetterSpacing ?? "-0.01em"
    const wrap = React.useRef(null)
    const measure = React.useRef(null)
    const word = React.useRef(null)
    const isCanvas = RenderTarget.current() === RenderTarget.canvas || RenderTarget.current() === RenderTarget.thumbnail

    React.useEffect(() => {
        const el = wrap.current
        const m = measure.current
        if (!el || !m) return
        const fit = () => {
            let widest = 0
            const kids = Array.from(m.children) as HTMLElement[]
            const pool = props.fitMiddle ? kids.slice(0, 2) : kids
            for (const c of pool) widest = Math.max(widest, c.offsetWidth)
            const avail = el.offsetWidth
            const sc = widest > avail && widest > 0 ? Math.max(minScale, avail / widest) : 1
            setScale(sc)
            if (props.fitMiddle) setFits(kids.slice(2).map(c => c.offsetWidth * sc > avail ? avail / (c.offsetWidth * sc) : 1))
        }
        fit()
        const ro = new ResizeObserver(fit)
        ro.observe(el)
        const fonts = (document as any).fonts
        if (fonts && fonts.ready) fonts.ready.then(fit)
        return () => ro.disconnect()
    }, [before, after, fontSize, minScale, reveal, phrases.join("|"), ending, props.useAccent, props.fitMiddle, ls, lastLs, JSON.stringify([props.firstStyle, props.middleStyle, props.lastStyle, props.accentStyle, props.phraseStyles])])

    React.useEffect(() => {
        if (isCanvas || phrases.length < 2) return
        const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
        if (reduce) return
        let alive = true
        const t = setInterval(() => {
            const el = word.current
            if (!el || !el.animate) { setI((v) => (v + 1) % phrases.length); return }
            const out = el.animate([{ transform: "translateY(0)", opacity: 1 }, { transform: "translateY(-105%)", opacity: 0, offset: 0.35 }, { transform: "translateY(-105%)", opacity: 0 }], { duration: 240, easing: "cubic-bezier(0.7,0,0.84,0)", fill: "forwards" })
            out.onfinish = () => {
                if (!alive) return
                setI((v) => (v + 1) % phrases.length)
                requestAnimationFrame(() => {
                    const e2 = word.current
                    if (e2 && e2.animate) e2.animate([{ transform: "translateY(105%)", opacity: 0 }, { transform: "translateY(0)", opacity: 1, offset: 0.75 }, { transform: "translateY(0)", opacity: 1 }], { duration: 420, easing: "cubic-bezier(0.16,1,0.3,1)", fill: "forwards" })
                })
            }
        }, Math.max(1, interval) * 1000)
        return () => { alive = false; clearInterval(t) }
    }, [isCanvas, interval, phrases.join("|")])

    const fs = fontSize * scale
    const type: React.CSSProperties = { fontFamily: "Geist, sans-serif", fontWeight: 400, fontSize: fs, lineHeight: props.lineHeight ?? 1.12, letterSpacing: ls, color }
    const line: React.CSSProperties = { display: "block", overflow: "hidden", paddingBottom: "0.1em", marginBottom: "-0.1em" }
    return (
        <div ref={wrap} style={{ position: "relative", width: "100%", ...style }}>
            <h1 aria-label={before + " " + phrases[0] + " " + after} style={{ ...type, margin: 0 }}>
                <span aria-hidden="true" style={{ ...line, ...first }}>{intro}</span>
                <span aria-hidden="true" style={line}><span ref={word} style={{ ...styleFor(phrases[i % phrases.length]), display: "inline-block", whiteSpace: props.fitMiddle ? "nowrap" : "normal", ...(props.fitMiddle ? { fontSize: fs * (fits[i % phrases.length] ?? 1) } : {}) }}>{phrases[i % phrases.length]}</span></span>
                <span aria-hidden="true" style={{ ...line, ...last, letterSpacing: lastLs }}>{after}</span>
            </h1>
            <div ref={measure} aria-hidden="true" style={{ position: "absolute", visibility: "hidden", pointerEvents: "none", top: 0, left: 0, whiteSpace: "nowrap", ...type, fontSize }}>
                <span style={{ ...first, display: "block", width: "max-content" }}>{reveal ? before : intro}</span>
                <span style={{ ...last, letterSpacing: lastLs, display: "block", width: "max-content" }}>{after}</span>
                {phrases.map((t, k) => <span key={k} style={{ ...styleFor(t), display: "block", width: "max-content" }}>{t}</span>)}
            </div>
        </div>
    )
}
