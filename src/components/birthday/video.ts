const YT_ID = /^[a-zA-Z0-9_-]{11}$/;

export interface YouTubePlayer {
  destroy: () => void;
  pauseVideo: () => void;
  playVideo: () => void;
  getCurrentTime?: () => number;
  getDuration?: () => number;
}

interface YouTubeApi {
  PlayerState: { ENDED: number; PLAYING: number; PAUSED: number };
  Player: new (
    element: HTMLIFrameElement,
    options: { events: { onStateChange: (event: { data: number }) => void } },
  ) => YouTubePlayer;
}

declare global {
  interface Window {
    YT?: YouTubeApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<YouTubeApi> | null = null;

/** Loads YouTube's player API so the surprise can begin exactly when the film ends. */
export function loadYouTubeApi(): Promise<YouTubeApi> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (apiPromise) return apiPromise;

  apiPromise = new Promise((resolve, reject) => {
    const previousReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previousReady?.();
      if (window.YT) resolve(window.YT);
      else reject(new Error("YouTube player API did not initialize"));
    };

    if (!document.getElementById("youtube-iframe-api")) {
      const script = document.createElement("script");
      script.id = "youtube-iframe-api";
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.onerror = () => reject(new Error("YouTube player API could not load"));
      document.head.appendChild(script);
    }
  });

  return apiPromise;
}

/**
 * Accepts any YouTube link form (watch?v=, youtu.be/, /shorts/, /live/, /embed/)
 * or a bare video id and returns a privacy-mode embed URL. Anything else
 * (e.g. a Vimeo embed) is returned unchanged.
 */
export function toEmbedUrl(url: string): string {
  const raw = (url || "").trim();
  if (!raw) return "";

  let id = "";
  try {
    const u = new URL(raw.match(/^https?:\/\//) ? raw : `https://${raw}`);
    const host = u.hostname.replace(/^www\./, "").toLowerCase();
    const parts = u.pathname.split("/").filter(Boolean);

    if (host === "youtu.be") {
      id = parts[0] ?? "";
    } else if (host === "youtube.com" || host === "youtube-nocookie.com" || host === "m.youtube.com") {
      if (u.pathname === "/watch") id = u.searchParams.get("v") ?? "";
      else if (["embed", "shorts", "live", "v"].includes(parts[0] ?? "")) id = parts[1] ?? "";
    }
  } catch {
    // not a URL — may still be a bare video id
  }

  if (!id && YT_ID.test(raw)) id = raw;
  if (!id || !YT_ID.test(id)) return raw;

  return `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&enablejsapi=1&playsinline=1`;
}
