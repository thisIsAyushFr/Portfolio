"use client";

import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  type MotionValue,
} from "motion/react";
import Image from "next/image";
import { useRef, type ReactNode, type RefObject } from "react";

import type { Project } from "@/lib/data";
import { MQ, useMediaQuery } from "@/lib/media";
import { useReducedMotion } from "@/lib/motion";

/**
 * A project screenshot inside a small browser window. Every screenshot has
 * its own colours and aspect ratio, so the shared chrome and the fixed 16:10
 * viewport are what make them sit together.
 *
 * `sizes` tells the browser how wide the window is drawn, so phones download
 * a small version of the image instead of the full screenshot.
 */
export function ProjectShot({
  project,
  sizes,
  eager = false,
  drift = true,
  className = "",
}: {
  project: Project;
  sizes: string;
  eager?: boolean;
  /** Let the picture drift slightly as it crosses the screen (desktop only). */
  drift?: boolean;
  className?: string;
}): ReactNode {
  const ref = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const wide = useMediaQuery(MQ.md);
  const touch = useMediaQuery(MQ.touch);
  const desktop = wide && !touch;
  const y = useMotionValue("0%");

  return (
    <div
      ref={ref}
      className={`bg-cream-light overflow-hidden rounded-lg shadow-[0_30px_60px_-30px_rgba(20,26,10,0.65)] ring-1 ring-black/10 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-2 group-hover:-rotate-1 ${className}`}
    >
      {/* The scroll tracking only exists where the drift is used, so phones
          don't measure every screenshot on every scroll frame. */}
      {drift && desktop && !reducedMotion && <DriftTracker target={ref} y={y} />}

      <div
        aria-hidden="true"
        className="relative flex h-7 items-center gap-1.5 px-3 sm:h-8"
      >
        <span className="bg-accent h-2 w-2 rounded-full" />
        <span className="bg-ink/25 h-2 w-2 rounded-full" />
        <span className="bg-ink/25 h-2 w-2 rounded-full" />
        <span className="text-ink/55 absolute inset-x-16 truncate text-center font-mono text-[10px] tracking-wide lowercase">
          {project.id}
        </span>
      </div>

      <div
        className={`relative aspect-[16/10] overflow-hidden ${
          project.contain ? "bg-white" : "bg-ink"
        }`}
      >
        <div className="h-full w-full transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]">
          <motion.div
            style={{ y }}
            className="relative h-full w-full scale-[1.1]"
          >
            <Image
              src={project.image}
              alt={project.imageAlt}
              fill
              sizes={sizes}
              loading={eager ? "eager" : "lazy"}
              draggable={false}
              className={project.contain ? "object-contain p-3" : "object-cover"}
              style={{
                objectPosition: project.focus ?? "50% 0%",
                ...(project.zoom
                  ? {
                      transform: `scale(${project.zoom.scale})`,
                      transformOrigin: project.zoom.origin,
                    }
                  : {}),
              }}
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
}

/** Moves the picture a few percent against its frame as it crosses the screen. */
function DriftTracker({
  target,
  y,
}: {
  target: RefObject<HTMLDivElement | null>;
  y: MotionValue<string>;
}): null {
  const { scrollYProgress } = useScroll({
    target,
    offset: ["start end", "end start"],
  });
  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    y.set(`${(progress - 0.5) * 8}%`);
  });
  return null;
}
