chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type === "SSDL_FETCH_IMAGE") {
    (async () => {
      const url = msg.url;
      try {
        const res = await fetch(url, { credentials: "omit" });
        if (!res.ok) {
          sendResponse({ ok: false, status: res.status, url });
          return;
        }
        const blob = await res.blob();
        const reader = new FileReader();
        reader.onloadend = () => {
          sendResponse({ ok: true, dataUrl: reader.result, contentType: blob.type || "image/jpeg", url });
        };
        reader.onerror = () => sendResponse({ ok: false, error: "FileReader error", url });
        reader.readAsDataURL(blob);
      } catch (e) {
        sendResponse({ ok: false, error: String(e), url });
      }
    })();
    return true;
  }
  return false;
});
