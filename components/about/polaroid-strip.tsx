"use client";

import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionStyle,
  type MotionValue,
} from "motion/react";
import Image, { type StaticImageData } from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";

import { introDelay, useReducedMotion } from "@/lib/motion";

import about1 from "@/public/about/about-1.png";
import about2 from "@/public/about/about-2.jpeg";
import about3 from "@/public/about/about-3.jpeg";
import about4 from "@/public/about/about-4.jpg";
import about5 from "@/public/about/about-5.jpeg";
import about6 from "@/public/about/about-6.jpg";

type Polaroid = {
  id: string;
  src: StaticImageData;
  rotate: number;
};

const PHOTOS: Polaroid[] = [
  { id: "a", src: about1, rotate: -8 },
  { id: "b", src: about2, rotate: 6 },
  { id: "c", src: about3, rotate: -4 },
  { id: "d", src: about4, rotate: 7 },
  { id: "e", src: about5, rotate: -6 },
  { id: "f", src: about6, rotate: 5 },
];

/** Width of one polaroid, and the gap between two, as CSS. */
const CARD_WIDTH = "clamp(5.5rem, 10vw, 8.5rem)";
const CARD_GAP = "0.75rem";
/** Phones and small tablets show the photos as two rows of three. */
const PER_ROW = 3;

type Preview = { photo: Polaroid; via: "hover" | "tap" };

function PolaroidCard({
  photo,
  index,
  scrollY,
  onPreview,
}: {
  photo: Polaroid;
  index: number;
  scrollY: MotionValue<number>;
  onPreview: (preview: Preview | null) => void;
}): ReactNode {
  const ref = useRef<HTMLButtonElement | null>(null);
  const reducedMotion = useReducedMotion();

  // 0 = the photos stacked in a pile, 1 = fanned out.
  const spread = useMotionValue(reducedMotion ? 1 : 0);
  useEffect(() => {
    if (reducedMotion) return;
    const run = animate(spread, 1, {
      type: "spring",
      stiffness: 90,
      damping: 15,
      delay: introDelay() + 0.25 + index * 0.06,
    });
    return () => run.stop();
  }, [spread, index, reducedMotion]);

  // How far this photo sits from the middle of its row, in photo widths.
  // Two rows of three below md, one row of six from md (the --fc variable
  // switches between them in CSS, so it is right before the page hydrates).
  const fromCentreInRow = (PER_ROW - 1) / 2 - (index % PER_ROW);
  const fromCentreInLine = (PHOTOS.length - 1) / 2 - index;
  const side = index % 2 === 0 ? 1 : -1;
  // Function-form transforms: see the scroll-timeline note in hero.tsx.
  const drift = (): number =>
    reducedMotion ? 0 : Math.min(1, scrollY.get() / 600);
  const pileX = useTransform(
    () =>
      `calc(var(--fc) * ${1 - spread.get()} * (${CARD_WIDTH} + ${CARD_GAP}))`
  );
  // Phones drift less (--drift-k), so the two rows don't run into each other.
  const driftY = useTransform(
    () => `calc(var(--drift-k) * ${drift() * side * -46 - drift() * 20}px)`
  );
  const rotate = useTransform(
    () =>
      side * 3 * (1 - spread.get()) +
      photo.rotate * spread.get() +
      drift() * side * 7
  );

  // Magnetic pull toward the mouse (mouse only).
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 220, damping: 18, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 220, damping: 18, mass: 0.6 });

  function handleMove(event: PointerEvent<HTMLButtonElement>): void {
    const el = ref.current;
    if (!el || event.pointerType !== "mouse") return;
    const rect = el.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const max = 18;
    const k = 0.25;
    mx.set(Math.max(-max, Math.min(max, dx * k)));
    my.set(Math.max(-max, Math.min(max, dy * k)));
  }

  function handleLeave(event: PointerEvent<HTMLButtonElement>): void {
    if (event.pointerType !== "mouse") return;
    mx.set(0);
    my.set(0);
    onPreview(null);
  }

  return (
    <motion.div
      initial={{ opacity: reducedMotion ? 1 : 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, delay: introDelay() + 0.1 }}
      style={
        {
          x: pileX,
          y: driftY,
          rotate,
          zIndex: PHOTOS.length - index,
          "--fc-row": fromCentreInRow,
          "--fc-line": fromCentreInLine,
        } as unknown as MotionStyle
      }
      className="relative shrink-0 [--fc:var(--fc-row)] md:[--fc:var(--fc-line)]"
    >
      <motion.button
        ref={ref}
        type="button"
        aria-label={`View photo ${index + 1}`}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") onPreview({ photo, via: "hover" });
        }}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        onClick={() => onPreview({ photo, via: "tap" })}
        style={{ x: sx, y: sy }}
        className="focus-ring relative block aspect-[3/4] w-[clamp(5.5rem,10vw,8.5rem)] bg-cream-light p-1.5 pb-5 shadow-[0_16px_30px_-16px_rgba(40,54,24,0.6)] ring-1 ring-ink/15"
      >
        <span className="relative block h-full w-full overflow-hidden">
          <Image
            src={photo.src}
            alt=""
            fill
            sizes="(min-width: 1360px) 136px, (min-width: 880px) 10vw, 88px"
            placeholder="blur"
            className="object-cover"
            draggable={false}
          />
        </span>
      </motion.button>
    </motion.div>
  );
}

export function PolaroidStrip(): ReactNode {
  const [preview, setPreview] = useState<Preview | null>(null);
  const { scrollY } = useScroll();

  // A tapped-open preview closes on Escape or as soon as the page scrolls.
  useEffect(() => {
    if (preview?.via !== "tap") return;
    const close = (): void => setPreview(null);
    function onKey(event: KeyboardEvent): void {
      if (event.key === "Escape") close();
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", close, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", close);
    };
  }, [preview]);

  const tapped = preview?.via === "tap";

  return (
    <>
      <div className="grid w-full grid-cols-3 justify-items-center gap-3 px-4 pb-4 [--drift-k:0.4] sm:px-8 sm:pb-6 md:flex md:flex-wrap md:items-start md:justify-center md:[--drift-k:1]">
        {PHOTOS.map((photo, i) => (
          <PolaroidCard
            key={photo.id}
            photo={photo}
            index={i}
            scrollY={scrollY}
            onPreview={setPreview}
          />
        ))}
      </div>

      <AnimatePresence>
        {preview && (
          <motion.div
            key={preview.photo.id}
            role={tapped ? "dialog" : undefined}
            aria-label={tapped ? "Photo preview" : undefined}
            aria-hidden={tapped ? undefined : true}
            onClick={tapped ? () => setPreview(null) : undefined}
            initial={{ opacity: 0, scale: 0.82 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className={`fixed inset-0 z-50 flex items-center justify-center p-6 ${
              tapped ? "cursor-zoom-out bg-ink/40" : "pointer-events-none"
            }`}
          >
            <div className="relative bg-cream-light p-2 pb-8 shadow-2xl ring-1 ring-ink/15">
              <Image
                src={preview.photo.src}
                alt=""
                sizes="(min-width: 768px) 60vw, 90vw"
                className="h-auto max-h-[72vh] w-auto max-w-[72vw] object-contain"
                draggable={false}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
