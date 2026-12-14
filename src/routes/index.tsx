import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Balloons, FloatingHearts, Sparkles } from "@/components/birthday/effects";
import { BalloonGame, CinematicOutro, Finale, Gallery, Hero, MusicToggle, Reasons, WishCake } from "@/components/birthday/sections";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Happy Birthday, Nya 💖" },
      { name: "description", content: "A little birthday surprise made with love for Nya." },
      { property: "og:title", content: "Happy Birthday, Nya 💖" },
      { property: "og:description", content: "A little birthday surprise made with love for Nya." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [outroOpen, setOutroOpen] = useState(false);

  return (
    <main className="relative isolate overflow-x-hidden text-foreground">
      {/* Backdrop: blush gradient, balloons, floating hearts and sparkles (sits behind every section). */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-20" style={{ background: "var(--gradient-sky)" }} />
      <div aria-hidden className="pointer-events-none fixed inset-0">
        <Balloons />
        <FloatingHearts />
        <Sparkles count={35} seed={13} />
      </div>
      <MusicToggle />
      <Hero />
      <Reasons />
      <Gallery />
      <BalloonGame onVideoEnd={() => setOutroOpen(true)} />
      {/* The page fades into deep plum for the last two sections. */}
      <div className="night relative text-cinema-foreground">
        <div aria-hidden className="absolute inset-0 -z-10" style={{ background: "var(--gradient-night)" }} />
        <WishCake />
        <Finale />
      </div>
      <CinematicOutro open={outroOpen} onClose={() => setOutroOpen(false)} />
    </main>
  );
}
