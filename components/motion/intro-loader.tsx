import type { CSSProperties, ReactNode } from "react";

/** One bar per palette colour, left to right. */
const BARS = ["bg-ink", "bg-deep", "bg-accent", "bg-sage"];

/**
 * Once-per-session intro: four colour bars cover the screen, then sweep up
 * and away one after another. The sweep is CSS (`intro-lift` in globals.css),
 * so it starts at the first paint; the inline script in lib/intro.ts removes
 * the loader when the last bar finishes, and skips it on later visits.
 * The timing there should stay close to INTRO_SECONDS in lib/motion.tsx.
 */
export function IntroLoader(): ReactNode {
  return (
    <div
      aria-hidden="true"
      className="intro-loader pointer-events-none fixed inset-0 z-[200] flex"
    >
      {BARS.map((colour, index) => (
        // Taller than the screen, with a rounded bottom that only shows once
        // the bar starts to lift.
        <span
          key={colour}
          {...(index === BARS.length - 1 ? { "data-last": "" } : {})}
          style={{ "--i": index } as CSSProperties}
          className={`-mx-px h-[118%] flex-1 [border-bottom-left-radius:50%_12vh] [border-bottom-right-radius:50%_12vh] ${colour}`}
        />
      ))}
    </div>
  );
}
