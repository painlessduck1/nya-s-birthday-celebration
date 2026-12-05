import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Gift, Heart, Music, Pause, Play, ChevronDown, Camera, RotateCcw } from "lucide-react";
import { birthday } from "@/content/birthday";
import { Particles, Reveal, seeded, useConfetti } from "./effects";

function Heading({ kicker, title }: { kicker: string; title: string }) {
  return (
    <Reveal className="mb-12 text-center">
      <p className="mb-3 text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">{kicker}</p>
      <h2 className="font-display text-4xl font-semibold text-gradient sm:text-6xl">{title}</h2>
    </Reveal>
  );
}

export function Hero() {
  const letters = birthday.name.split("");
  return (
    <section className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-6 text-center">
      <div aria-hidden className="absolute -left-32 top-10 h-96 w-96 rounded-full bg-rose/50 blur-3xl" />
      <div aria-hidden className="absolute -right-24 bottom-10 h-[28rem] w-[28rem] rounded-full bg-lavender/50 blur-3xl" />
      <div aria-hidden className="absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-gold/30 blur-3xl" />
      <Particles />
      <p className="relative mb-4 text-xs font-medium uppercase tracking-[0.4em] text-muted-foreground animate-fade-up">Happy Birthday</p>
      <h1 className="relative font-script text-[7rem] leading-none text-primary sm:text-[12rem]" aria-label={birthday.name}>
        {letters.map((l, i) => (
          <span key={i} className="inline-block animate-letter" style={{ animationDelay: `${0.3 + i * 0.25}s` }}>{l}</span>
        ))}
      </h1>
      <div className="relative mt-8 max-w-xl space-y-2 font-display text-xl italic sm:text-2xl">
        {birthday.heroLines.map((line, i) => (
          <p key={i} className="animate-fade-up" style={{ animationDelay: `${1.6 + i * 0.9}s` }}>{line}</p>
        ))}
      </div>
      <a href="#reasons" className="absolute bottom-10 flex flex-col items-center gap-1 text-sm text-muted-foreground animate-fade-up" style={{ animationDelay: "4.5s" }}>
        Tap to begin
        <ChevronDown className="h-5 w-5 animate-bounce" />
      </a>
    </section>
  );
}

