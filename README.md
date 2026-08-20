# SlideShare to PPTX & PDF - Save Slides for Offline

Save publicly visible SlideShare slides as editable PPTX or PDF for offline and personal use.

## What it does
- On any `slideshare.net/slideshow/*` page, reads the slideshow metadata already rendered in the page (`__NEXT_DATA__`) and collects the images that are publicly visible in your browser.
- Downloads those visible slide images via the extension's `host_permissions` fetch (bypasses page CORS via background service worker) and composes them into a PPTX (`PptxGenJS`) or PDF (`jsPDF`).
- One presentation per click, with a progress bar. No background scraping, no bulk crawling.

## Permissions (minimal)
- `storage` — remembers your last chosen format (PPTX/PDF).
- `host_permissions` only `slideshare.net` + `image.slidesharecdn.com` — to fetch the slide images you already see. No `<all_urls>`, no `downloads`, no broad access.
- Content script runs only on `slideshare.net/slideshow/*`.

## Limitations
- Only what your browser can already see can be saved. Login-gated or hidden slides are not available.
- The output is image-based: each slide is a full-bleed image. Open in PowerPoint/Google Slides to add notes or shapes on top — original vector text is not extracted.

## Install (development)
1. `chrome://extensions` → Developer mode → Load unpacked → select this folder.
2. Open a slideshow, e.g. `slideshare.net/slideshow/...` → click Save PPTX/PDF from the popup or the floating button.

## Publish checklist
- Update `manifest.json` version, fill store listing from `store/` (title, short/full description, screenshots).
- `npm run zip` if you have a build step, otherwise zip this folder excluding `tmp_*.html`/`tmp_*.json`.
- In the developer dashboard: set single purpose ("Save visible SlideShare slides for offline use"), justify `host_permissions`, and paste the privacy policy URL.

## Privacy
No data is collected or transmitted off-device except fetching slide images from SlideShare's CDN to build the file locally. See `PRIVACY.md` and `store/PRIVACY_POLICY.md`.
