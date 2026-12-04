const RenderTarget={current:()=> 'preview',canvas:'canvas',thumbnail:'thumbnail',export:'export'};
import * as React from "react"

/**
 * Hero headline with a middle line that slides between phrases.
 * The first phrase shows on the canvas and for reduced motion.
 *
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight auto
 */
export default function RotatingHeadline(props) {
    const { before = "I design", words = "digital products", after = "for complex worlds.", fontSize = 92, minScale = 0.72, color = "#CBFF30", interval = 1.9, style } = props
    const list = (Array.isArray(words) ? words : String(words || "").split(/\n|,/)).map((w) => String(w).trim()).filter(Boolean)
    const phrases = list.length ? list : ["digital products"]
    const [i, setI] = React.useState(0)
    const [scale, setScale] = React.useState(1)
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
            for (const c of Array.from(m.children)) widest = Math.max(widest, (c as HTMLElement).offsetWidth)
            const avail = el.offsetWidth
            setScale(widest > avail && widest > 0 ? Math.max(minScale, avail / widest) : 1)
        }
        fit()
        const ro = new ResizeObserver(fit)
        ro.observe(el)
        const fonts = (document as any).fonts
        if (fonts && fonts.ready) fonts.ready.then(fit)
        return () => ro.disconnect()
    }, [before, after, fontSize, minScale, phrases.join("|")])

    // Animate the incoming phrase only after React has committed the new text.
    // Avoid competing fill-forwards animations on the same span.
    const transitionRef = React.useRef<Animation | null>(null)
    const firstRenderRef = React.useRef(true)
    React.useLayoutEffect(() => {
        if (firstRenderRef.current) { firstRenderRef.current = false; return }
        if (isCanvas || typeof window === "undefined") return
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
        const el = word.current
        if (!el) return
        transitionRef.current?.cancel()
        const animation = el.animate(
            [{ transform: "translateY(105%)", opacity: 0 }, { transform: "translateY(0)", opacity: 1 }],
            { duration: 420, easing: "cubic-bezier(0.16,1,0.3,1)" }
        )
        transitionRef.current = animation
        return () => animation.cancel()
    }, [i, isCanvas])

    React.useEffect(() => {
        if (isCanvas || phrases.length < 2) return
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
        let live = true
        let exit: Animation | null = null
        const timer = window.setInterval(() => {
            const el = word.current
            if (!el) return
            exit?.cancel()
            exit = el.animate(
                [{ transform: "translateY(0)", opacity: 1 }, { transform: "translateY(-105%)", opacity: 0 }],
                { duration: 240, easing: "cubic-bezier(0.7,0,0.84,0)", fill: "forwards" }
            )
            exit.onfinish = () => {
                if (!live) return
                exit?.cancel()
                exit = null
                setI(v => (v + 1) % phrases.length)
            }
        }, Math.max(1, interval) * 1000)
        return () => {
            live = false
            window.clearInterval(timer)
            exit?.cancel()
        }
    }, [isCanvas, interval, phrases.join("|")])

    const fs = fontSize * scale
    const type: React.CSSProperties = { fontFamily: "Geist, sans-serif", fontWeight: 600, fontSize: fs, lineHeight: 0.98, letterSpacing: "-0.055em", color }
    const line: React.CSSProperties = { display: "block", overflow: "hidden", paddingBottom: "0.1em", marginBottom: "-0.1em" }
    return (
        <div ref={wrap} style={{ position: "relative", width: "100%", ...style }}>
            <h1 aria-label={before + " " + phrases[0] + " " + after} style={{ ...type, margin: 0 }}>
                <span aria-hidden="true" style={line}>{before}</span>
                <span aria-hidden="true" style={line}><span ref={word} style={{ display: "inline-block", whiteSpace: "normal" }}>{phrases[i % phrases.length]}</span></span>
                <span aria-hidden="true" style={line}>{after}</span>
            </h1>
            <div ref={measure} aria-hidden="true" style={{ position: "absolute", visibility: "hidden", pointerEvents: "none", top: 0, left: 0, whiteSpace: "nowrap", ...type, fontSize }}>
                {[before, after, ...phrases].map((t, k) => <span key={k} style={{ display: "block", width: "max-content" }}>{t}</span>)}
            </div>
        </div>
    )
}

