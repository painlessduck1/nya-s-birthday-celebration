import { describe, expect, it } from "vitest";
import { toEmbedUrl } from "@/components/birthday/video";

describe("toEmbedUrl", () => {
  it("embeds an unlisted video pasted as a share link", () => {
    expect(toEmbedUrl("https://youtu.be/dQw4w9WgXcQ")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1&enablejsapi=1&playsinline=1",
    );
  });

  it("embeds a watch?v= link", () => {
    expect(toEmbedUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1&enablejsapi=1&playsinline=1",
    );
  });

  it("keeps an existing embed link working", () => {
    expect(toEmbedUrl("https://www.youtube.com/embed/dQw4w9WgXcQ")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1&enablejsapi=1&playsinline=1",
    );
  });

  it("converts shorts and live links", () => {
    expect(toEmbedUrl("https://www.youtube.com/shorts/dQw4w9WgXcQ")).toContain("/embed/dQw4w9WgXcQ");
    expect(toEmbedUrl("https://www.youtube.com/live/dQw4w9WgXcQ")).toContain("/embed/dQw4w9WgXcQ");
  });

  it("passes a non-YouTube embed through untouched", () => {
    expect(toEmbedUrl("https://player.vimeo.com/video/12345")).toBe("https://player.vimeo.com/video/12345");
  });

  it("returns nothing for an empty link", () => {
    expect(toEmbedUrl("   ")).toBe("");
  });
});
