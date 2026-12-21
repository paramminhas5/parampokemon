"use client";
import { useEffect, useRef } from "react";

// Muted looping clip. Calls play() on mount because some browsers skip autoplay on server-rendered video.
export default function LoopVideo({ src, poster, label, className }: { src: string; poster: string; label: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    v.play().catch(() => {});
  }, []);
  return <video ref={ref} className={className} src={src} poster={poster} autoPlay muted loop playsInline preload="metadata" aria-label={label} />;
}
