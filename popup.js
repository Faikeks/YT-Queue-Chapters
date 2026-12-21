function formatTime(totalSeconds) {
  if (totalSeconds == null || !Number.isFinite(totalSeconds) || totalSeconds < 0) {
    return "--:--";
  }
  const sec = Math.floor(totalSeconds);
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const pad = (n) => String(n).padStart(2, "0");

  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

async function sendToActiveTab(message) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) throw new Error("No active tab");
  return chrome.tabs.sendMessage(tab.id, message);
}

let draggedIndex = null;

function renderQueue({ activeChapter, queue }) {
  const activeEl = document.getElementById("active-chapter");
  const statusEl = document.getElementById("status");
  const listEl = document.getElementById("queue-list");

  if (activeChapter) {
    activeEl.textContent = `Current: ${formatTime(activeChapter.startTime)} — ${activeChapter.title}`;
    activeEl.hidden = false;
  } else {
    activeEl.hidden = true;
  }

  listEl.innerHTML = "";

  if (!queue || queue.length === 0) {
    statusEl.textContent = "Queue is empty.";
    statusEl.hidden = false;
    return;
  }

  statusEl.hidden = true;

  queue.forEach((chapter, index) => {
    const li = document.createElement("li");
    li.className = "queue-item";
    li.draggable = true;

    li.addEventListener("dragstart", (e) => {
      draggedIndex = index;
      li.classList.add("dragging");
      e.dataTransfer.effectAllowed = "move";
    });

    li.addEventListener("dragend", () => {
      draggedIndex = null;
      li.classList.remove("dragging");
      listEl.querySelectorAll(".drag-over").forEach((el) => el.classList.remove("drag-over"));
    });

    li.addEventListener("dragover", (e) => {
      e.preventDefault();
      if (draggedIndex !== null && draggedIndex !== index) {
        li.classList.add("drag-over");
      }
    });

    li.addEventListener("dragleave", () => {
      li.classList.remove("drag-over");
    });

    li.addEventListener("drop", async (e) => {
      e.preventDefault();
      li.classList.remove("drag-over");
      if (draggedIndex === null || draggedIndex === index) return;

      const fromIndex = draggedIndex;
      draggedIndex = null;

      const updated = await sendToActiveTab({
        type: "MOVE_IN_QUEUE",
        fromIndex,
        toIndex: index,
      });
      renderQueue(updated);
    });

    const handleSpan = document.createElement("span");
    handleSpan.className = "drag-handle";
    handleSpan.textContent = "⋮⋮";

    const timeSpan = document.createElement("span");
    timeSpan.className = "queue-time";
    timeSpan.textContent = formatTime(chapter.startTime);

    const titleSpan = document.createElement("span");
    titleSpan.className = "queue-title";
    titleSpan.textContent = chapter.title;
    titleSpan.title = chapter.title;

    const delBtn = document.createElement("button");
    delBtn.textContent = "✕";
    delBtn.addEventListener("click", async () => {
      const updated = await sendToActiveTab({
        type: "REMOVE_FROM_QUEUE",
        index,
      });
      renderQueue(updated);
    });

    li.append(handleSpan, timeSpan, titleSpan, delBtn);
    listEl.appendChild(li);
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  try {
    const state = await sendToActiveTab({ type: "GET_QUEUE" });
    renderQueue(state);
  } catch {
    document.getElementById("status").textContent =
      "Open a YouTube video (or refresh the tab) to view the queue.";
  }
});
