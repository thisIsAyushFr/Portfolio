"use client";

import { useInView } from "motion/react";
import { useRef, type CSSProperties, type ReactNode } from "react";

/**
 * Heading text whose letters rise out of a mask, one after another, the
 * first time it scrolls into view. Pass one string per line. Screen readers
 * get the plain text; the animated letters are hidden from them.
 *
 * One in-view check per heading; the letters themselves are plain spans
 * animated by CSS (`.split-letter` in globals.css), which keeps phones from
 * creating hundreds of animation objects while the page loads.
 */
export function SplitReveal({
  lines,
  stagger = 0.022,
}: {
  lines: string[];
  stagger?: number;
}): ReactNode {
  const ref = useRef<HTMLSpanElement | null>(null);
  const shown = useInView(ref, { once: true, margin: "0px 0px -12% 0px" });
  let letterIndex = 0;

  return (
    <>
      <span className="sr-only">{lines.join(" ")}</span>
      <span
        ref={ref}
        aria-hidden="true"
        data-split=""
        {...(shown ? { "data-shown": "" } : {})}
        className="block"
      >
        {lines.map((line) => (
          <span key={line} className="block">
            {line.split(" ").map((word, wordIndex) => (
              <span key={`${word}-${wordIndex}`}>
                {wordIndex > 0 && " "}
                <span className="-mb-[0.12em] inline-block overflow-hidden pt-[0.08em] pb-[0.12em] align-bottom whitespace-nowrap">
                  {Array.from(word).map((letter, index) => (
                    <span
                      key={index}
                      className="split-letter"
                      style={{ "--d": `${letterIndex++ * stagger}s` } as CSSProperties}
                    >
                      {letter}
                    </span>
                  ))}
                </span>
              </span>
            ))}
          </span>
        ))}
      </span>
    </>
  );
}
