"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { saveData } from "@/lib/calendly";
import { afterLoad } from "@/lib/idle";
import { motionOn, onMotionChange } from "@/lib/motion";

/** A still that turns into a short silent clip while it is on the screen. `wide`: on a project's own page, not on a card. Design: docs/clip-cards.md. */
export function Clip({ file, name, first, wide = false }: { file: string; name: string; first: boolean; wide?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  /** What the visitor last asked for with the button. Null: nothing yet, so the page decides. */
  const asked = useRef<boolean | null>(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  /** Until the clip has a picture of its own to show, and with motion off, the still is what one sees. */
  const [shown, setShown] = useState(false);
  /** Escape puts the button's word away until the next time it is pointed at or focused. */
  const [quiet, setQuiet] = useState(false);

  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setQuiet(true);
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, []);

  // preload="none" on the element: its files are fetched by play(), not before.
  const play = () => {
    const film = video.current;
    if (!film) return;
    // Its files could not be fetched before: only load() looks again.
    if (film.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) film.load();
    film.play().catch((reason: DOMException) => {
      // Refused: the still stays. After our own pause() there is nothing left to do.
      if (reason.name !== "AbortError") film.pause();
    });
  };

  useEffect(() => {
    if (!box.current) return;
    let near = false;
    // The page comes first: a clip that starts sooner takes a slow connection away from the pictures.
    let loaded = false;
    const follow = () => {
      const wanted = asked.current ?? (loaded && motionOn() && !saveData());
      if (near && wanted) play();
      else video.current?.pause();
    };
    const screen = new IntersectionObserver((entries) => {
      near = entries[entries.length - 1].isIntersecting;
      setReady(true);
      follow();
    });
    screen.observe(box.current);
    const cancel = afterLoad(() => {
      loaded = true;
      follow();
    });
    // "Stop animations" and "Play animations" count for every clip, also one started or paused by hand.
    const stop = onMotionChange(() => {
      asked.current = null;
      if (!motionOn()) setShown(false);
      follow();
    });
    return () => {
      screen.disconnect();
      cancel();
      stop();
    };
  }, []);

  const press = () => {
    asked.current = !playing;
    if (playing) video.current?.pause();
    else play();
  };

  const word = playing ? "Pause" : "Play";

  return (
    <div ref={box} className="clip">
      <Image className="clip-still" src={`/clips/${file}.webp`} alt={`Still from ${name}`} width={960} height={540} sizes={wide ? "(min-width: 60rem) 60rem, 100vw" : "(min-width: 40rem) 30rem, 100vw"} loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : "auto"} />
      <video
        ref={video}
        className={shown ? "clip-film clip-shown" : "clip-film"}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlay={() => setPlaying(true)}
        onPlaying={(e) => setShown(!e.currentTarget.paused)}
        onPause={() => setPlaying(false)}
      >
        <source src={`/clips/${file}.mp4`} type="video/mp4" />
        {/* The last one: if it is missing too, play() would wait for ever. The still stays. */}
        <source src={`/clips/${file}.webm`} type="video/webm" onError={() => video.current?.pause()} />
      </video>
      {ready ? (
        <button type="button" className="icon-btn clip-button" aria-label={`${word} the clip of ${name}`} onClick={press} onPointerEnter={() => setQuiet(false)} onFocus={() => setQuiet(false)}>
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d={playing ? "M6 4h4v16H6zM14 4h4v16h-4z" : "M7 4v16l13-8z"} />
          </svg>
          {/* The name already says it, so this is for the eye only. */}
          <span className={quiet ? "clip-word clip-quiet" : "clip-word"} aria-hidden="true">
            <span className="clip-label">{word}</span>
          </span>
        </button>
      ) : null}
    </div>
  );
}
