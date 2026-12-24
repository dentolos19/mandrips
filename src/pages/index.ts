import { element } from "../lib/utils.js";

const e_video = element<HTMLVideoElement>("video");
const e_playback = element<HTMLButtonElement>("#playbackButton");

function refreshPlayback() {
  e_playback.textContent = e_video.paused ? "Play Video" : "Pause Video";
}

// The button only shows once there is a video to control.
function showPlayback() {
  refreshPlayback();
  e_playback.hidden = false;
}

if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
  e_video.autoplay = false;
  e_video.pause();
}

if (e_video.readyState >= HTMLMediaElement.HAVE_METADATA) showPlayback();
else e_video.addEventListener("loadedmetadata", showPlayback, { once: true });
e_video.addEventListener("play", refreshPlayback);
e_video.addEventListener("pause", refreshPlayback);
e_playback.addEventListener("click", () => {
  if (e_video.paused) e_video.play().catch(refreshPlayback);
  else e_video.pause();
});
