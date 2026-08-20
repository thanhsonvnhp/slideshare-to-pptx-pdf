(() => {
  const SSDL_KEY = "ssdl_state";

  function extractFromNextData() {
    try {
      const el = document.getElementById("__NEXT_DATA__");
      if (!el) return null;
      const j = JSON.parse(el.textContent);
      const s = j?.props?.pageProps?.slideshow;
      if (!s) return null;
      const slides = s.slides?.[0];
      if (!slides) return null;
      return {
        title: s.title || s.strippedTitle || document.title,
        totalSlides: s.totalSlides || 0,
        imageLocation: slides.imageLocation,
        slug: slides.title,
        host: slides.host || "https://image.slidesharecdn.com",
        extension: s.extension || "pdf",
        slideDimensions: s.slideDimensions || { width: 1440, height: 810 },
      };
    } catch { return null; }
  }

  function extractFromDom() {
    const imgs = [...document.querySelectorAll('img[src*="slidesharecdn.com"]')];
    const urls = imgs.map((img) => img.currentSrc || img.src).filter((u) => /slidesharecdn\.com.*\d+-\d+\.(jpg|webp)/.test(u));
    if (urls.length === 0) return null;
    let filtered = urls;
    try {
      const nd = extractFromNextData();
      if (nd && nd.imageLocation && nd.slug) {
        filtered = urls.filter((u) => u.includes(nd.imageLocation) && u.includes(nd.slug));
        if (filtered.length === 0) filtered = urls;
      }
    } catch {}
    const first = filtered[0];
    const m = first.match(/(https:\/\/image\.slidesharecdn\.com)\/([^/]+)\/[^/]+\/([^/]+)-\d+-\d+\.(jpg|webp)/);
    if (!m) return null;
    const host = m[1];
    const imageLocation = m[2];
    const slug = m[3];
    const pages = new Set();
    for (const u of filtered) {
      const pm = u.match(/-(\d+)-\d+\.(jpg|webp)(?:\?|$)/);
      if (pm) pages.add(parseInt(pm[1], 10));
    }
    const total = pages.size > 0 ? Math.max(...pages) : filtered.length;
    try {
      const nd2 = extractFromNextData();
      if (nd2 && nd2.totalSlides > 0 && total > nd2.totalSlides) {
        return {
          title: nd2.title || document.title.replace(/\s*-\s*SlideShare\s*$/i, "").trim() || slug,
          totalSlides: nd2.totalSlides,
          imageLocation: nd2.imageLocation,
          slug: nd2.slug,
          host: nd2.host,
          extension: nd2.extension,
          slideDimensions: nd2.slideDimensions,
        };
      }
    } catch {}
    return {
      title: document.title.replace(/\s*-\s*SlideShare\s*$/i, "").trim() || slug,
      totalSlides: total,
      imageLocation,
      slug,
      host,
      extension: "pdf",
      slideDimensions: { width: 1440, height: 810 },
    };
  }

  function getMeta() {
    return extractFromNextData() || extractFromDom();
  }

  function buildImageUrl(meta, index, preferHighRes = true) {
    const n = index + 1;
    if (preferHighRes) return `${meta.host}/${meta.imageLocation}/75/${meta.slug}-${n}-2048.jpg`;
    return `${meta.host}/${meta.imageLocation}/85/${meta.slug}-${n}-320.jpg`;
  }

  function sanitizeFilename(s, ext) {
    let t = s.replace(/[\\/:*?"<>|]/g, " ").replace(/\s+/g, " ").trim();
    if (!t) t = "slideshare";
    if (t.length > 120) t = t.slice(0, 120).trim();
    return t + (ext || ".pptx");
  }

  function showToast(msg, ms = 4000) {
    let el = document.getElementById("ssdl-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "ssdl-toast";
      document.documentElement.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("ssdl-show");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("ssdl-show"), ms);
  }

  function ensureProgress() {
    let wrap = document.getElementById("ssdl-progress");
    if (wrap) return wrap;
    wrap = document.createElement("div");
    wrap.id = "ssdl-progress";
    wrap.innerHTML = `
      <button id="ssdl-progress-close" aria-label="Đóng">×</button>
      <p id="ssdl-progress-title">Đang lưu…</p>
      <div id="ssdl-progress-bar"><div id="ssdl-progress-fill"></div></div>
      <p id="ssdl-progress-text">0 / 0</p>
    `;
    document.documentElement.appendChild(wrap);
    wrap.querySelector("#ssdl-progress-close").addEventListener("click", () => wrap.classList.remove("ssdl-open"));
    return wrap;
  }

  function setProgress(current, total, label) {
    const wrap = ensureProgress();
    wrap.classList.add("ssdl-open");
    wrap.querySelector("#ssdl-progress-title").textContent = label || "Đang lưu…";
    wrap.querySelector("#ssdl-progress-text").textContent = `${current} / ${total}`;
    const pct = total ? (current / total) * 100 : 0;
    wrap.querySelector("#ssdl-progress-fill").style.width = `${pct}%`;
    if (current >= total) setTimeout(() => wrap.classList.remove("ssdl-open"), 2500);
  }

  function downloadDataUrl(dataUrl, filename) {
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = filename;
    document.documentElement.appendChild(a);
    a.click();
    setTimeout(() => a.remove(), 1000);
  }

  async function fetchImageAsDataUrl(url) {
    const bgFetch = (u) => new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({ type: "SSDL_FETCH_IMAGE", url: u }, (res) => {
        if (chrome.runtime.lastError) return reject(new Error(chrome.runtime.lastError.message));
        if (!res) return reject(new Error("no response from background"));
        if (!res.ok) return reject(new Error(`HTTP ${res.status || "?"} ${res.error || ""}`.trim()));
        resolve(res.dataUrl);
      });
    });
    const toCanvasData = (dataUrl) => new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        try { resolve({ dataUrl: canvas.toDataURL("image/jpeg", 0.92), w: canvas.width, h: canvas.height }); }
        catch (e) { reject(e); }
      };
      img.onerror = () => reject(new Error("img decode failed"));
      img.src = dataUrl;
    });
    const raw = await bgFetch(url);
    return toCanvasData(raw);
  }

  async function downloadWithFormat(format) {
    let fmt = (format || "").toLowerCase();
    if (!fmt) {
      fmt = await new Promise((resolve) => {
        try { chrome.storage.local.get({ ssdl_format: "pptx" }, (v) => resolve((v.ssdl_format || "pptx").toLowerCase())); }
        catch { resolve("pptx"); }
      });
    }
    if (fmt !== "pdf" && fmt !== "pptx") fmt = "pptx";

    const meta = getMeta();
    if (!meta || !meta.imageLocation || !meta.slug) {
      showToast("Không nhận diện được tài liệu trên trang này. Hãy mở trang slideshow cụ thể.", 5000);
      return;
    }
    const total = meta.totalSlides || 0;
    if (total <= 0 || total > 500) {
      showToast("Số trang không hợp lệ: " + total);
      return;
    }

    const btn = document.getElementById("ssdl-float-btn");
    if (btn) { btn.disabled = true; btn.dataset.busy = "1"; }

    const title = meta.title;
    ensureProgress();
    setProgress(0, total, `Đang lưu "${title.slice(0, 60)}"`);

    const images = [];
    let failed = 0;

    for (let i = 0; i < total; i++) {
      const high = buildImageUrl(meta, i, true);
      const low = buildImageUrl(meta, i, false);
      try {
        let data;
        try {
          data = await fetchImageAsDataUrl(high);
        } catch {
          try {
            data = await fetchImageAsDataUrl(low);
          } catch {
            const webp = high.replace(/\.jpg$/, ".webp");
            data = await fetchImageAsDataUrl(webp);
          }
        }
        images.push(data);
      } catch {
        failed++;
      }
      setProgress(i + 1, total, "Đang lưu…");
      await new Promise((r) => setTimeout(r, 30));
    }

    if (images.length === 0) {
      showToast("Không tải được tài liệu. Vui lòng thử lại sau.", 6000);
      if (btn) { btn.disabled = false; delete btn.dataset.busy; }
      ensureProgress().classList.remove("ssdl-open");
      return;
    }
    if (failed > 0) {
      const expected = meta.totalSlides;
      const actualMax = (() => {
        try {
          const nd = extractFromNextData();
          if (nd && nd.totalSlides) return nd.totalSlides;
        } catch {}
        return expected;
      })();
      if (images.length >= actualMax && failed <= 2) {
        // Treat as non-fatal: DOM count inflated by recommended slides, NEXT_DATA is truthy.
        // Fall through to build file with images.length pages.
      } else {
        showToast(`Thiếu ${failed}/${total} trang, không thể tạo file đầy đủ. Vui lòng thử lại.`, 6000);
        if (btn) { btn.disabled = false; delete btn.dataset.busy; }
        ensureProgress().classList.remove("ssdl-open");
        return;
      }
    }

    try {
      if (fmt === "pdf") {
        const { jsPDF } = window.jspdf || {};
        if (!jsPDF) throw new Error("jsPDF chưa sẵn sàng");
        const first = images[0];
        const orientation = first.w >= first.h ? "landscape" : "portrait";
        const doc = new jsPDF({ orientation, unit: "px", format: [first.w, first.h], compress: true });
        for (let i = 0; i < images.length; i++) {
          const img = images[i];
          if (i > 0) doc.addPage([img.w, img.h], img.w >= img.h ? "landscape" : "portrait");
          doc.addImage(img.dataUrl, "JPEG", 0, 0, img.w, img.h, undefined, "FAST");
        }
        const filename = sanitizeFilename(title, ".pdf");
        doc.save(filename);
        showToast(`Đã lưu ${images.length} trang → ${filename}`, 5000);
      } else {
        const PptxGenJS = window.PptxGenJS || window.pptxgen || globalThis.PptxGenJS;
        if (!PptxGenJS) throw new Error("PptxGenJS chưa sẵn sàng (bundle chưa load). Hãy reload extension + reload trang.");
        const pptx = new PptxGenJS();
        pptx.author = "SlideShare Downloader";
        pptx.title = title;
        pptx.subject = title;
        pptx.layout = "LAYOUT_WIDE";
        for (let i = 0; i < images.length; i++) {
          const img = images[i];
          const slide = pptx.addSlide();
          slide.background = { fill: "FFFFFF" };
          slide.addImage({ data: img.dataUrl, x: 0, y: 0, w: "100%", h: "100%", sizing: { type: "cover", w: "100%", h: "100%" } });
        }
        const filename = sanitizeFilename(title, ".pptx");
        await pptx.writeFile({ fileName: filename });
        showToast(`Đã lưu ${images.length} trang → ${filename} (mỗi slide là ảnh, mở bằng PowerPoint để chỉnh sửa đè lên)`, 6000);
      }
      try { chrome.storage?.local?.set?.({ [SSDL_KEY]: { lastTitle: title, lastCount: images.length, at: Date.now() } }); } catch {}
    } catch (e) {
      console.error(e);
      showToast("Lỗi khi tạo file: " + (e.message || e), 6000);
    } finally {
      if (btn) { btn.disabled = false; delete btn.dataset.busy; }
    }
  }

  function mountButton() {
    if (document.getElementById("ssdl-float-btn")) return;
    const meta = getMeta();
    const looksLikeSlide = !!meta && meta.totalSlides > 0;
    if (!looksLikeSlide && !location.pathname.includes("/slideshow/") && !document.querySelector('[class*="VerticalSlide"]')) return;
    const btn = document.createElement("button");
    btn.id = "ssdl-float-btn";
    btn.type = "button";
    btn.setAttribute("aria-label", "Lưu PPTX");
    btn.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
      </svg>
      <span>Lưu PPTX</span>
    `;
    btn.addEventListener("click", () => downloadWithFormat());
    try {
      chrome.storage?.onChanged?.addListener((changes) => {
        if (changes.ssdl_format) {
          const fmt = (changes.ssdl_format.newValue || "pptx").toUpperCase();
          const span = btn.querySelector("span");
          if (span) span.textContent = `Lưu ${fmt}`;
          btn.setAttribute("aria-label", `Lưu ${fmt}`);
        }
      });
      chrome.storage?.local?.get?.({ ssdl_format: "pptx" }, (v) => {
        const fmt = (v.ssdl_format || "pptx").toUpperCase();
        const span = btn.querySelector("span");
        if (span) span.textContent = `Lưu ${fmt}`;
      });
    } catch {}
    document.documentElement.appendChild(btn);
  }

  mountButton();
  let lastHref = location.href;
  const obs = new MutationObserver(() => {
    if (location.href !== lastHref) {
      lastHref = location.href;
      setTimeout(mountButton, 800);
    }
  });
  obs.observe(document.documentElement, { childList: true, subtree: true });

  chrome.runtime?.onMessage?.addListener((msg, _sender, sendResponse) => {
    if (msg?.type === "SSDL_DOWNLOAD") { downloadWithFormat(msg.format); return false; }
    if (msg?.type === "SSDL_GET_META") { sendResponse(getMeta()); return true; }
    return false;
  });

  window.__SSDL__ = { getMeta, downloadWithFormat };
})();
