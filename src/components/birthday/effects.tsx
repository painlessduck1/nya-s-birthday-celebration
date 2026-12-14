import { useEffect, useRef, useState, type ReactNode } from "react";

export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) { setInView(true); io.disconnect(); }
    }, { threshold: 0.05, rootMargin: "0px 0px -5% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${inView ? "in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

// Confetti palette from the reference page (pink, yellow, violet, cyan, white, red).
const CONFETTI = [
  "oklch(0.688 0.22 0.5)",
  "oklch(0.945 0.144 102.8)",
  "oklch(0.579 0.247 288.2)",
  "oklch(0.844 0.146 209.3)",
  "oklch(1 0 0)",
  "oklch(0.637 0.249 20.7)",
];

/** Twinkling white sparkles (positions are seeded so server and client agree). */
export function Sparkles({ count = 35, seed = 7 }: { count?: number; seed?: number }) {
  const r = seeded(seed);
  const items = Array.from({ length: count }, (_, i) => ({ i, l: r() * 100, t: r() * 100, d: r() * 3 }));
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((s) => (
        <span key={s.i} className="sparkle" style={{ left: `${s.l}%`, top: `${s.t}%`, animationDelay: `${s.d}s` }} />
      ))}
    </div>
  );
}

/** Four drifting balloons in pink, purple, yellow and red. */
export function Balloons() {
  const items = [
    { c: "oklch(0.725 0.175 349.8)", cls: "left-8 top-20", d: 0 },
    { c: "oklch(0.722 0.177 305.5)", cls: "right-10 top-28", d: 1 },
    { c: "oklch(0.905 0.166 98.1)", cls: "bottom-16 left-1/4", d: 2 },
    { c: "oklch(0.711 0.166 22.2)", cls: "bottom-20 right-1/4", d: 0.5 },
  ];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((b, i) => (
        <div key={i} className={`balloon ${b.cls}`} style={{ ["--b" as string]: b.c, animationDelay: `${b.d}s` }} />
      ))}
    </div>
  );
}

/** Emoji hearts that float up the screen, one every 350ms. */
export function FloatingHearts() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = ref.current;
    if (!box || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const faces = ["❤️", "💖", "💕", "💗", "💘"];
    const id = window.setInterval(() => {
      if (document.hidden) return;
      const h = document.createElement("div");
      h.className = "heart";
      h.textContent = faces[Math.floor(Math.random() * faces.length)] ?? "💖";
      h.style.left = `${Math.random() * 100}%`;
      h.style.fontSize = `${18 + Math.random() * 28}px`;
      h.style.animationDuration = `${4 + Math.random() * 4}s`;
      box.appendChild(h);
      window.setTimeout(() => h.remove(), 8000);
    }, 350);
    return () => { window.clearInterval(id); box.replaceChildren(); };
  }, []);
  return <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden" />;
}

/** Confetti: `fire` bursts from a point, `rain` showers down from the top of the screen. */
export function useConfetti() {
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number }[]>([]);
  const [rains, setRains] = useState<{ id: number; pieces: { left: number; color: string; delay: number; dur: number }[] }[]>([]);
  const fire = (x: number, y: number) => {
    const id = Date.now() + Math.random();
    setBursts((b) => [...b, { id, x, y }]);
    setTimeout(() => setBursts((b) => b.filter((p) => p.id !== id)), 1400);
  };
  const rain = (amount = 100) => {
    const id = Date.now() + Math.random();
    const pieces = Array.from({ length: amount }, () => ({
      left: Math.random() * 100,
      color: CONFETTI[Math.floor(Math.random() * CONFETTI.length)] ?? CONFETTI[0]!,
      delay: Math.random() * 1.2,
      dur: 2 + Math.random() * 2.5,
    }));
    setRains((r) => [...r, { id, pieces }]);
    setTimeout(() => setRains((r) => r.filter((p) => p.id !== id)), 6000);
  };
  const layer = (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {bursts.map((b) => {
        const r = seeded(Math.floor(b.id) % 9999);
        return Array.from({ length: 26 }, (_, i) => {
          const a = r() * Math.PI * 2, d = 60 + r() * 160;
          return (
            <span key={`${b.id}-${i}`} className="absolute rounded-sm"
              style={{ left: b.x, top: b.y, width: 6 + r() * 6, height: 8 + r() * 8, background: CONFETTI[i % CONFETTI.length],
                animation: `burst 1.3s cubic-bezier(.1,.7,.3,1) forwards`,
                ["--x" as string]: `${Math.cos(a) * d}px`, ["--y" as string]: `${Math.sin(a) * d + 80}px`,
                ["--r" as string]: `${r() * 720}deg` }} />
          );
        });
      })}
      {rains.map((g) => g.pieces.map((p, i) => (
        <span key={`${g.id}-${i}`} className="absolute -top-5 h-4 w-2.5"
          style={{ left: `${p.left}%`, background: p.color, animation: `confetti-fall ${p.dur}s linear ${p.delay}s forwards` }} />
      )))}
    </div>
  );
  return { fire, rain, layer };
}
