chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: "add-chapter-to-queue",
        title: "Add chapter to queue",
        contexts: ["link"],
        documentUrlPatterns: ["https://www.youtube.com/*"],
    });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId !== "add-chapter-to-queue" || !tab?.id) return;

    chrome.tabs.sendMessage(tab.id, {
        type: "QUEUE_FROM_LINK",
        linkUrl: info.linkUrl,
    });
});