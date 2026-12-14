import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Balloons, FloatingHearts, Sparkles } from "@/components/birthday/effects";
import { BalloonGame, CinematicOutro, Finale, Gallery, Hero, IntroShow, LastCard, MusicToggle, Reasons } from "@/components/birthday/sections";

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
  // The opening show (public/intro) covers the page until the candle is blown out. It starts open so the very first
  // paint is the show, never the page. Add ?intro=0 to the address to skip it while editing.
  const [introRun, setIntroRun] = useState(0);
  const [introOpen, setIntroOpen] = useState(true);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("intro") === "0") {
      setIntroOpen(false);
      setRevealed(true);
    }
  }, []);

  // After the opening show, phones get the desktop layout (zoomed out to fit). The show itself stays
  // phone-sized. Smaller number = bigger text; remove this block to go back to the phone layout.
  useEffect(() => {
    const meta = document.querySelector('meta[name="viewport"]');
    if (!revealed || !meta) return;
    const before = meta.getAttribute("content") ?? "width=device-width, initial-scale=1";
    if (window.screen.width < 1024) meta.setAttribute("content", "width=1024");
    return () => meta.setAttribute("content", before);
  }, [revealed]);

  const replay = () => {
    window.scrollTo({ top: 0 });
    setRevealed(false);
    setIntroRun((n) => n + 1);
    setIntroOpen(true);
  };

  return (
    <main className="relative isolate overflow-x-hidden text-foreground">
      {/* Backdrop: blush gradient, balloons, floating hearts and sparkles (sits behind every section). */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-20" style={{ background: "var(--gradient-sky)" }} />
      <div aria-hidden className="pointer-events-none fixed inset-0">
        <Balloons />
        <FloatingHearts />
        <Sparkles count={35} seed={13} />
      </div>
      <MusicToggle active={revealed} />
      {/* The key restarts the hero's entrance animation the moment the opening show fades away. */}
      <Hero key={revealed ? "hero-live" : "hero-waiting"} />
      <Reasons />
      <Gallery />
      <BalloonGame onVideoEnd={() => setOutroOpen(true)} />
      {/* The page fades into deep plum for the last two sections. */}
      <div className="relative text-foreground">
        <div aria-hidden className="absolute inset-0 -z-10" style={{ background: "var(--gradient-night)" }} />
        <LastCard />
        <Finale onReplay={replay} />
      </div>
      <CinematicOutro open={outroOpen} onClose={() => setOutroOpen(false)} />
      {introOpen && <IntroShow key={introRun} onReveal={() => setRevealed(true)} onClosed={() => setIntroOpen(false)} />}
    </main>
  );
}
