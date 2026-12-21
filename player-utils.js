/**
 * Return YouTube's main HTML5 <video> element if present on the page.
 */
function getVideoElement() {
  return document.querySelector("video.html5-main-video");
}

function isAdPlaying() {
  return Boolean(document.querySelector("#movie_player.ad-showing"));
}

/**
 * Attach a playhead listener to the video element that fires `onChapterEnd`
 * when playback reaches the end of the active queued chapter.
 */
function setupPlayheadTracker(getActiveChapter, onChapterEnd) {
  const video = getVideoElement();
  if (!video || video.dataset.ytqcTracked) return;
  video.dataset.ytqcTracked = "true";

  video.addEventListener("timeupdate", () => {
    if (isAdPlaying()) return;

    const active = getActiveChapter();
    if (!active) return;

    const endTime =
      active.endTime ??
      (Number.isFinite(video.duration) ? video.duration : null);
    if (endTime === null) return;

    if (video.currentTime >= endTime - 0.3) {
      onChapterEnd(video);
    }
  });
}
