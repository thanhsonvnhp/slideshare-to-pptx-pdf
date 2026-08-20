async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

async function probeMeta(tabId) {
  try {
    const res = await chrome.tabs.sendMessage(tabId, { type: "SSDL_GET_META" });
    return res || null;
  } catch {
    return null;
  }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

(async () => {
  const metaEl = document.getElementById("meta");
  const dlBtn = document.getElementById("dl");
  const openBtn = document.getElementById("open");
  const statusEl = document.getElementById("status");
  const radios = [...document.querySelectorAll('input[name="fmt"]')];
  const labPptx = document.getElementById("lab-pptx");
  const labPdf = document.getElementById("lab-pdf");

  function applyFormat(fmt) {
    dlBtn.textContent = fmt === "pdf" ? "Lưu PDF" : "Lưu PPTX";
    for (const r of radios) r.checked = r.value === fmt;
    labPptx.classList.toggle("active", fmt === "pptx");
    labPdf.classList.toggle("active", fmt === "pdf");
    chrome.storage.local.set({ ssdl_format: fmt });
  }

  const stored = await chrome.storage.local.get({ ssdl_format: "pptx" });
  let fmt = stored.ssdl_format || "pptx";
  applyFormat(fmt);
  radios.forEach((r) => r.addEventListener("change", () => applyFormat(r.value)));

  const tab = await getActiveTab();
  const isSlideUrl = tab?.url && /slideshare\.net\/slideshow\//.test(tab.url);

  if (!tab || !/^https:\/\/www\.slideshare\.net\//.test(tab.url)) {
    metaEl.innerHTML = `<span class="err">Hãy mở trang slideshow SlideShare trước.</span>`;
    dlBtn.disabled = true;
    openBtn.style.display = "block";
    openBtn.onclick = () => chrome.tabs.create({ url: "https://www.slideshare.net/slideshow/kinh-nghiem-trien-khai-k8s-tai-stringee-mr-tran-tienpdf/260593438" });
    return;
  }

  let meta = null;
  try { meta = await probeMeta(tab.id); } catch {}

  if (meta && meta.totalSlides) {
    metaEl.innerHTML = `<b>${escapeHtml(meta.title || "(không có tiêu đề)")}</b><br/>${meta.totalSlides} trang · <code>${escapeHtml(meta.slug || "")}</code>`;
    dlBtn.disabled = false;
  } else if (isSlideUrl) {
    metaEl.innerHTML = `Đã nhận diện trang slideshow. Nếu chưa hiện thông tin, hãy <b>tải lại</b> trang rồi mở lại popup.`;
    dlBtn.disabled = false;
  } else {
    metaEl.innerHTML = `Trang này không phải slideshow. Hãy mở trang dạng <code>slideshare.net/slideshow/…</code>`;
    dlBtn.disabled = true;
  }

  dlBtn.addEventListener("click", async () => {
    const cur = document.querySelector('input[name="fmt"]:checked')?.value || "pptx";
    await chrome.storage.local.set({ ssdl_format: cur });
    dlBtn.disabled = true;
    statusEl.textContent = "Đang gửi lệnh lưu… tiến trình hiện trên trang.";
    statusEl.className = "hint ok";
    try {
      await chrome.tabs.sendMessage(tab.id, { type: "SSDL_DOWNLOAD", format: cur });
      window.close();
    } catch {
      statusEl.textContent = "Không kết nối được tới trang. Hãy tải lại trang SlideShare rồi thử lại.";
      statusEl.className = "hint err";
      dlBtn.disabled = false;
    }
  });
})();
