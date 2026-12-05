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
