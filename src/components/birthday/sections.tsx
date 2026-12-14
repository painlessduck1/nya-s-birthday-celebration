import { useEffect, useRef, useState, type MouseEvent, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { Heart, Music, Pause, Play, Camera, RotateCcw, ArrowRight, X, Maximize2 } from "lucide-react";
import { birthday } from "@/content/birthday";
import { Reveal, seeded, useConfetti } from "./effects";
import { loadYouTubeApi, toEmbedUrl, type YouTubePlayer } from "./video";
import { asset } from "@/lib/asset";
import { setIntroPlaying, unlockMusic, setVideoPlaying, startMusic, toggleMusic, useMusicOn } from "@/lib/music";

/** Frosted-glass card that pops in on scroll, like the reference page's steps. */
function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <Reveal className="mx-auto w-full max-w-5xl">
      <div className={`glass rounded-[2rem] p-6 text-center sm:p-10 ${className}`}>{children}</div>
    </Reveal>
  );
}

function Heading({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="mb-8 sm:mb-10">
      <p className="mb-3 text-sm uppercase tracking-[.35em] opacity-80">{kicker}</p>
      <h2 className="font-script text-4xl leading-snug drop-shadow-lg sm:text-6xl">{title}</h2>
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative flex min-h-svh items-center justify-center px-4 py-10">
      <div className="glass animate-pop-in w-full max-w-3xl rounded-[2rem] p-6 text-center sm:p-10">
        <p className="mb-4 text-sm uppercase tracking-[.35em]">Happy Birthday</p>
        <h1 className="mb-6 font-script text-7xl leading-[1.3] drop-shadow-lg sm:text-9xl">{birthday.name}</h1>
        <div className="mx-auto mb-8 max-w-xl space-y-2 text-lg sm:text-xl">
          {birthday.heroLines.map((line, i) => (
            <p key={i} className="animate-fade-up" style={{ animationDelay: `${0.8 + i * 0.7}s` }}>{line}</p>
          ))}
        </div>
        <a href="#reasons" className="btn-love animate-fade-up px-8 py-4" style={{ animationDelay: "3s" }}>Open Your Surprise 💝</a>
      </div>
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
    <section id="reasons" className="relative px-4 py-12 sm:py-20">
      {layer}
      <Panel>
        <Heading kicker="Tap each gift gently" title="Little gifts for you" />
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {birthday.reasons.map((r, i) => (
            <Reveal key={i} delay={i * 80}>
              <button onClick={(e) => toggle(i, e)} aria-label={open.has(i) ? r.title : `Open gift ${i + 1}`}
                className={`group relative aspect-[3/4.6] w-full sm:aspect-[3/4.2] lg:aspect-[3/4] [perspective:1000px] ${open.has(i) ? "flipped" : ""}`}>
                <div className="flip-inner relative h-full w-full">
                  <div className="face absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-3xl border border-white/25 bg-white/15">
                    <div className="grid h-32 w-full place-items-center pt-4">
                      <div className={`gift scale-90 sm:scale-100 ${open.has(i) ? "open" : ""}`} style={{ ["--d" as string]: `${i * 0.25}s` }}>
                        <div className="gift-glow" />
                        <div className="gift-body" />
                        <div className="gift-lid"><span className="gift-bow"><i /><i /><b /></span></div>
                        {[["-46px", "-70px", "✦"], ["44px", "-76px", "💖"], ["-62px", "-30px", "✦"], ["60px", "-40px", "✦"], ["-14px", "-96px", "💖"], ["20px", "-92px", "✦"]].map(([x, y, g], k) => (
                          <span key={k} aria-hidden className="gift-spark" style={{ ["--x" as string]: x, ["--y" as string]: y, ["--i" as string]: k }}>{g}</span>
                        ))}
                      </div>
                    </div>
                    <span className="font-semibold">Gift #{i + 1}</span>
                    <span className="text-xs opacity-80">tap to open</span>
                  </div>
                  <div className="face face-back absolute inset-0 flex flex-col items-center justify-center gap-1.5 overflow-hidden rounded-3xl bg-love px-3 py-4 text-white shadow-glow sm:gap-2 sm:px-4">
                    <Heart className="h-5 w-5 shrink-0 fill-current" />
                    <h3 className="font-script text-base leading-snug sm:text-xl">{r.title}</h3>
                    <p className="text-[11px] leading-snug sm:text-sm sm:leading-relaxed">{r.text}</p>
                  </div>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </Panel>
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
  const hues = [350, 305, 98, 22, 0, 209];
  return (
    <div ref={ref} onMouseMove={onMove} onMouseLeave={reset}
      className="glass group relative overflow-hidden rounded-3xl p-3 transition-transform duration-300 ease-out">
      <div className={`relative overflow-hidden rounded-2xl ${i % 3 === 1 ? "aspect-[3/4]" : "aspect-square"}`}>
        {src ? (
          <img src={asset(src)} alt={caption} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-white transition-transform duration-700 group-hover:scale-110"
            style={{ background: `linear-gradient(135deg, oklch(0.75 0.15 ${hues[i % 6]}), oklch(0.65 0.18 ${(hues[i % 6] ?? 0) + 30}))` }}>
            <Camera className="h-8 w-8 opacity-90" />
            <span className="text-xs uppercase tracking-widest opacity-90">Photo {i + 1}</span>
          </div>
        )}
      </div>
      <p className="px-2 pb-1 pt-3 text-center text-sm font-semibold">{caption}</p>
    </div>
  );
}

export function Gallery() {
  return (
    <section className="relative px-4 py-12 sm:py-20">
      <Panel>
        <Heading kicker="Our memories" title="Moments with you" />
        <div className="columns-2 gap-4 text-left sm:gap-6 md:columns-3">
          {birthday.photos.map((p, i) => (
            <Reveal key={i} delay={i * 100} className="mb-4 break-inside-avoid sm:mb-6">
              <TiltCard src={p.src} caption={p.caption} i={i} />
            </Reveal>
          ))}
        </div>
      </Panel>
    </section>
  );
}

export function BalloonGame({ onVideoEnd }: { onVideoEnd: () => void }) {
  const goal = birthday.gameGoal;
  const [round, setRound] = useState(0);
  const [popped, setPopped] = useState<Set<number>>(new Set());
  const [pops, setPops] = useState<{ id: number; x: number; y: number; hue: number }[]>([]);
  const [theater, setTheater] = useState(false);
  const { fire, rain, layer } = useConfetti();
  const r = seeded(round * 31 + 5);
  const hues = [350, 305, 98, 22, 0, 209];
  const balloons = Array.from({ length: goal }, (_, i) => ({
    i, left: 4 + r() * 80, dur: 8 + r() * 6, delay: -r() * 12, hue: hues[i % hues.length] ?? 350,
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
    if (popped.size + 1 >= goal) rain(100);
    setPopped((s) => new Set(s).add(i));
  };
  return (
    <section className="relative px-4 py-12 sm:py-20">
      {layer}
      <Panel>
        <Heading kicker="A little game" title="Pop the balloons" />
        <p className="mb-6">Pop all {goal} balloons to unlock a surprise 🎁</p>
        <div className="relative h-[32rem] overflow-hidden rounded-3xl border border-white/20 bg-white/15 text-left">
          {stars.map((s) => (
            <span key={s.i} aria-hidden className="absolute text-white" style={{ left: `${s.l}%`, top: `${s.t}%`, animation: `twinkle 2.5s ease-in-out ${s.d}s infinite`, fontSize: 12 }}>✦</span>
          ))}
          {/* progress hearts (shake on every pop, like the reference's heart game) */}
          <div className="absolute left-1/2 top-4 z-10 -translate-x-1/2">
            <div key={popped.size} className={`flex gap-1 rounded-full bg-white/30 px-4 py-2 backdrop-blur-md ${popped.size > 0 ? "shake" : ""}`}>
              {Array.from({ length: goal }, (_, i) => (
                <Heart key={i} className={`h-4 w-4 transition-all duration-300 ${i < popped.size ? "scale-110 fill-primary text-primary" : "text-foreground/30"}`} />
              ))}
            </div>
          </div>
          {!done && balloons.map((b) => !popped.has(b.i) && (
            <button key={`${round}-${b.i}`} onClick={(e) => pop(b.i, b.hue, e)} aria-label="Pop balloon"
              className="absolute -bottom-36 cursor-pointer"
              style={{ left: `${b.left}%`, animation: `float-up ${b.dur}s linear ${b.delay}s infinite` }}>
              <span className="block origin-bottom transition-transform hover:scale-110" style={{ animation: `sway ${b.sway}s ease-in-out infinite`, scale: b.size }}>
                <span className="relative block h-24 w-20 rounded-[50%_50%_48%_48%]"
                  style={{ background: `radial-gradient(circle at 32% 28%, oklch(0.97 0.03 ${b.hue}) 0 8%, oklch(0.75 0.17 ${b.hue}) 45%, oklch(0.62 0.2 ${b.hue}))`,
                    boxShadow: `0 10px 25px -8px oklch(0.55 0.2 ${b.hue} / 60%)` }}>
                  <span className="absolute -bottom-1.5 left-1/2 h-0 w-0 -translate-x-1/2 border-x-[6px] border-b-[8px] border-x-transparent"
                    style={{ borderBottomColor: `oklch(0.62 0.2 ${b.hue})` }} />
                </span>
                <svg width="20" height="50" className="mx-auto" aria-hidden><path d="M10 0 Q2 12 10 25 T10 50" stroke="oklch(1 0 0 / 70%)" fill="none" strokeWidth="1.5" /></svg>
              </span>
            </button>
          ))}
          {pops.map((p) => (
            <div key={p.id} aria-hidden className="pointer-events-none absolute" style={{ left: p.x, top: p.y }}>
              <span className="absolute -left-10 -top-10 block h-20 w-20 rounded-full border-4" style={{ borderColor: `oklch(0.7 0.18 ${p.hue})`, animation: "pop-out .5s ease-out forwards" }} />
              <span className="absolute left-0 top-0 whitespace-nowrap font-script text-2xl text-primary" style={{ animation: "float-text .9s ease-out forwards" }}>Pop! 💕</span>
            </div>
          ))}
          {done && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 overflow-y-auto bg-white/30 p-4 text-center backdrop-blur-sm animate-fade-up sm:p-8">
              <p className="max-w-md text-xl font-semibold sm:text-2xl">{birthday.gameReward}</p>
              <button onClick={() => setTheater(true)} className="btn-love px-6 py-3">
                <Play className="h-5 w-5 fill-current" /> Watch your film
              </button>
              <button onClick={() => { setPopped(new Set()); setRound((n) => n + 1); setTheater(false); }}
                className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/20 px-5 py-2 text-sm transition-transform hover:scale-105">
                <RotateCcw className="h-4 w-4" /> Play again
              </button>
            </div>
          )}
        </div>
        {done && (
          <div className="mt-8 animate-fade-up">
            <button onClick={onVideoEnd} className="btn-love px-7 py-3">
              One last thing for you <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </Panel>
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
      <div className="flex w-full flex-1 items-center justify-center">
        <div className="w-full" style={{ maxWidth: "min(100vw, calc(100dvh * 16 / 9))" }}>
          <VideoPlayer onEnded={onEnded} fullscreenTarget={wrapRef} />
        </div>
      </div>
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
        <div className="absolute inset-0" style={{ background: "var(--gradient-love)", opacity: 0.9 }} />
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
          ? "cinema-final whitespace-pre-line font-script text-5xl leading-snug text-rose sm:text-7xl"
          : "whitespace-pre-line font-script text-3xl leading-snug sm:text-4xl"}>
          {typedTitle}
          {(!scene.body || !titleComplete) && <span aria-hidden className="cinema-caret ml-1 inline-block h-[0.9em] w-px bg-cinema-foreground/70" />}
        </h2>
        {scene.body && titleComplete && (
          <p className="mt-7 whitespace-pre-line text-lg font-light leading-relaxed text-cinema-foreground/85 sm:text-xl">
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

/** The last card (it took the place of "Make a wish"): one hand-written cue card, like the cards of the opening show. */
export function LastCard() {
  return (
    <section className="relative px-4 py-12 sm:py-20">
      <Panel>
        <p className="mb-8 text-sm uppercase tracking-[.35em] opacity-80">{birthday.lastCardKicker}</p>
        <div className="relative mx-auto max-w-md -rotate-1 rounded-md bg-[oklch(0.985_0.022_85)] px-8 py-12 text-[oklch(0.32_0.08_340)] shadow-2xl sm:px-12 sm:py-14">
          <span aria-hidden className="absolute -top-3 left-1/2 h-6 w-28 -translate-x-1/2 rotate-2 bg-[oklch(0.9_0.07_85/70%)] shadow-sm" />
          <div className="space-y-3 font-script text-2xl leading-snug sm:text-3xl">
            {birthday.lastCard.map((line, i) => (
              <p key={i} className={i === birthday.lastCard.length - 1 ? "pt-2 text-[oklch(0.6_0.22_5)]" : ""}>{line}</p>
            ))}
          </div>
        </div>
      </Panel>
    </section>
  );
}

export function Finale({ onReplay }: { onReplay: () => void }) {
  const { rain, layer } = useConfetti();
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) { rain(100); io.disconnect(); }
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <section ref={ref} className="relative flex min-h-svh items-center px-4 py-12 sm:py-20">
      {layer}
      <Panel>
        <p className="mb-4 text-sm uppercase tracking-[.35em] opacity-80">Happy Birthday</p>
        <h2 className="mb-6 font-script text-7xl leading-[1.3] text-primary drop-shadow-lg sm:text-9xl" style={{ animation: "glow-pulse 4s ease-in-out infinite" }}>
          {birthday.name} 🎂
        </h2>
        <div className="mx-auto max-w-2xl rounded-3xl border border-white/25 bg-white/20 p-6 text-left">
          <p className="text-lg leading-8">{birthday.finale}</p>
        </div>
        <p className="mt-8 font-script text-3xl text-primary">Forever yours, {birthday.from}</p>
        <button onClick={onReplay} className="btn-love mt-8 px-8 py-4">Replay Magic ✨</button>
      </Panel>
    </section>
  );
}

export function MusicToggle({ active = true }: { active?: boolean }) {
  const on = useMusicOn();
  // The song starts once the opening show (IntroShow) is over.
  useEffect(() => { if (active) startMusic(); }, [active]);

  return (
    <button onClick={toggleMusic} aria-label={on ? "Turn music off" : "Turn music on"}
      className="fixed right-4 top-4 z-40 grid h-12 w-12 place-items-center rounded-full glass shadow-glow transition-transform hover:scale-105">
      {on ? <Pause className="h-5 w-5 text-primary" /> : <Music className="h-5 w-5 text-primary" />}
    </button>
  );
}

/**
 * The opening show (public/intro): pull the lights on, put the record on, turn on the projector, bring out the cake,
 * strike a match, light the candle, hold to blow it out. It runs in its own frame on top of the page and tells us
 * when the candle is out; then it fades away and the page below is revealed.
 */
export function IntroShow({ onReveal, onClosed }: { onReveal: () => void; onClosed: () => void }) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [leaving, setLeaving] = useState(false);
  const [stuck, setStuck] = useState(false);
  const revealRef = useRef(onReveal);
  const closedRef = useRef(onClosed);
  revealRef.current = onReveal;
  closedRef.current = onClosed;

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    setIntroPlaying(true);
    let ready = false;
    let started = false;
    const timers: number[] = [];

    const leave = (wait: number) => {
      if (started) return;
      started = true;
      // let the last smoke curl up in the dark, then fade the show away
      timers.push(window.setTimeout(() => {
        setLeaving(true);
        setIntroPlaying(false);
        revealRef.current();
        timers.push(window.setTimeout(() => closedRef.current(), 1700));
      }, wait));
    };

    const onMessage = (e: MessageEvent) => {
      if (e.source !== frameRef.current?.contentWindow) return;
      const type = (e.data as { type?: string } | null)?.type;
      if (type === "nya-intro-ready") { ready = true; setStuck(false); listenForTaps(); }
      if (type === "nya-intro-done") leave(1400);
    };
    // Taps inside the show also unlock our song, so it can start on its own when the page appears.
    const events = ["pointerdown", "pointerup", "touchend", "click", "keydown"];
    let tapped: Document | null = null;
    const listenForTaps = () => {
      const doc = frameRef.current?.contentDocument;
      if (!doc || doc === tapped) return;
      tapped = doc;
      events.forEach((t) => doc.addEventListener(t, unlockMusic, true));
    };
    const frame = frameRef.current;
    frame?.addEventListener("load", listenForTaps);
    listenForTaps();

    window.addEventListener("message", onMessage);
    // If the show never starts (blocked, offline), offer a way into the page instead of a black screen.
    timers.push(window.setTimeout(() => { if (!ready) setStuck(true); }, 12000));
    const skip = () => leave(0);
    window.addEventListener("nya-intro-skip", skip);

    return () => {
      window.removeEventListener("message", onMessage);
      frame?.removeEventListener("load", listenForTaps);
      events.forEach((t) => tapped?.removeEventListener(t, unlockMusic, true));
      window.removeEventListener("nya-intro-skip", skip);
      timers.forEach((t) => window.clearTimeout(t));
      document.body.style.overflow = prevOverflow;
      setIntroPlaying(false);
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 z-[200] bg-black transition-opacity duration-[1600ms] ease-out ${leaving ? "pointer-events-none opacity-0" : "opacity-100"}`}
    >
      <iframe
        ref={frameRef}
        src={asset("intro/index.html?v=4")}
        title="Birthday opening"
        allow="autoplay"
        className="absolute inset-0 h-full w-full border-0"
        onLoad={() => frameRef.current?.contentWindow?.focus()}
      />
      {stuck && !leaving && (
        <button
          onClick={() => window.dispatchEvent(new Event("nya-intro-skip"))}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 rounded-full border border-white/40 bg-black/60 px-6 py-3 text-sm text-white backdrop-blur-md"
        >
          Open your surprise
        </button>
      )}
    </div>
  );
}
