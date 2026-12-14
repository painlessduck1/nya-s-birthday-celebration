import { useSyncExternalStore } from "react";
import { birthday } from "@/content/birthday";
import { asset } from "./asset";

// Background music rules:
//  - plays the whole time the page is open (starts on the first tap if the browser blocks autoplay)
//  - stops only when the visitor presses the music button (and stays stopped until they press it again)
//  - pauses while any video is playing, then resumes afterwards (unless manually stopped)
//  - stays quiet while the opening show (public/intro) is on screen (the show plays the birthday song),
//    then starts by itself when the page is revealed

let audio: HTMLAudioElement | null = null;
let manualOff = false;
let videoPlaying = false;
let introPlaying = false;
let started = false;
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((l) => l());

function player() {
  return (audio ??= Object.assign(new Audio(asset(birthday.musicSrc)), { loop: true, volume: 0.5 }));
}

function sync() {
  if (typeof window === "undefined" || !birthday.musicSrc || !started) return;
  const audio = player();
  if (manualOff || videoPlaying || introPlaying) {
    audio.pause();
  } else {
    void audio.play().catch(() => armFirstTap());
  }
}

let armed = false;
function armFirstTap() {
  if (armed) return;
  armed = true;
  const go = () => {
    armed = false;
    ["pointerdown", "touchend", "keydown", "click"].forEach((t) => window.removeEventListener(t, go));
    sync();
  };
  ["pointerdown", "touchend", "keydown", "click"].forEach((t) => window.addEventListener(t, go, { once: true }));
}

/**
 * Call from inside a tap while the opening show is on screen. Browsers (iPhone especially) only let a song
 * start by itself later if it was first touched during a tap, so this plays it silently for an instant.
 */
export function unlockMusic() {
  if (typeof window === "undefined" || !birthday.musicSrc || !introPlaying) return;
  const a = player();
  a.muted = true;
  a.play().catch(() => {});
  a.pause();
  a.muted = false;
}

/** Call once on page load. */
export function startMusic() {
  if (started) return;
  started = true;
  sync();
}

/** The round music button. */
export function toggleMusic() {
  manualOff = !manualOff;
  sync();
  notify();
}

/** Videos call this when they start/stop so the song steps aside. */
export function setVideoPlaying(value: boolean) {
  if (videoPlaying === value) return;
  videoPlaying = value;
  sync();
}

/** The opening show calls this while it is on screen (it carries its own copy of the song). */
export function setIntroPlaying(value: boolean) {
  if (introPlaying === value) return;
  introPlaying = value;
  sync();
}

export function useMusicOn(): boolean {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => listeners.delete(cb); },
    () => !manualOff,
    () => true,
  );
}
