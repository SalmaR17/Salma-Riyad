# Homepage verification · December 5, 2026

Status: Investigating. Salma's homepage review is pending. Main's last confirmed deployment is 7da3e23f0, workflow 47426229845. No production change.

1. Both December 4 MOVs were decoded. At 30 samples/sec the earlier 22.05.19 recording repeatedly lost the middle-line lettering for 0.70–0.74 s. The intended 22.08.50 recording showed about 0.07 s at four complete transitions spaced about 1.9 s apart. Cues are detected from bright chartreuse pixels within the rotating line.
2. Recovered a local browser using npm package @sparticuz/chromium@143.0.4. The system launcher points to a missing executable and the Playwright CDN returned 403. Both live URLs rendered their actual homepage in Chromium. Desktop viewport 1440 × 900. With fonts loaded both cycled repeatedly. In a ten-second per-frame DOM probe Pages changed through six phrases and Framer continued cycling. DOM text, opacity and clipping geometry alone cannot establish glyph visibility.
3. Recorded both via CDP JPEG screencast at 960 × 600 using the same scripted pointer path. Framer delivered 69 frames in 21.98 s (median spacing 332 ms), Pages 94 in 19.37 s (median 204 ms). Both showed mid-transition frames with empty middle-line pixels. These recordings undersample the 70 ms reference gap. Probes overlapped on a software-rendered host; elapsed pointer paths differed. Do not infer motion parity or relative smoothness from these captures.
4. Initial single-navigation desktop FCP/LCP observations in ms were 8900/8900 on Framer and 27492/27492 on Pages; a second pair gave 7052/7052 and 24304/24304. These proxy-loaded observations motivate a waterfall investigation. They do not establish a production benchmark. Existing scripts/home_motion_check.mjs samples every 500 ms and only fails after three consecutive blank samples. Its one canvas read establishes rendered pixels, not response to pointer movement.

Restart: collect serial, isolated paired cold-load network waterfalls, capture LCP element and resource timing and classify requests before proposing a performance fix. For headline parity use a lightweight frame probe without concurrent browsers and verify actual pixel visibility on a runner with reliable sub-70 ms capture. Measure idle/pointer/return separately with normalized coordinates. Tablet, phone, touch, full loop, stable high-cadence capture, and Salma's review remain pending. No case-study work until approval.

## Serial cold-load comparison, December 5

Four successful Chromium 143 desktop navigations, in Pages / Framer / Framer / Pages order. Each used a fresh browser process and context, disabled browser cache, 1440 × 900 viewport, same proxy, no pointer input, and 12 seconds of observation after DOMContentLoaded. All four returned HTTP 200 and rendered the homepage heading. CDP captured requests; Paint Timing and LargestContentfulPaint identified the hero span “for complex worlds.” as the largest painted element on all four.

| Site and trial | HTML first byte | First contentful / largest paint | Time after first byte |
|---|---:|---:|---:|
| Pages 1 | 6.302 s | 12.012 s | 5.710 s |
| Framer 1 | 6.969 s | 7.100 s | 0.131 s |
| Framer 2 | 4.825 s | 4.956 s | 0.131 s |
| Pages 2 | 5.183 s | 10.748 s | 5.565 s |

Pages' main CSS finished 6.462 s and 5.327 s after navigation. It then requested the Google Fonts CSS via the first-line @import in src/styles/global.css. Chromium classified this second stylesheet as render-blocking. The request took 5.522 s and 5.390 s, and first paint followed its completion by 27 ms and 30 ms. Framer embeds font-face declarations in the HTML and had zero resources classified as render-blocking. Pages initiated zero media requests before first paint in both loads. These are proxy lab results. Main already preconnects to both Google font hosts.

Decision: test removing the extra stylesheet round trip while preserving the original font assets, weights, unicode coverage and fallback behavior. No production modification: a faster paint alone cannot establish font fidelity. Next restart: use a local response override for Pages, compare original vs embedded font-face CSS at desktop, tablet and phone. Check the browser's actual font face, headline geometry before/after fonts settle, layout shifts, paint, and missing requests. If verified, commit on the QA branch then run the repository's build and motion tests. Pointer/return and high-cadence motion comparison and homepage review remain open.

