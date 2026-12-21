/**
 * Sort chapters ascending by startTime and compute endTime and duration for each.
 */
function processChapters(chapters) {
  if (!chapters || chapters.length === 0) return [];

  const sorted = [...chapters].sort((a, b) => a.startTime - b.startTime);
  const video = document.querySelector("video.html5-main-video");
  const adPlaying = Boolean(document.querySelector("#movie_player.ad-showing"));
  const videoDuration =
    !adPlaying && video && Number.isFinite(video.duration) ? video.duration : null;

  return sorted.map((ch, index) => {
    const next = sorted[index + 1];
    const endTime =
      next ? next.startTime : videoDuration !== null && videoDuration > ch.startTime ? videoDuration : null;
    const duration = endTime !== null ? endTime - ch.startTime : null;

    return {
      ...ch,
      endTime,
      duration,
    };
  });
}

/**
 * Match a YouTube link's `&t=` timestamp to the closest chapter in `chapters`.
 * Falls back to the first chapter if the link has no timestamp.
 */
function findClosestChapter(linkUrl, chapters) {
  if (!chapters || chapters.length === 0) return null;

  const url = new URL(linkUrl);
  const tParam = url.searchParams.get("t");
  const targetTime = tParam ? parseInt(tParam, 10) : NaN;

  if (Number.isNaN(targetTime)) {
    return chapters[0];
  }

  return chapters.reduce((closest, ch) => {
    const diff = Math.abs(ch.startTime - targetTime);
    const closestDiff = Math.abs(closest.startTime - targetTime);
    return diff < closestDiff ? ch : closest;
  });
}

function getChapterAtTime(time, chapters) {
  if (!chapters || chapters.length === 0) return null;
  return (
    chapters.find(
      (ch) => time >= ch.startTime && (ch.endTime === null || time < ch.endTime)
    ) || null
  );
}
