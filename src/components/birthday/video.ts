const YT_ID = /^[a-zA-Z0-9_-]{11}$/;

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

  return `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`;
}
