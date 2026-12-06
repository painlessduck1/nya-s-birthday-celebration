import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Particles } from "@/components/birthday/effects";
import { BalloonGame, CinematicOutro, Finale, Gallery, Hero, MusicToggle, Reasons } from "@/components/birthday/sections";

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
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-20 top-1/4 h-80 w-80 rounded-full bg-rose/40 blur-3xl" style={{ animation: "blob 18s ease-in-out infinite" }} />
        <div className="absolute -right-20 top-1/2 h-96 w-96 rounded-full bg-lavender/40 blur-3xl" style={{ animation: "blob 22s ease-in-out -6s infinite" }} />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-peach/50 blur-3xl" style={{ animation: "blob 20s ease-in-out -12s infinite" }} />
        <Particles count={24} seed={13} />
      </div>
      <MusicToggle />
      <Hero />
      <Reasons />
      <Gallery />
      <BalloonGame onVideoEnd={() => setOutroOpen(true)} />
      <Finale />
      <CinematicOutro open={outroOpen} onClose={() => setOutroOpen(false)} />
    </main>
  );
}