export function Reasons() {
  const [open, setOpen] = useState<Set<number>>(new Set());
  const { fire, layer } = useConfetti();
  const toggle = (i: number, e: MouseEvent) => {
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i); else { n.add(i); fire(e.clientX, e.clientY); }
      return n;
    });
  };
  return (
    <section id="reasons" className="relative px-5 py-28">
      {layer}
      <Heading kicker="Open each one" title="Little gifts for you" />
      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
        {birthday.reasons.map((r, i) => (
          <Reveal key={i} delay={i * 80}>
            <button onClick={(e) => toggle(i, e)} aria-label={open.has(i) ? r.title : `Open gift ${i + 1}`}
              className={`group relative aspect-[3/4] w-full [perspective:1000px] ${open.has(i) ? "flipped" : ""}`}>
              <div className="flip-inner relative h-full w-full">
                <div className="face absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-3xl glass shadow-glow transition-transform duration-500 group-hover:-translate-y-1">
                  <div className="grid h-16 w-16 place-items-center rounded-2xl bg-gold shadow-glow" style={{ animation: `sway 3s ease-in-out ${i * 0.2}s infinite` }}>
                    <Gift className="h-8 w-8 text-primary-foreground" />
                  </div>
                  <span className="font-display text-lg">Gift #{i + 1}</span>
                  <span className="text-xs text-muted-foreground">tap to open</span>
                </div>
                <div className="face face-back absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-3xl bg-primary p-4 text-primary-foreground shadow-glow">
                  <Heart className="h-6 w-6 fill-current" />
                  <h3 className="font-display text-xl font-semibold">{r.title}</h3>
                  <p className="text-sm leading-relaxed opacity-90">{r.text}</p>
                </div>
              </div>
            </button>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function TiltCard({ src, caption, i }: { src: string; caption: string; i: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: MouseEvent) => {
    const el = ref.current; if (!el) return;
    const b = el.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg) scale(1.03)`;
  };
  const reset = () => { if (ref.current) ref.current.style.transform = ""; };
  const hues = [10, 50, 300, 80, 340, 30];
  return (
    <div ref={ref} onMouseMove={onMove} onMouseLeave={reset}
      className="group relative overflow-hidden rounded-3xl bg-card p-3 shadow-glow transition-transform duration-300 ease-out">
      <div className={`relative overflow-hidden rounded-2xl ${i % 3 === 1 ? "aspect-[3/4]" : "aspect-square"}`}>
        {src ? (
          <img src={src} alt={caption} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-primary-foreground transition-transform duration-700 group-hover:scale-110"
            style={{ background: `linear-gradient(135deg, oklch(0.8 0.09 ${hues[i % 6]}), oklch(0.72 0.1 ${(hues[i % 6] ?? 0) + 40}))` }}>
            <Camera className="h-8 w-8 opacity-80" />
            <span className="text-xs uppercase tracking-widest opacity-80">Photo {i + 1}</span>
          </div>
        )}
      </div>
      <p className="px-2 pb-1 pt-3 text-center font-display text-lg italic">{caption}</p>
    </div>
  );
}

export function Gallery() {
  return (
    <section className="relative px-5 py-28">
      <Heading kicker="Our memories" title="Moments with you" />
      <div className="mx-auto max-w-5xl columns-2 gap-4 sm:gap-6 md:columns-3">
        {birthday.photos.map((p, i) => (
          <Reveal key={i} delay={i * 100} className="mb-4 break-inside-avoid sm:mb-6">
            <TiltCard src={p.src} caption={p.caption} i={i} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function BalloonGame() {
  const goal = birthday.gameGoal;
  const [round, setRound] = useState(0);
  const [popped, setPopped] = useState<Set<number>>(new Set());
  const { fire, layer } = useConfetti();
  const r = seeded(round * 31 + 5);
  const balloons = Array.from({ length: goal }, (_, i) => ({
    i, left: 5 + r() * 82, dur: 7 + r() * 6, delay: -r() * 10, hue: [10, 50, 300, 80][i % 4] ?? 10,
  }));
  const done = popped.size >= goal;
  const pop = (i: number, e: MouseEvent) => {
    fire(e.clientX, e.clientY);
    setPopped((s) => new Set(s).add(i));
  };
  return (
    <section className="relative px-5 py-28">
      {layer}
      <Heading kicker="A little game" title="Pop the balloons" />
      <Reveal className="mx-auto max-w-3xl">
        <div className="relative h-[28rem] overflow-hidden rounded-[2rem] glass shadow-glow">
          <p className="absolute left-1/2 top-4 z-10 -translate-x-1/2 rounded-full bg-card px-4 py-1 text-sm">
            {popped.size} / {goal} popped
          </p>
          {!done && balloons.map((b) => !popped.has(b.i) && (
            <button key={`${round}-${b.i}`} onClick={(e) => pop(b.i, e)} aria-label="Pop balloon"
              className="absolute -bottom-28 transition-transform hover:scale-110"
              style={{ left: `${b.left}%`, animation: `float-up ${b.dur}s linear ${b.delay}s infinite` }}>
              <span className="relative block h-20 w-16 rounded-[50%] shadow-glow"
                style={{ background: `radial-gradient(circle at 30% 30%, oklch(0.95 0.04 ${b.hue}), oklch(0.75 0.12 ${b.hue}))` }} />
              <span className="mx-auto block h-10 w-px bg-muted-foreground/50" />
            </button>
          ))}
          {done && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 p-8 text-center animate-fade-up">
              <Heart className="h-12 w-12 fill-primary text-primary" />
              <p className="max-w-md font-display text-2xl">{birthday.gameReward}</p>
              <button onClick={() => { setPopped(new Set()); setRound((n) => n + 1); }}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm text-primary-foreground shadow-glow">
                <RotateCcw className="h-4 w-4" /> Play again
              </button>
            </div>
          )}
        </div>
      </Reveal>
    </section>
  );
}

export function VideoSection() {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const { videoSrc, videoEmbedUrl, videoPoster } = birthday;
  return (
    <section className="relative px-5 py-28">
      <Heading kicker="Made for you" title="A little film" />
      <Reveal className="mx-auto max-w-4xl">
        <div className="relative rounded-[2rem] bg-gold p-[3px] shadow-glow">
          <div className="relative aspect-video overflow-hidden rounded-[calc(2rem-3px)] bg-plum">
            {videoEmbedUrl ? (
              <iframe src={videoEmbedUrl} title="Birthday video" className="h-full w-full" allow="autoplay; fullscreen" allowFullScreen loading="lazy" />
            ) : videoSrc ? (
              <video ref={ref} src={videoSrc} poster={videoPoster || undefined} preload="none" controls={playing}
                onPause={() => setPlaying(false)} onPlay={() => setPlaying(true)} className="h-full w-full object-cover" />
            ) : (
              <div className="absolute inset-0" style={{ background: "var(--gradient-text)", opacity: 0.7 }} />
            )}
            {!videoEmbedUrl && !playing && (
              <button onClick={() => ref.current?.play()} aria-label="Play video"
                className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-primary-foreground">
                <span className="relative grid h-20 w-20 place-items-center rounded-full bg-card/30 backdrop-blur-md">
                  <span className="absolute inset-0 rounded-full border-2 border-primary-foreground" style={{ animation: "pulse-ring 2s ease-out infinite" }} />
                  <Play className="ml-1 h-8 w-8 fill-current" />
                </span>
                {!videoSrc && <span className="font-display text-lg italic">Your video is coming soon</span>}
              </button>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function Finale() {
  const r = seeded(99);
  const rays = Array.from({ length: 12 }, (_, i) => i);
  const sparkles = Array.from({ length: 30 }, (_, i) => ({ i, l: r() * 100, t: r() * 100, d: r() * 3 }));
  return (
    <section className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-6 py-28 text-center">
      <div aria-hidden className="absolute left-1/2 top-1/2 h-[140vmax] w-[140vmax] -translate-x-1/2 -translate-y-1/2 opacity-30" style={{ animation: "spin-slow 60s linear infinite" }}>
        {rays.map((i) => (
          <span key={i} className="absolute left-1/2 top-0 h-1/2 w-24 origin-bottom -translate-x-1/2"
            style={{ transform: `rotate(${i * 30}deg)`, background: "linear-gradient(to top, var(--gold), transparent)" }} />
        ))}
      </div>
      {sparkles.map((s) => (
        <span key={s.i} aria-hidden className="absolute h-1.5 w-1.5 rounded-full bg-gold animate-pulse"
          style={{ left: `${s.l}%`, top: `${s.t}%`, animationDelay: `${s.d}s`, boxShadow: "0 0 10px var(--gold)" }} />
      ))}
      <Particles count={20} seed={42} />
      <Reveal className="relative">
        <p className="font-display text-3xl italic sm:text-5xl">Happy Birthday</p>
        <h2 className="font-script text-[6rem] leading-tight text-primary sm:text-[10rem]" style={{ animation: "glow-pulse 4s ease-in-out infinite" }}>
          {birthday.name}
        </h2>
      </Reveal>
      <Reveal delay={300} className="relative mt-6 max-w-2xl">
        <p className="font-display text-xl leading-relaxed sm:text-2xl">{birthday.finale}</p>
        <p className="mt-10 font-script text-4xl text-primary">Forever yours, {birthday.from}</p>
      </Reveal>
    </section>
  );
}

export function MusicToggle() {
  const [on, setOn] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const ctx = useRef<{ ac: AudioContext; timer: number } | null>(null);

  useEffect(() => () => { audio.current?.pause(); if (ctx.current) { clearInterval(ctx.current.timer); void ctx.current.ac.close(); } }, []);

  const startSynth = () => {
    const ac = new AudioContext();
    const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46];
    let step = 0;
    const play = () => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "sine"; o.frequency.value = notes[step % notes.length] ?? 523.25; step++;
      g.gain.setValueAtTime(0, ac.currentTime);
      g.gain.linearRampToValueAtTime(0.08, ac.currentTime + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 1.4);
      o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + 1.5);
    };
    play();
    ctx.current = { ac, timer: window.setInterval(play, 450) };
  };

  const toggle = () => {
    if (on) {
      audio.current?.pause();
      if (ctx.current) { clearInterval(ctx.current.timer); void ctx.current.ac.close(); ctx.current = null; }
    } else if (birthday.musicSrc) {
      audio.current ??= Object.assign(new Audio(birthday.musicSrc), { loop: true, volume: 0.5 });
      void audio.current.play();
    } else startSynth();
    setOn(!on);
  };

  return (
    <button onClick={toggle} aria-label={on ? "Turn music off" : "Turn music on"}
      className="fixed right-4 top-4 z-40 grid h-12 w-12 place-items-center rounded-full glass shadow-glow transition-transform hover:scale-105">
      {on ? <Pause className="h-5 w-5 text-primary" /> : <Music className="h-5 w-5 text-primary" />}
    </button>
  );
}
