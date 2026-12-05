import { createFileRoute } from "@tanstack/react-router";
import { BalloonGame, Finale, Gallery, Hero, MusicToggle, Reasons, VideoSection } from "@/components/birthday/sections";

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
  return (
    <main className="overflow-x-hidden text-foreground">
      <MusicToggle />
      <Hero />
      <Reasons />
      <Gallery />
      <BalloonGame />
      <VideoSection />
      <Finale />
    </main>
  );
}
