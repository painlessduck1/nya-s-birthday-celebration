/** Turns "/music/a.mp3" or "music/a.mp3" into a URL that works under any base path (e.g. GitHub Pages /repo/). */
export function asset(path: string): string {
  if (!path || /^(https?:)?\/\//.test(path) || path.startsWith("data:")) return path;
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;
}
