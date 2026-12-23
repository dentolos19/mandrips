import { element } from "../utils.js";

const e_video = element<HTMLVideoElement>("video");

if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
  e_video.autoplay = false;
  e_video.pause();
}
