"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";
import type { ImageAsset } from "@/content/images";
import { cn } from "@/lib/cn";
import { isReducedMotion } from "@/lib/media";
import { useShowOnce } from "./useInView";

type Props = {
  image: ImageAsset;
  /** next/image sizes, e.g. '100vw' or '(min-width: 768px) 95vw, 100vw' */
  sizes: string;
  /** the frame: give it a size or an aspect ratio (the photo fills it, object-cover) */
  className?: string;
  imgClassName?: string;
  /**
   * scroll parallax inside the frame, in px of travel (0 = off). The photo is over-scaled so it
   * never shows an edge and drifts from +range/2 to -range/2 as the frame crosses the viewport.
   * Off on phones (< 768px) and under reduced motion. ~80–140 suits full-width photos.
   */
  parallax?: number;
  /** seconds before the reveal starts */
  delay?: number;
  priority?: boolean;
  quality?: number;
  /** override the asset's object-position */
  position?: string;
};

/**
 * Photo reveal, once, when it scrolls into view: the frame un-clips bottom → top while the photo
 * settles from scale 1.12 → 1 (1400ms, ease [0.22, 1, 0.36, 1]; CSS [data-img-reveal] in
 * globals.css), with optional scroll parallax. Visible without JS; a plain fade under reduced
 * motion. Can also sit inside a Reveal / SectionReveal (it reveals on its own observer either way).
 *
 *   <ImageReveal image={images.getOnTheWater} sizes="100vw" parallax={120} className="aspect-[1360/837]" />
 */
export default function ImageReveal({
  image,
  sizes,
  className,
  imgClassName,
  parallax = 0,
  delay = 0,
  priority,
  quality = 80,
  position,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const moverRef = useRef<HTMLDivElement>(null);
  useShowOnce(ref);

  useEffect(() => {
    const frame = ref.current;
    const mover = moverRef.current;
    if (!frame || !mover || !parallax || isReducedMotion()) return;
    const mq = window.matchMedia("(min-width: 768px)");
    let raf = 0;
    let listening = false;
    const update = () => {
      raf = 0;
      if (!mq.matches) {
        mover.style.transform = "";
        return;
      }
      const r = frame.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the frame's top enters at the bottom, 1 when its bottom leaves at the top
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      mover.style.transform = `translate3d(0, ${((0.5 - p) * parallax).toFixed(1)}px, 0)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const attach = (on: boolean) => {
      if (on === listening) return;
      listening = on;
      if (on) {
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        onScroll();
      } else {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
      }
    };
    const io = new IntersectionObserver(
      (e) => attach(e.some((x) => x.isIntersecting)),
      { rootMargin: "200px 0px" },
    );
    io.observe(frame);
    mq.addEventListener?.("change", onScroll);
    return () => {
      io.disconnect();
      attach(false);
      mq.removeEventListener?.("change", onScroll);
      if (raf) cancelAnimationFrame(raf);
      mover.style.transform = "";
    };
  }, [parallax]);

  // the photo layer is taller than the frame by the travel, so the drift never uncovers an edge
  const overscan = parallax ? `${parallax}px` : "0px";
  return (
    // the observed frame carries no clip-path: Chrome's IntersectionObserver honours the target's
    // own clip-path, so a fully clipped (inset 100%) target would never report as intersecting.
    // The clip lives on the inner [data-img-reveal] layer, shown via the frame's [data-shown].
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      <div
        data-img-reveal
        className="absolute inset-0 overflow-hidden"
        style={{ "--rd": `${Math.round(delay * 1000)}ms` } as CSSProperties}
      >
        <div
          ref={moverRef}
          className={cn("absolute inset-x-0", parallax > 0 && "md:will-change-transform")}
          style={{
            top: `calc(${overscan} / -2)`,
            bottom: `calc(${overscan} / -2)`,
          }}
        >
          <div data-img-inner className="relative h-full w-full">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes={sizes}
              priority={priority}
              quality={quality}
              className={cn("object-cover", imgClassName)}
              style={{
                objectPosition: position ?? image.position ?? "50% 50%",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
