# YT Queue Chapters

A Manifest V3 Chrome extension that lets you queue individual YouTube video chapters for sequential playback.

## Features

- **Automatic Chapter Extraction** — Reads chapter titles and start timestamps directly from YouTube's internal page data (`MAIN` world bridge), even when the Chapters panel is closed, and calculates each chapter's end time and duration.
- **Add to Queue from Chapters Panel** — Hover any chapter in YouTube's **"In this video → Chapters"** panel and click the **Add to Queue** icon next to Share/Loop.
- **Right-Click Context Menu** — Right-click any YouTube chapter link (`&t=...`) and choose **Add chapter to queue** (matches the closest chapter, or falls back to the first chapter if no timestamp is present).
- **Sequential Playback** — Tracks `<video>` playback (`timeupdate`) while skipping ads, automatically jumping to the next queued chapter when the current one ends and pausing once the queue finishes.
- **Popup Queue Manager** — View the currently active chapter and queued chapters with start timestamps, reorder items via drag-and-drop, or remove items.

## Screenshots

### Extension Popup
![YT Queue Chapters Popup](screenshots/popup.png)

### YouTube Chapters Panel
![YouTube Chapters Panel](screenshots/chapters-panel.png)

## Installation (Developer Mode)

1. Clone or download this repository.
2. Open `chrome://extensions/` in Chrome.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select this project folder.
5. Open any YouTube video with chapters (`/watch?v=...`).

## Usage

1. **Queue a chapter** using either:
   - The **Add to Queue** button on hover inside YouTube's **In this video → Chapters** panel, or
   - Right-clicking a chapter timestamp link and selecting **Add chapter to queue**.
2. **Manage the queue** by clicking the **YT Queue Chapters** icon in Chrome's toolbar:
   - Drag and drop rows (`⋮⋮`) to reorder the queue.
   - Click `✕` to remove a chapter from the queue.
