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

const COLORS = ["var(--rose)", "var(--peach)", "var(--lavender)", "var(--gold)"];

export function Particles({ count = 28, seed = 7 }: { count?: number; seed?: number }) {
  const r = seeded(seed);
  const items = Array.from({ length: count }, (_, i) => ({
    i, left: r() * 100, size: 4 + r() * 14, dur: 12 + r() * 16, delay: -r() * 25,
    dx: (r() - 0.5) * 120, o: 0.35 + r() * 0.5, color: COLORS[i % 4],
  }));
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((p) => (
        <span key={p.i} className="absolute -bottom-8 rounded-full"
          style={{ left: `${p.left}%`, width: p.size, height: p.size, background: p.color,
            boxShadow: `0 0 ${p.size * 2}px ${p.color}`, filter: "blur(.5px)",
            animation: `drift ${p.dur}s linear ${p.delay}s infinite`,
            ["--dx" as string]: `${p.dx}px`, ["--o" as string]: p.o }} />
      ))}
    </div>
  );
}

/** Fires a burst of confetti pieces from a point on screen. */
export function useConfetti() {
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number }[]>([]);
  const fire = (x: number, y: number) => {
    const id = Date.now() + Math.random();
    setBursts((b) => [...b, { id, x, y }]);
    setTimeout(() => setBursts((b) => b.filter((p) => p.id !== id)), 1400);
  };
  const layer = (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50">
      {bursts.map((b) => {
        const r = seeded(Math.floor(b.id) % 9999);
        return Array.from({ length: 26 }, (_, i) => {
          const a = r() * Math.PI * 2, d = 60 + r() * 160;
          return (
            <span key={`${b.id}-${i}`} className="absolute rounded-sm"
              style={{ left: b.x, top: b.y, width: 6 + r() * 6, height: 8 + r() * 8, background: COLORS[i % 4],
                animation: `burst 1.3s cubic-bezier(.1,.7,.3,1) forwards`,
                ["--x" as string]: `${Math.cos(a) * d}px`, ["--y" as string]: `${Math.sin(a) * d + 80}px`,
                ["--r" as string]: `${r() * 720}deg` }} />
          );
        });
      })}
    </div>
  );
  return { fire, layer };
}