## Font stylesheet experiment · December 5

Status: Implemented on the QA branch. Live site and visual approval remain pending.

Six serial cold Chromium 143 navigations of the deployed Pages homepage, one original and one candidate per viewport. Both arms intercepted the same compiled Pages stylesheet. The original kept the external import. The candidate embedded the CSS returned to Chromium by that import, including all 37 normal-weight and subset declarations. No font files changed. Times below measure first contentful paint after the first HTML byte. Both the proxy and stylesheet interception affect absolute timings. Each pair is a single observation.

| Viewport | Original → candidate first paint after first byte | Original → candidate observed layout shift sum | Settled last-line width × height |
|---|---:|---:|---:|
| 1440 × 900 | 9.786 → 0.109 s | 0.0018 → 0.0022 | 771.59 × 119.00 px |
| 820 × 1180 | 10.027 → 0.049 s | 0.0016 → 0.0016 | 369.03 × 57.00 px |
| 390 × 844 | 9.871 → 0.060 s | 0.0497 → 0.0497 | 304.02 × 47.00 px |

All six loads returned HTTP 200, with zero observed request failures. Chromium reported the custom Geist face for all 19 glyphs in the fixed last line. Both Latin font files matched the URLs in Framer. The phone showed a transient heading reflow before settling. Geometry measurements cover the fixed last line. Screen sizes were CSS viewports in desktop Chromium, without touch emulation.

Candidate build: six routes generated, all 37 font faces bundled and the remote CSS import absent. Unmodified scripts/home_motion_check.mjs passed against the built local homepage with five visible phrases, zero consecutive blank samples and 17 nonblack canvas samples at 1440 × 819 canvas resolution. Its 500 ms interval cannot resolve the intended reference transition.

Restart: compare phone first-paint and hydrated heading geometry with Framer using a touch-enabled context, then measure pointer/return and high-cadence headline pixels on equivalent isolated browser runs. Keep the candidate on qa/homepage-dec05 until the mobile reflow and homepage review. No production deployment.

## Touch-enabled phone headline · December 5

Status: Implemented and browser-tested on the QA branch. Live comparison used production main at 7da3e23f0 and the published Framer site. Each got an isolated cache-disabled Chromium 143 navigation with Pixel 7 emulation, 390 × 844 CSS pixels, DPR 2 and touch enabled. A per-frame text Range counted the rendered line fragments from startup through font settlement. The same probe was repeated on a local build of the candidate.

| At 390 px | Framer | Published Pages | QA candidate |
|---|---:|---:|---:|
| Initial fixed last line | 2 lines at 44 px | 2 lines at 44 px | 2 lines at 44 px |
| Heading container width | 346 px | 342 px | 346 px |
| Settled heading font size | 36.6843 px | 36.2602 px | 36.6843 px |
| Settled last-line x, y | 22, 273.41 px | 24, 273.56 px | 22, 273.41 px |
| Settled last-line width × height | 307.55 × 48 px | 304.02 × 47 px | 307.55 × 48 px |

The live Framer Introduction rule sets its responsive horizontal padding to 22 px. The GitHub shell's phone rule used 24 px, reducing the available width used by RotatingHeadline's fit calculation. Applied the measured inset only to the dark homepage intro. The initial wrap also appeared in the source, so no animation or font-fit timing was changed. When the single-line state appeared varied with font loading and hydration. This test asserts geometry, not timing parity or physical device performance.

Verification: six Astro routes built. The phone candidate matched the complete settled Framer Range rectangle and computed font size. Browser regression checks compared inset with the rule enabled and disabled at 320, 390, 700, 701, 820, 1199, 1200 and 1440 px, plus the 390 px light draft. Only the dark homepage at widths up to 700 px changed in these checks. The unmodified homepage motion test passed on the build with four visible phrases, zero consecutive blank samples and 17 nonblack canvas samples. No production deployment.

Restart: compare idle, pointer entry over hero text, displacement, exit and return on both live desktop homepages. Run identical normalized pointer paths sequentially, record the actual event and capture timestamps, and distinguish ambient changes from cursor response using an idle control. High-cadence headline pixel verification, remaining performance checks and Salma's homepage review are still open.
