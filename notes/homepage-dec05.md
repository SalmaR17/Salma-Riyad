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

## Desktop pointer response and hero canvas origin · December 5

Compared the published Framer and Pages homepages in separate Chromium 143 sessions, 1440 × 1100, DPR 1. Each received the same nine trusted mouse coordinates relative to its canvas. The sweep started over the heading, crossed the graphic and ended below the actual canvas. An idle observation preceded each sweep. Instrumented the existing 2D context to count ordinary and magnified dots in each draw. Ambient dot counts varied during idle on both sites, with zero magnified dots. Magnification began while the pointer was over the heading, then faded to zero after exit on both.

| Live desktop observation | Framer | Published Pages |
|---|---:|---:|
| Draws observed during idle / sweep / after exit | 14 / 14 / 12 | 20 / 23 / 18 |
| First draw with enlarged dots after entry | 5 ms | 2 ms |
| Last enlarged / first ordinary-only draw after exit | 766 / 969 ms | 1053 / 1185 ms |
| Observed median time between canvas draws | 109 ms | 48 ms |

These are instrumented software-rendered samples. The actual entry-to-exit durations were 1795 and 1145 ms despite the same requested delays. The recorded drawing times verify input and fading, not production frame rate or exact return-time parity. A separate clock-controlled Pages idle/active pair had identical downsampled canvas pixels at all three pre-response samples and visible divergence 16 ms after entry. Its attempted exit landed inside the last canvas row, and Framer did not initialize reliably with its clock paused. Excluded those trials from return-time comparisons.

### Corrected canvas origin on QA

The Framer homepage places navigation and introduction inside the same hero, with its dot canvas covering both. Published Pages puts the navigation outside the hero, offsetting the canvas and its input coordinates. The QA homepage now renders the existing navigation inside its hero. Other routes still use their layout navigation.

| Viewport width | Original QA top / height | Corrected QA top / height | Live Framer top / height |
|---|---:|---:|---:|
| 1440 px | 80.5 / 819 px | 0 / 899 px | 0 / 897 px |
| 820 px | 70.5 / 647 px | 0 / 717 px | 0 / 688 px |
| 390 px | 70.5 / 676 px | 0 / 747 px | 0 / 754 px |

Verified the canvas origin and width at all three sizes. The heading and Work link retained their previous bounding rectangles on the QA build. The Work link passed hit testing at each size and every built page contains exactly one main navigation. Six Astro routes built. The existing motion test passed with six distinct visible phrases, one isolated blank sample, and 19 nonblack canvas samples on the 1440 × 899 candidate canvas. The remaining height differences imply a smaller residual coordinate mismatch. No guessed heights or animation constants were applied.

Repeated the nine-event mouse sweep on the corrected build. Magnified dots appeared on the first observed affected draw 4 ms after entry, peaked at 1509 dots, then reached zero 1237 ms after exit. All nine events were trusted. Local draw timing is diagnostic.

### Decision needed from Salma on the pointer reference

Read the current Framer editor desktop instance UAAAYKgMO and the published homepage module linked by salmariyad.framer.ai. The same instance ID has different settings. The editor matches the master handoff and repository for push distance / radius / falloff (126 / 145 / 100), glow off, magnification radius 125 and density 0.42. Production Framer uses 24 / 120 / 80, glow on, magnification radius 47 and density 0.71. The editor instance also confirms its top-left canvas origin. No editor or publication changes were made. The canvas origin correction is common to both sources.

Pause pointer tuning until Salma chooses the editor or published behavior as the motion reference. Recommendation: retain the editor values documented in the handoff. Live reference: https://salmariyad.framer.ai. Editor: https://framer.com/projects/BzB8TamqMpqjH6sFXgsS. Published module: https://framerusercontent.com/sites/26ikU6gpoVvYVdNANN3VdU/V4GKwy03xBgTip0ZkkOqBxUXAL_qgklhaUXvRkMHPU0.DFZVecoG.mjs.

Independent restart: compare rotating-line glyph visibility on both homepages against the December 4 reference, using identical transition-phase samples and a narrow screenshot crop. Distinguish deterministic animation-phase sampling from real frame cadence. The remaining height discrepancies, performance checks and Salma's review are open. Main remains at 7da3e23f0.

## Rotating headline visibility · December 5

Rechecked both December 4 recordings at 60 samples per second with the same chartreuse glyph mask. On the incorrect recording the six complete gaps lasted 717–733 ms. On the intended recording the four gaps lasted 83, 67, 67 and 67 ms. The cutoff for a nearly blank line was 0.5% of its median glyph count. The analysis excluded static colored pixels and the incomplete final gap of the incorrect recording.

Both published homepages serve “digital products” in their desktop and mobile HTML before JavaScript runs. In separate Chromium 143 sessions at 1440 × 900, the visible headline advanced at median intervals of 1.899 s on Pages and 1.900 s on Framer. Both used the same 240 ms upward exit and 420 ms upward entry from below, with the same transform endpoints and easing curves. The local QA build completed the full 14-phrase loop in order and restarted with “digital products.”

For an optical comparison, paused the actual browser animations during “service experiences” → “marketplaces” and captured the cropped middle line at 25 matched phase positions on each of Framer, Pages and QA. Each site retained over 1,000 bright lettering pixels at 220 ms into the exit, had at most two at 230 ms, had zero at 20 ms into the entry, and showed hundreds again at 30 ms. The screenshots verify the rendering at those positions. They do not measure elapsed time between the two animations.

The first ten unpaused transitions showed a median delay beyond the 240 ms exit of 177 ms on Framer, 114 ms on Pages, and 120 ms on local QA before the entry animation was created. Those delays are browser callback timings on a software-rendered host. Exact on-screen blank duration on a normal device is still unverified. Retained the original keyframes and phrase timing because both live implementations give the same phase results. Refer to [the measured pixel counts, raw handoff times and animation settings](./homepage-headline-evidence.json).

QA checks passed for all three phase captures, settled text, full local loop order, six-page Astro build and the repository motion regression (five visible phrases, zero consecutive blank samples, 18 nonblack canvas samples). Main's successful Pages deployment and browser audit remain runs 47426229845 and 47426625929. This QA checkpoint changes evidence only.

Restart for the morning handoff: keep pointer tuning paused for Salma's editor-versus-published reference decision. Run independent, paired mobile/tablet performance checks for first paint, layout shift, long tasks and media loading. Include outstanding canvas heights and the real-device optical gap in the homepage review request. Do not start a case-study phase or publish QA.
