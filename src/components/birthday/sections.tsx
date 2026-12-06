import { useEffect, useRef, useState, type MouseEvent, type RefObject } from "react";
import { createPortal } from "react-dom";
import { Gift, Heart, Music, Pause, Play, ChevronDown, Camera, RotateCcw, ArrowRight, X, Maximize2 } from "lucide-react";
import { birthday } from "@/content/birthday";
import { Particles, Reveal, seeded, useConfetti } from "./effects";
import { loadYouTubeApi, toEmbedUrl, type YouTubePlayer } from "./video";
import { asset } from "@/lib/asset";
import { setVideoPlaying, startMusic, toggleMusic, useMusicOn } from "@/lib/music";

function Heading({ kicker, title }: { kicker: string; title: string }) {
  return (
    <Reveal className="mb-12 text-center">
      <p className="mb-3 text-xs font-medium uppercase tracking-[0.35em] text-muted-foreground">{kicker}</p>
      <h2 className="font-display text-4xl font-semibold text-gradient sm:text-6xl">{title}</h2>
    </Reveal>
  );
}

export function Hero() {
    return (
    <section className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-6 text-center">
      <div aria-hidden className="absolute -left-32 top-10 h-96 w-96 rounded-full bg-rose/50 blur-3xl" />
      <div aria-hidden className="absolute -right-24 bottom-10 h-[28rem] w-[28rem] rounded-full bg-lavender/50 blur-3xl" />
      <div aria-hidden className="absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-gold/40 blur-3xl" />
      <Particles />
      <p className="relative mb-4 text-xs font-medium uppercase tracking-[0.4em] text-muted-foreground animate-fade-up">Happy Birthday</p>
      <h1 className="relative px-6 pb-4 font-script text-[7.5rem] leading-[1.1] sm:text-[12rem]">
        <span className="animate-write inline-block px-6 text-gradient" style={{ filter: "drop-shadow(0 6px 24px oklch(0.7 0.18 10 / 45%))" }}>{birthday.name}</span>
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
          <img src={asset(src)} alt={caption} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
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

export function BalloonGame({ onVideoEnd }: { onVideoEnd: () => void }) {
  const goal = birthday.gameGoal;
  const [round, setRound] = useState(0);
  const [popped, setPopped] = useState<Set<number>>(new Set());
  const [pops, setPops] = useState<{ id: number; x: number; y: number; hue: number }[]>([]);
  const [theater, setTheater] = useState(false);
  const { fire, layer } = useConfetti();
  const r = seeded(round * 31 + 5);
  const hues = [5, 45, 310, 80, 340, 200];
  const balloons = Array.from({ length: goal }, (_, i) => ({
    i, left: 4 + r() * 80, dur: 8 + r() * 6, delay: -r() * 12, hue: hues[i % hues.length] ?? 5,
    size: 0.8 + r() * 0.45, sway: 2 + r() * 2,
  }));
  const stars = Array.from({ length: 18 }, (_, i) => ({ i, l: r() * 100, t: r() * 90, d: r() * 3 }));
  const done = popped.size >= goal;
  useEffect(() => { if (done) setTheater(true); }, [done]);
  const pop = (i: number, hue: number, e: MouseEvent<HTMLButtonElement>) => {
    const box = e.currentTarget.parentElement?.getBoundingClientRect();
    const b = e.currentTarget.getBoundingClientRect();
    if (box) {
      const id = Date.now() + i;
      setPops((p) => [...p, { id, x: b.left - box.left + b.width / 2, y: b.top - box.top + 30, hue }]);
      setTimeout(() => setPops((p) => p.filter((x) => x.id !== id)), 900);
    }
    fire(e.clientX, e.clientY);
    setPopped((s) => new Set(s).add(i));
  };
  return (
    <section className="relative px-5 py-28">
      {layer}
      <Heading kicker="A little game" title="Pop the balloons" />
      <Reveal className="mx-auto max-w-3xl">
        <p className="mb-4 text-center text-muted-foreground">Pop all {goal} balloons to unlock a surprise 🎁</p>
        <div className="relative h-[32rem] overflow-hidden rounded-[2rem] border-4 border-card shadow-glow"
          style={{ background: "linear-gradient(180deg, oklch(0.88 0.08 250), oklch(0.92 0.07 330) 55%, oklch(0.94 0.08 60))" }}>
          {/* sky decorations */}
          {stars.map((s) => (
            <span key={s.i} aria-hidden className="absolute text-gold" style={{ left: `${s.l}%`, top: `${s.t}%`, animation: `twinkle 2.5s ease-in-out ${s.d}s infinite`, fontSize: 12 }}>✦</span>
          ))}
          {[0, 1, 2].map((c) => (
            <div key={c} aria-hidden className="absolute h-14 w-40 rounded-full bg-card/80 blur-md"
              style={{ top: `${10 + c * 22}%`, left: 0, animation: `cloud ${40 + c * 15}s linear ${-c * 14}s infinite` }} />
          ))}
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-24 rounded-t-[50%] bg-card/70 blur-sm" />
          {/* progress hearts */}
          <div className="absolute left-1/2 top-4 z-10 flex -translate-x-1/2 gap-1 rounded-full bg-card px-4 py-2 shadow-glow">
            {Array.from({ length: goal }, (_, i) => (
              <Heart key={i} className={`h-4 w-4 transition-all duration-300 ${i < popped.size ? "scale-110 fill-primary text-primary" : "text-muted-foreground/40"}`} />
            ))}
          </div>
          {!done && balloons.map((b) => !popped.has(b.i) && (
            <button key={`${round}-${b.i}`} onClick={(e) => pop(b.i, b.hue, e)} aria-label="Pop balloon"
              className="absolute -bottom-36 cursor-pointer"
              style={{ left: `${b.left}%`, animation: `float-up ${b.dur}s linear ${b.delay}s infinite` }}>
              <span className="block origin-bottom transition-transform hover:scale-110" style={{ animation: `sway ${b.sway}s ease-in-out infinite`, scale: b.size }}>
                <span className="relative block h-24 w-20 rounded-[50%_50%_48%_48%]"
                  style={{ background: `radial-gradient(circle at 32% 28%, oklch(0.97 0.03 ${b.hue}) 0 8%, oklch(0.75 0.17 ${b.hue}) 45%, oklch(0.58 0.2 ${b.hue}))`,
                    boxShadow: `0 10px 25px -8px oklch(0.55 0.2 ${b.hue} / 60%)` }}>
                  <span className="absolute -bottom-1.5 left-1/2 h-0 w-0 -translate-x-1/2 border-x-[6px] border-b-[8px] border-x-transparent"
                    style={{ borderBottomColor: `oklch(0.58 0.2 ${b.hue})` }} />
                </span>
                <svg width="20" height="50" className="mx-auto" aria-hidden><path d="M10 0 Q2 12 10 25 T10 50" stroke="oklch(0.5 0.05 350 / 60%)" fill="none" strokeWidth="1.2" /></svg>
              </span>
            </button>
          ))}
          {pops.map((p) => (
            <div key={p.id} aria-hidden className="pointer-events-none absolute" style={{ left: p.x, top: p.y }}>
              <span className="absolute -left-10 -top-10 block h-20 w-20 rounded-full border-4" style={{ borderColor: `oklch(0.7 0.18 ${p.hue})`, animation: "pop-out .5s ease-out forwards" }} />
              <span className="absolute left-0 top-0 whitespace-nowrap font-display text-2xl font-semibold text-primary" style={{ animation: "float-text .9s ease-out forwards" }}>Pop! 💕</span>
            </div>
          ))}
          {done && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 overflow-y-auto bg-card/60 p-4 text-center backdrop-blur-sm animate-fade-up sm:p-8">
              <p className="max-w-md font-display text-xl font-semibold sm:text-2xl">{birthday.gameReward}</p>
              <button onClick={() => setTheater(true)}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-primary-foreground shadow-glow transition-transform hover:scale-105">
                <Play className="h-5 w-5 fill-current" /> Watch your film
              </button>
              <button onClick={() => { setPopped(new Set()); setRound((n) => n + 1); setTheater(false); }}
                className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-card px-5 py-2 text-sm text-primary shadow-glow">
                <RotateCcw className="h-4 w-4" /> Play again
              </button>
            </div>
          )}
        </div>
      </Reveal>
      {theater && typeof document !== "undefined" && createPortal(
        <VideoTheater onClose={() => setTheater(false)} onEnded={() => { setTheater(false); onVideoEnd(); }} />,
        document.body,
      )}
    </section>
  );
}

/** Full-screen "cinema" overlay: the film fills the screen, nothing else on it. */
function VideoTheater({ onClose, onEnded }: { onClose: () => void; onEnded: () => void }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);
  return (
    <div ref={wrapRef} className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-black animate-fade-up">
      <button onClick={onClose} aria-label="Close video"
        className="absolute right-3 top-3 z-20 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white/25">
        <X className="h-5 w-5" />
      </button>
      <div className="flex w-full flex-1 items-center justify-center pb-20">
        <div className="w-full" style={{ maxWidth: "min(100vw, calc((100dvh - 7rem) * 16 / 9))" }}>
          <VideoPlayer onEnded={onEnded} fullscreenTarget={wrapRef} />
        </div>
      </div>
      <button onClick={onEnded}
        className="absolute left-1/2 z-30 inline-flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-105"
        style={{ bottom: "max(1.25rem, env(safe-area-inset-bottom))" }}>
        One last thing for you <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}

export function VideoPlayer({ onEnded, fullscreenTarget }: { onEnded?: () => void; fullscreenTarget?: RefObject<HTMLElement | null> }) {
  const ref = useRef<HTMLVideoElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const playerRef = useRef<YouTubePlayer | null>(null);
  const onEndedRef = useRef(onEnded);
  onEndedRef.current = onEnded;
  const [playing, setPlaying] = useState(false);
  const { videoSrc, videoEmbedUrl, videoPoster, videoCrop } = birthday;
  const embed = toEmbedUrl(videoEmbedUrl);
  // Clean player: no YouTube controls, keyboard hooks, annotations or related-video end screen.
  const embedSrc = embed
    ? `${embed}&controls=0&disablekb=1&fs=0&iv_load_policy=3&autoplay=1${typeof window !== "undefined" ? `&origin=${encodeURIComponent(window.location.origin)}` : ""}`
    : "";
  const zoom = Math.max(1, videoCrop || 1);

  const endedOnce = useRef(false);
  const fireEnded = () => {
    if (endedOnce.current) return;
    endedOnce.current = true;
    setPlaying(false);
    onEndedRef.current?.();
  };

  // The background song steps aside while a video plays.
  useEffect(() => { setVideoPlaying(playing); }, [playing]);
  useEffect(() => () => setVideoPlaying(false), []);

  useEffect(() => {
    if (!embed || !iframeRef.current) return;
    let cancelled = false;

    void loadYouTubeApi().then((api) => {
      if (cancelled || !iframeRef.current) return;
      playerRef.current = new api.Player(iframeRef.current, {
        events: {
          onStateChange: (event) => {
            if (event.data === api.PlayerState.PLAYING) setPlaying(true);
            else if (event.data === api.PlayerState.PAUSED) setPlaying(false);
            else if (event.data === api.PlayerState.ENDED) fireEnded();
          },
        },
      });
    }).catch(() => {
      // The manual finale button remains available if YouTube's API is blocked.
    });

    // Backup: if YouTube never reports "ended", notice the video reaching its last moments ourselves.
    const watchdog = window.setInterval(() => {
      const p = playerRef.current;
      const d = p?.getDuration?.() ?? 0;
      const t = p?.getCurrentTime?.() ?? 0;
      if (d > 5 && t >= d - 0.6) fireEnded();
    }, 500);

    return () => {
      cancelled = true;
      window.clearInterval(watchdog);
      playerRef.current?.destroy();
      playerRef.current = null;
    };
  }, [embed]);

  const toggle = () => {
    if (embed) { if (playing) playerRef.current?.pauseVideo(); else playerRef.current?.playVideo(); }
    else if (ref.current) { if (ref.current.paused) void ref.current.play(); else ref.current.pause(); }
  };

  const goFullscreen = () => {
    const el = fullscreenTarget?.current ?? boxRef.current;
    void el?.requestFullscreen?.().catch(() => {});
  };

  return (
    <div ref={boxRef} className="relative aspect-video w-full overflow-hidden bg-black sm:rounded-2xl">
      {embed ? (
        <iframe ref={iframeRef} src={embedSrc} title="Birthday video"
          className="pointer-events-none absolute left-1/2 top-1/2 max-w-none border-0"
          style={{ width: `${zoom * 100}%`, height: `${zoom * 100}%`, transform: `translate(-50%, -${Math.min(54, ((zoom - 0.5) / zoom) * 100)}%)` }}
          allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
      ) : videoSrc ? (
        <video ref={ref} src={asset(videoSrc)} poster={videoPoster ? asset(videoPoster) : undefined} preload="auto" playsInline autoPlay
          onPause={() => setPlaying(false)} onPlay={() => setPlaying(true)} onEnded={fireEnded}
          className="h-full w-full object-contain" />
      ) : (
        <div className="absolute inset-0" style={{ background: "var(--gradient-text)", opacity: 0.9 }} />
      )}
      {/* Our own tap target + controls on top (YouTube's are switched off). */}
      <button onClick={toggle} aria-label={playing ? "Pause video" : "Play video"}
        className="absolute inset-0 flex items-center justify-center text-white">
        {!playing && (
          <span className="relative grid h-20 w-20 place-items-center rounded-full bg-black/40 backdrop-blur-md">
            <span className="absolute inset-0 rounded-full border-2 border-white" style={{ animation: "pulse-ring 2s ease-out infinite" }} />
            <Play className="ml-1 h-8 w-8 fill-current" />
          </span>
        )}
      </button>
      <button onClick={goFullscreen} aria-label="Fullscreen"
        className="absolute bottom-3 right-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-black/40 text-white backdrop-blur-md transition-colors hover:bg-black/60">
        <Maximize2 className="h-4 w-4" />
      </button>
    </div>
  );
}

export function CinematicOutro({ open, onClose }: { open: boolean; onClose: () => void }) {
  const scenes = birthday.outroScenes;
  const [sceneIndex, setSceneIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [finished, setFinished] = useState(false);
  const [typingDone, setTypingDone] = useState(false);
  const skipRef = useRef<(() => void) | null>(null);
  const scene = scenes[Math.min(sceneIndex, scenes.length - 1)] ?? { title: "", body: "", final: false };
  const isFinal = sceneIndex === scenes.length - 1;
  const fullText = scene.body ? `${scene.title}\n${scene.body}` : scene.title;

  useEffect(() => {
    if (!open) return;
    setSceneIndex(0);
    setTyped("");
    setFinished(false);
    setTypingDone(false);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    let interval = 0;
    let advance = 0;
    let character = 0;
    setTyped("");
    setFinished(false);
    setTypingDone(false);

    // Text never moves on by itself: when it finishes typing it waits for a tap.
    const complete = () => {
      setTypingDone(true);
      if (isFinal) advance = window.setTimeout(() => setFinished(true), 700);
    };
    skipRef.current = () => {
      window.clearInterval(interval);
      setTyped(fullText);
      complete();
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTyped(fullText);
      complete();
    } else {
      interval = window.setInterval(() => {
        character += 1;
        setTyped(fullText.slice(0, character));
        if (character >= fullText.length) {
          window.clearInterval(interval);
          complete();
        }
      }, isFinal ? 42 : 30);
    }

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(advance);
      skipRef.current = null;
    };
  }, [open, sceneIndex, fullText, isFinal]);

  // Tap anywhere: first tap shows the whole text, next tap goes to the next screen.
  const onTap = () => {
    if (!typingDone) skipRef.current?.();
    else if (!isFinal) setSceneIndex((index) => index + 1);
  };

  if (!open) return null;

  const typedTitle = typed.slice(0, scene.title.length);
  const typedBody = scene.body ? typed.slice(scene.title.length + 1) : "";
  const titleComplete = typed.length >= scene.title.length;

  return (
    <div role="dialog" aria-modal="true" aria-label={`A final birthday message for ${birthday.name}`} onClick={onTap}
      className="cursor-pointer select-none fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-cinema px-6 py-20 text-center text-cinema-foreground">
      <button onClick={(e) => { e.stopPropagation(); onClose(); }} aria-label="Close the final message"
        className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full border border-cinema-foreground/25 text-cinema-foreground/70 transition-colors hover:border-cinema-foreground/60 hover:text-cinema-foreground">
        <X className="h-5 w-5" />
      </button>

      <div key={sceneIndex} className="cinema-scene mx-auto w-full max-w-3xl" aria-live="polite">
        <h2 className={scene.final
          ? "cinema-final whitespace-pre-line font-script text-5xl leading-tight text-gold sm:text-7xl"
          : "whitespace-pre-line font-display text-3xl font-semibold leading-tight sm:text-5xl"}>
          {typedTitle}
          {(!scene.body || !titleComplete) && <span aria-hidden className="cinema-caret ml-1 inline-block h-[0.9em] w-px bg-cinema-foreground/70" />}
        </h2>
        {scene.body && titleComplete && (
          <p className="mt-7 whitespace-pre-line font-display text-xl leading-relaxed text-cinema-foreground/85 sm:text-2xl">
            {typedBody}
            <span aria-hidden className="cinema-caret ml-1 inline-block h-[1em] w-px bg-cinema-foreground/70" />
          </p>
        )}
        {isFinal && finished && (
          <div className="mt-12 flex flex-wrap items-center justify-center gap-3 animate-fade-up">
            <button onClick={(e) => { e.stopPropagation(); setSceneIndex(0); }}
              className="inline-flex items-center gap-2 rounded-full border border-cinema-foreground/30 px-5 py-2.5 text-sm text-cinema-foreground transition-colors hover:border-cinema-foreground/70">
              <RotateCcw className="h-4 w-4" /> Read it again
            </button>
            <button onClick={(e) => { e.stopPropagation(); onClose(); }}
              className="rounded-full bg-cinema-foreground px-5 py-2.5 text-sm font-medium text-cinema transition-transform hover:scale-105">
              Return to our little world
            </button>
          </div>
        )}
      </div>

      {!(isFinal && finished) && (
        <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3">
          {!isFinal && (
            <button onClick={(e) => { e.stopPropagation(); setSceneIndex(scenes.length - 1); }}
              className="whitespace-nowrap text-xs uppercase tracking-[0.2em] text-cinema-foreground/50 transition-colors hover:text-cinema-foreground">
              Go to the final wish
            </button>
          )}
          <p aria-hidden className="animate-pulse whitespace-nowrap text-sm tracking-[0.15em] text-cinema-foreground/70">
            {typingDone && !isFinal ? "Tap anywhere to continue" : !typingDone ? "Tap to skip" : ""}
          </p>
        </div>
      )}
    </div>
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
  const on = useMusicOn();
  useEffect(() => { startMusic(); }, []);

  return (
    <button onClick={toggleMusic} aria-label={on ? "Turn music off" : "Turn music on"}
      className="fixed right-4 top-4 z-40 grid h-12 w-12 place-items-center rounded-full glass shadow-glow transition-transform hover:scale-105">
      {on ? <Pause className="h-5 w-5 text-primary" /> : <Music className="h-5 w-5 text-primary" />}
    </button>
  );
}
