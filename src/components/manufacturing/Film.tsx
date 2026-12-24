"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Maximize2, Pause, Play } from "lucide-react";

/** What the film shows, and the second each stage starts. */
const STAGES: [number, string, string][] = [
  [0, "Filling the tank", "Every batch starts in the mixing tank."],
  [9, "Mixing", "The base is mixed to the recipe, one batch at a time."],
  [42, "Pasteurising", "The mix is heat-treated so every batch is safe."],
  [68, "Homogenising", "Pressure makes the cream fine and smooth."],
  [84, "Ageing", "The cold mix rests before freezing."],
  [101, "Freezing", "Frozen while churning, so it turns dense and smooth."],
  [107, "Filling", "Soft from the freezer, straight into the pack."],
  [113, "Cold storage", "Held frozen until it leaves for you."],
];
const END = 122;

/**
 * The manufacturing film in a dark room. The light around the screen and its reflection on the floor are
 * the film itself, copied small and blurred. The film is computer-made, so it is labelled.
 */
export function Film() {
  const box = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const glow = useRef<HTMLCanvasElement>(null);
  const mirror = useRef<HTMLCanvasElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const stopped = useRef(false); // the visitor pressed pause
  const [k, setK] = useState(0);
  const [playing, setPlaying] = useState(false);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: box, offset: ["start 0.95", "start 0.35"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.88, 1]);

  // Plays by itself while it is on screen, unless paused or the visitor prefers less motion.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    v.muted = true; // React can leave this out of the page, and browsers only start silent videos by themselves
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) v.pause();
      else if (!stopped.current && !still) v.play().catch(() => {});
    }, { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  // Room light, reflection and the stage bars.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    let raf = 0, last = 0;
    const paint = () => {
      if (v.readyState >= 2) {
        const a = glow.current, b = mirror.current;
        a?.getContext("2d")?.drawImage(v, 0, 0, a.width, a.height);
        b?.getContext("2d")?.drawImage(v, 0, v.videoHeight * 0.66, v.videoWidth, v.videoHeight * 0.34, 0, 0, b.width, b.height);
      }
      const t = v.currentTime;
      let n = 0;
      STAGES.forEach(([from], i) => {
        const to = STAGES[i + 1]?.[0] ?? (v.duration || END);
        if (t >= from) n = i;
        (list.current?.children[i] as HTMLElement | undefined)?.style.setProperty("--p", String(Math.min(1, Math.max(0, (t - from) / (to - from)))));
      });
      setK(n);
    };
    const loop = (now: number) => {
      if (now - last > 66) { last = now; paint(); }
      raf = requestAnimationFrame(loop);
    };
    const on = () => { setPlaying(true); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); };
    const off = () => { setPlaying(false); cancelAnimationFrame(raf); paint(); };
    v.addEventListener("play", on);
    v.addEventListener("pause", off);
    v.addEventListener("seeked", paint);
    v.addEventListener("loadeddata", paint);
    if (!v.paused) on(); else paint();
    return () => {
      cancelAnimationFrame(raf);
      v.removeEventListener("play", on);
      v.removeEventListener("pause", off);
      v.removeEventListener("seeked", paint);
      v.removeEventListener("loadeddata", paint);
    };
  }, []);

  // On a phone, keep the current stage in view without moving the page.
  useEffect(() => {
    const ol = list.current, li = ol?.children[k] as HTMLElement | undefined;
    if (ol && li && ol.scrollWidth > ol.clientWidth) ol.scrollTo({ left: li.offsetLeft - ol.clientWidth / 2 + li.clientWidth / 2, behavior: "smooth" });
  }, [k]);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    stopped.current = !v.paused;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };
  const jump = (i: number) => {
    const v = video.current;
    if (!v) return;
    v.currentTime = STAGES[i][0] + 0.05;
    stopped.current = false;
    v.play().catch(() => {});
  };
  const full = () => {
    const v = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (document.fullscreenElement) document.exitFullscreen();
    else if (screen.current?.requestFullscreen) screen.current.requestFullscreen().catch(() => {});
    else v?.webkitEnterFullscreen?.(); // iPhone
  };

  return (
    <div>
      <motion.div ref={box} style={reduce ? undefined : { scale }} className="fr-box">
        <canvas ref={glow} width={32} height={18} aria-hidden className="fr-glow" />
        <div ref={screen} className="fr-screen">
          <video ref={video} src="/images/manufacturing/manufacturing-film.mp4" poster="/images/manufacturing/film-poster.webp" muted loop playsInline preload="metadata" onClick={toggle} aria-label="Film showing the stages of ice cream making" />
          <span className="fr-tag">Illustration</span>
          <div className="fr-under">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={k} initial={{ opacity: 0, y: reduce ? 0 : 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                <h3>{STAGES[k][1]}</h3>
                <p>{STAGES[k][2]}</p>
              </motion.div>
            </AnimatePresence>
            <div className="flex shrink-0 gap-2">
              <button type="button" onClick={toggle} aria-label={playing ? "Pause the film" : "Play the film"}>
                {playing ? <Pause size={20} fill="currentColor" strokeWidth={0} /> : <Play size={20} fill="currentColor" strokeWidth={0} className="ml-0.5" />}
              </button>
              <button type="button" onClick={full} aria-label="Full screen"><Maximize2 size={18} strokeWidth={1.8} /></button>
            </div>
          </div>
        </div>
        <canvas ref={mirror} width={256} height={49} aria-hidden className="fr-mirror" />
      </motion.div>
      <ol ref={list} className="fr-stages" aria-label="Stages in the film">
        {STAGES.map(([, name], i) => (
          <li key={name}><button type="button" onClick={() => jump(i)} aria-current={i === k}><i aria-hidden />{name}</button></li>
        ))}
      </ol>
    </div>
  );
}
