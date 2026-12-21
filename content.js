(() => {

  let currentChapters = [];
  let chapterQueue = [];
  let activeChapter = null;



  function handleChapterEnd(video) {
    const next = chapterQueue.shift();
    if (next) {
      activeChapter = next;
      video.currentTime = next.startTime;
      console.log("[YT Queue Chapters] Playing next:", next.title);
    } else {
      activeChapter = null;
      video.pause();
      console.log("[YT Queue Chapters] Queue finished.");
    }
  }

  window.addEventListener("message", (event) => {
    // Only accept messages from the current window and our MAIN-world script.
    if (event.source !== window) return;
    if (event.data?.source !== "ytqc-main") return;
    if (event.data?.type === "YT_Chapters") {
      currentChapters = processChapters(event.data.chapters);
      activeChapter = null;
      chapterQueue = [];
      setupPlayheadTracker(() => activeChapter, handleChapterEnd);
      console.log("[YT Queue Chapters] Chapters:", currentChapters);
    }
  });

  function queueChapterFromLink(linkUrl) {
    const chapter = findClosestChapter(linkUrl, currentChapters);
    if (!chapter) return;

    const video = getVideoElement();
    if (!activeChapter && video) {
      activeChapter = getChapterAtTime(video.currentTime, currentChapters);
    }

    chapterQueue.push(chapter);
    setupPlayheadTracker(() => activeChapter, handleChapterEnd);
    console.log("[YT Queue Chapters] Added to queue:", chapter.title, chapterQueue);
  }



  setupChapterButtons(queueChapterFromLink);


  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === "QUEUE_FROM_LINK") {
      queueChapterFromLink(message.linkUrl);
      return;
    }

    if (message?.type === "GET_QUEUE") {
      sendResponse({ activeChapter, queue: chapterQueue });
      return;
    }

    if (message?.type === "REMOVE_FROM_QUEUE") {
      chapterQueue.splice(message.index, 1);
      sendResponse({ activeChapter, queue: chapterQueue });
      return;
    }

    if (message?.type === "MOVE_IN_QUEUE") {
      const { fromIndex, toIndex } = message;
      if (
        fromIndex >= 0 &&
        fromIndex < chapterQueue.length &&
        toIndex >= 0 &&
        toIndex < chapterQueue.length
      ) {
        const [item] = chapterQueue.splice(fromIndex, 1);
        chapterQueue.splice(toIndex, 0, item);
      }
      sendResponse({ activeChapter, queue: chapterQueue });
    }

  });

  //Add Queue Actions 



  // Inject page-bridge.js into the page's MAIN world.
  const script = document.createElement("script");
  script.src = chrome.runtime.getURL("page-bridge.js");
  script.onload = () => script.remove();
  (document.head || document.documentElement).appendChild(script);
})();
