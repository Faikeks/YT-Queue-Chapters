(() => {

  let latestNavData = null;

  function getText(obj) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    if (obj.simpleText) return obj.simpleText;
    if (Array.isArray(obj.runs)) {
      return obj.runs.map((r) => r.text || "").join("");
    }
    return "";
  }

  function parseTimestamp(text) {
    if (!text) return null;
    const parts = text.trim().split(":").map(Number);
    if (parts.some(Number.isNaN) || parts.length === 0 || parts.length > 3) {
      return null;
    }
    return parts.reduce((acc, val) => acc * 60 + val, 0);
  }


  function sendPageData() {
    const ytdApp = document.querySelector("ytd-app");
    const data =
      latestNavData ||
      ytdApp?.data?.response ||
      ytdApp?.data ||
      window.ytInitialData;


    const hasData = Boolean(window.ytInitialData || ytdApp?.data);
    const chapters = data ? findChapters(data) : [];


    window.postMessage(
      {
        source: "ytqc-main",
        type: "YT_Chapters",
        chapters,
        ytSections: data ? Object.keys(data) : [],
        url: window.location.href,
      },
      "*"
    );
  }

  function findChapters(root) {
    const chapters = []
    const seen = new Set();

    function walk(node, depth = 0) {
      if (!node || typeof node !== "object" || depth > 25) return;


      //check for chapters in players
      if (node?.chapterRenderer) {
        const renderer = node.chapterRenderer
        const title = getText(renderer.title)
        const startTime = typeof renderer.timeRangeStartMillis === "number"
          ? Math.floor(renderer.timeRangeStartMillis / 1000)
          : null;

        if (title && startTime !== null && !seen.has(startTime)) {
          seen.add(startTime);
          chapters.push({ title, startTime });
        }
        return;
      }

      if (node.macroMarkersListItemRenderer) {
        const item = node.macroMarkersListItemRenderer;
        const title = getText(item.title).trim();
        const startTime = parseTimestamp(getText(item.timeDescription));

        if (title && startTime !== null && !seen.has(startTime)) {
          seen.add(startTime);
          chapters.push({ title, startTime });
        }
        return;
      }

      if (Array.isArray(node)) {
        for (const el of node) walk(el, depth + 1);
      } else {
        for (const key of Object.keys(node)) {
          walk(node[key], depth + 1);
        }
      }
    }

    walk(root);
    return chapters;

  }

  // Respond when content.js asks for data.
  window.addEventListener("message", (event) => {
    if (event.source !== window) return;
    if (event.data?.source === "ytqc-isolated" && event.data?.type === "REQUEST_YT_DATA") {
      sendPageData();
    }
  });



  // Also send on initial load and after YouTube finishes SPA navigation.
  window.addEventListener("yt-navigate-finish", (event) => {
    const navData = event?.detail?.response?.response;
    if (navData) {
      latestNavData = navData;
    }
    sendPageData();
  });
  sendPageData();
})();
