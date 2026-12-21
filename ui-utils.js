function createQueueIcon() {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 -960 960 960");
    svg.setAttribute("width", "20");
    svg.setAttribute("height", "20");
    svg.setAttribute("fill", "currentColor");

    // Material Symbols: playlist_add (from fonts.google.com/icons)
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute(
        "d",
        "M120-320v-80h320v80H120Zm0-160v-80h480v80H120Zm0-160v-80h480v80H120Zm520 480v-160H480v-80h160v-160h80v160h160v80H720v160h-80Z"
    );
    svg.appendChild(path);
    return svg;
}

function injectQueueButton(row, onAddChapter) {
    if (row.dataset.ytqcInjected) return;
    row.dataset.ytqcInjected = "true";

    const btn = document.createElement("button");
    btn.className = "ytqc-row-queue-btn";
    btn.title = "Add chapter to queue";
    btn.appendChild(createQueueIcon());

    btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();

        const linkUrl = row.querySelector("a#endpoint")?.href;
        if (linkUrl) {
            onAddChapter(linkUrl);
        }
    });

    // Place it next to YouTube's Share/Loop buttons if found, otherwise at the end of the row
    const actionContainer =
        row.querySelector("#share-button, #menu, #action-buttons") ||
        row.querySelector("ytd-button-renderer, ytd-toggle-button-renderer, yt-button-view-model")?.parentElement;
    if (actionContainer) {
        actionContainer.appendChild(btn);
    } else {
        row.appendChild(btn);
    }
}

function setupChapterButtons(onAddChapter) {
    const scan = () => {
        document
            .querySelectorAll("ytd-macro-markers-list-item-renderer")
            .forEach((row) => injectQueueButton(row, onAddChapter));
    };

    const observer = new MutationObserver(scan);
    observer.observe(document.body, { childList: true, subtree: true });
    scan();
}