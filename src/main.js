const STORAGE_KEYS = { savePath: "savePath" };

const $ = (id) => document.getElementById(id);

function sanitizeRelativePath(raw) {
    const s = (raw || "").trim() || "imgyank";
    const parts = s
        .replace(/\\/g, "/")
        .split("/")
        .map((p) => p.trim())
        .filter((p) => p && p !== "." && p !== "..");
    return parts.length ? parts.join("/") : "imgyank";
}

function extFromUrl(url) {
    if (url.startsWith("data:")) {
        const semi = url.indexOf(";");
        const head = semi > 5 ? url.slice(5, semi) : "";
        const sub = head.split("/")[1];
        if (sub === "png") return ".png";
        if (sub === "jpeg" || sub === "jpg") return ".jpg";
        if (sub === "gif") return ".gif";
        if (sub === "webp") return ".webp";
        return "";
    }
    try {
        const u = new URL(url);
        const m = u.pathname.match(/\.([a-z0-9]{1,8})$/i);
        return m ? `.${m[1].toLowerCase()}` : "";
    } catch {
        return "";
    }
}

function baseNameFromUrl(url, index) {
    if (url.startsWith("data:")) return `image-${index}`;
    try {
        const u = new URL(url);
        const seg = u.pathname.split("/").filter(Boolean).pop() || "";
        const safe = seg.replace(/[^a-zA-Z0-9._-]+/g, "_").slice(0, 120);
        if (safe) return safe;
    } catch {
        /* ignore */
    }
    return `image-${index}`;
}

function plannedDownloadFilename(savePath, queueIndex, url, sourceIndex) {
    const ext = extFromUrl(url) || ".bin";
    const base = baseNameFromUrl(url, sourceIndex);
    const hasExt = /\.[a-z0-9]{1,8}$/i.test(base);
    const fileName = hasExt ? base : `${base}${ext}`;
    return `${savePath}/${String(queueIndex + 1).padStart(4, "0")}-${fileName}`;
}

async function getActiveTab() {
    const tabs = await chrome.tabs.query({
        active: true,
        lastFocusedWindow: true,
    });
    return tabs[0] ?? null;
}

async function collectImagesFromTab(tabId) {
    const res = await chrome.tabs.sendMessage(tabId, {
        type: "COLLECT_IMGS",
    });
    if (!res?.ok || !Array.isArray(res.items)) {
        return { error: "No response from page." };
    }
    const items = res.items.filter((x) => x && typeof x.url === "string");
    return { items };
}

function setStatus(text) {
    $("status").textContent = text;
}

async function loadPrefs() {
    const data = await chrome.storage.sync.get([STORAGE_KEYS.savePath]);
    $("savePath").value = data[STORAGE_KEYS.savePath] ?? "imgyank";
}

async function savePrefs() {
    await chrome.storage.sync.set({
        [STORAGE_KEYS.savePath]: $("savePath").value,
    });
}

document.addEventListener("DOMContentLoaded", () => {
    loadPrefs().catch(() => {});

    $("yank").addEventListener("click", async () => {
        setStatus("…");
        await savePrefs().catch(() => {});

        const savePath = sanitizeRelativePath($("savePath").value);

        let tab;
        try {
            tab = await getActiveTab();
        } catch {
            setStatus("No active tab.");
            return;
        }
        if (!tab?.id) {
            setStatus("No active tab.");
            return;
        }

        let items;
        try {
            const out = await collectImagesFromTab(tab.id);
            if (out.error) {
                setStatus(out.error);
                return;
            }
            items = out.items;
        } catch {
            setStatus("Cannot read page (restricted URL or reload tab).");
            return;
        }

        if (items.length === 0) {
            setStatus("No images on page.");
            return;
        }

        let ok = 0;
        for (let i = 0; i < items.length; i++) {
            const { url, index } = items[i];
            const filename = plannedDownloadFilename(savePath, i, url, index);
            try {
                await chrome.downloads.download({
                    url,
                    filename,
                    conflictAction: "uniquify",
                });
                ok++;
            } catch (e) {
                console.error("download failed", url, e);
            }
        }

        setStatus(`Queued ${ok}/${items.length} download(s) → ${savePath}/`);
    });
});