(function () {
    chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
        if (msg?.type !== "COLLECT_IMGS") return;
        const items = Array.from(document.querySelectorAll("img")).map((img, index) => ({
            url: img.currentSrc || img.src,
            index,
        }));
        sendResponse({ ok: true, items });
        return true;
    });
})();