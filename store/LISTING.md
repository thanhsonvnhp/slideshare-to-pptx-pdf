# Store Listing — SlideShare to PPTX & PDF

## Name
SlideShare to PPTX & PDF - Save Slides for Offline

## Short description (132 chars)
Save publicly visible SlideShare slides as editable PPTX or PDF for offline and personal use.

## Full description
Save the slides you can already see on SlideShare for offline reading.

On any public slideshow page (slideshare.net/slideshow/*), this extension reads the slideshow data already rendered in the page and the images your browser has loaded, then composes them into a single file on your device:

- Choose PPTX (editable, each slide is a full-bleed image you can annotate in PowerPoint or Google Slides) or PDF.
- One presentation at a time, with a progress indicator.
- Works only on slides that are publicly visible in your browser. Login-gated or hidden content is not available.

Permissions explained:
- Storage — remembers your chosen output format (PPTX/PDF).
- Host access to slideshare.net and image.slidesharecdn.com — only to fetch the slide images you already see, to build the file locally. No data is sent to the developer's servers.

Tip: For copyrighted material, keep the file for personal use and respect the owner's rights.

## Category
Productivity

## Screenshots to capture
1. Popup on a slideshow page showing "X slides · Save PPTX"
2. Floating Save button at bottom-right of the page
3. Progress bar while composing
4. Result opened in PowerPoint / Google Slides

## Privacy
- Does not collect, transmit, or sell personal data. No analytics, no tracking.
- Network requests only to slideshare.net / image.slidesharecdn.com to fetch visible slide images.
- Local storage only: chosen format and a small last-save record. See PRIVACY.md.

## Justification for host_permissions (for review notes)
Content script runs only on slideshare.net/slideshow/*. Host permissions to slideshare.net and image.slidesharecdn.com are required to fetch the slide images that are already visible in the tab via the background service worker (to bypass page CORS) and compose the file locally. No browsing history, no data exfiltration, no remote code.
