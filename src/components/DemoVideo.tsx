import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

export interface DemoVideoSource {
  src: string;
  type: string;
}

export interface DemoVideoProps {
  sources: DemoVideoSource[];
  poster: string;
  /** Accessible name describing what the video shows */
  label: string;
  /** Intrinsic size, so the poster reserves its space and nothing shifts */
  width: number;
  height: number;
  className?: string;
}

/**
 * A muted, looping product demo. Nothing downloads until it is needed
 * (preload="none"), and it plays only while on screen. With reduced motion it
 * never autoplays: the poster shows with native play controls. Controls stay
 * available either way, so moving content longer than five seconds can always
 * be paused (WCAG 2.2.2). A user's pause is respected when it scrolls back in.
 */
export default function DemoVideo({ sources, poster, label, width, height, className = '' }: DemoVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const inView = useRef(false);
  const pausedByUser = useRef(false);

  useEffect(() => {
    const video = ref.current;
    if (!video || prefersReducedMotion || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      inView.current = entry.isIntersecting;
      if (entry.isIntersecting) {
        if (!pausedByUser.current) video.play().catch(() => {});
      } else {
        video.pause();
      }
    }, { threshold: 0.25 });
    observer.observe(video);
    return () => {
      observer.disconnect();
      inView.current = false;
    };
  }, [prefersReducedMotion]);

  return (
    <video
      ref={ref}
      poster={poster}
      width={width}
      height={height}
      preload="none"
      muted
      loop
      playsInline
      controls
      aria-label={label}
      onPlay={() => { pausedByUser.current = false; }}
      onPause={() => { if (inView.current) pausedByUser.current = true; }}
      className={`block w-full h-auto bg-[#0C0D00] border border-[#262626] rounded-2xl ${className}`}
    >
      {sources.map(source => <source key={source.src} src={source.src} type={source.type} />)}
    </video>
  );
}
