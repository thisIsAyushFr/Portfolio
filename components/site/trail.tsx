"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import {
  motion,
  useMotionTemplate,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";

import { SplitReveal } from "@/components/motion/split-reveal";
import { Label } from "@/components/ui/primitives";
import { PrivateRepoNote } from "@/components/ui/private-repo-note";
import { ProjectShot } from "@/components/ui/project-shot";
import { Reveal } from "@/components/ui/reveal";
import { FEATURED_COUNT, PROJECTS, type Project } from "@/lib/data";
import { useReducedMotion } from "@/lib/motion";

/** Card colours, cycled in order. Each must stand out from the deep backdrop. */
const THEMES = [
  "bg-cream text-ink",
  "bg-accent text-cream-light",
  "bg-sage text-ink",
  "bg-olive text-cream-light",
  "bg-ink text-cream",
];

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const pad = (n: number): string => String(n).padStart(2, "0");

/**
 * Featured projects. Two layouts, switched in CSS so nothing changes after
 * the page loads:
 * - lg and up: a sideways gallery pinned while you scroll down
 *   (`TrailPinned`).
 * - Phones and tablets: a row of cards you swipe through, snapping card by
 *   card (`TrailCarousel`).
 */
export function Trail(): ReactNode {
  const featured = PROJECTS.slice(0, FEATURED_COUNT);
  const reducedMotion = useReducedMotion();

  return (
    <div className="bg-deep text-cream">
      <section className="grid-w pt-28 pb-16 md:pt-44 md:pb-24">
        <Reveal className="col-span-full flex flex-col items-center text-center">
          <Label>Selected work</Label>
          <h2 className="t-l mt-8 md:mt-10">
            <SplitReveal lines={["The trail", "I’ve built"]} />
          </h2>
          <p className="t-body mt-8 max-w-[38ch] md:mt-10">
            A few projects across software, AI, and research &mdash; each one
            a step further down the path.
          </p>
        </Reveal>
      </section>

      <TrailCarousel featured={featured} />

      <div className="hidden lg:block">
        {reducedMotion ? (
          <ol className="flex flex-col gap-6 px-[var(--margin)] pb-24">
            {featured.map((project, index) => (
              <li key={project.id}>
                <TrailCard
                  project={project}
                  index={index}
                  total={featured.length}
                  variant="static"
                />
              </li>
            ))}
          </ol>
        ) : (
          <TrailPinned featured={featured} />
        )}
      </div>
    </div>
  );
}

/**
 * The section pins while vertical scrolling slides the cards sideways. The
 * track is padded so the first card is centred at progress 0 and the last at
 * progress 1, which means card `i` is centred at progress `i / (total - 1)`.
 */
function TrailPinned({ featured }: { featured: Project[] }): ReactNode {
  const total = featured.length;
  const ref = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  const x = useMotionTemplate`calc(${scrollYProgress} * (100vw - 100%))`;
  const barScale = useTransform(() => scrollYProgress.get());
  const current = useTransform(() =>
    String(Math.round(scrollYProgress.get() * (total - 1)) + 1).padStart(2, "0")
  );

  return (
    <section
      ref={ref}
      aria-label="Featured projects"
      className="relative"
      style={{ height: `${total * 70 + 100}vh` }}
    >
      <div className="h-pin sticky top-0 flex flex-col overflow-hidden pb-16">
        {/* Ruler: at the top, so the section pill at the bottom never covers it. */}
        <div
          aria-hidden="true"
          className="flex items-center gap-4 px-[var(--margin)] pt-24"
        >
          <motion.span className="t-h7 tabular-nums">{current}</motion.span>
          <div className="h-0.5 flex-1 bg-cream/20">
            <motion.div
              style={{ scaleX: barScale }}
              className="h-full origin-left bg-sage"
            />
          </div>
          <span className="t-h7 tabular-nums opacity-60">{pad(total)}</span>
        </div>

        <motion.ol
          style={{ x }}
          className="flex w-max flex-1 items-center gap-[3vw] px-[14vw] will-change-transform"
        >
          {featured.map((project, index) => (
            <li key={project.id} className="w-[72vw] shrink-0">
              <TrailCard
                project={project}
                index={index}
                total={total}
                variant="pinned"
                progress={scrollYProgress}
              />
            </li>
          ))}
        </motion.ol>
      </div>
    </section>
  );
}

/**
 * Phones and tablets: a native swipe row that snaps card by card, with a
 * counter, a progress bar and previous/next buttons. Spacers before the first
 * card and after the last (globals.css `.trail-carousel`) let every card,
 * including the ends, snap to the centre.
 */
function TrailCarousel({ featured }: { featured: Project[] }): ReactNode {
  const total = featured.length;
  const reducedMotion = useReducedMotion();
  const track = useRef<HTMLOListElement | null>(null);
  const { scrollXProgress } = useScroll({ container: track });
  // iOS rubber-banding can push the raw progress past 0..1.
  const progress = useTransform(() => clamp(scrollXProgress.get(), 0, 1));
  const barScale = useTransform(() => progress.get());
  const [index, setIndex] = useState(0);

  useMotionValueEvent(progress, "change", (value) => {
    const next = Math.round(value * (total - 1));
    if (next !== index) setIndex(next);
  });

  function go(target: number): void {
    const ol = track.current;
    const li = ol?.querySelectorAll<HTMLLIElement>(":scope > li")[target];
    if (!ol || !li) return;
    ol.scrollTo({
      left: li.offsetLeft - (ol.clientWidth - li.offsetWidth) / 2,
      behavior: reducedMotion ? "instant" : "smooth",
    });
  }

  const button =
    "focus-ring flex h-12 w-12 items-center justify-center rounded-full border border-cream/40 transition-colors duration-300 enabled:hover:border-sage enabled:hover:bg-sage enabled:hover:text-ink disabled:opacity-30";

  return (
    <section aria-label="Featured projects" className="pb-20 md:pb-28 lg:hidden">
      <div
        aria-hidden="true"
        className="flex items-center gap-4 px-[var(--margin)]"
      >
        <span className="t-h7 tabular-nums">{pad(index + 1)}</span>
        <div className="h-0.5 flex-1 bg-cream/20">
          <motion.div
            style={{ scaleX: barScale }}
            className="h-full origin-left bg-sage"
          />
        </div>
        <span className="t-h7 tabular-nums opacity-60">{pad(total)}</span>
      </div>

      <ol id="trail-carousel" ref={track} className="trail-carousel">
        {featured.map((project, i) => (
          <li key={project.id}>
            <TrailCard
              project={project}
              index={i}
              total={total}
              variant="carousel"
              {...(reducedMotion ? {} : { progress })}
            />
          </li>
        ))}
      </ol>

      <div className="flex items-center justify-center gap-4 px-[var(--margin)]">
        <button
          type="button"
          aria-label="Previous project"
          aria-controls="trail-carousel"
          disabled={index === 0}
          onClick={() => go(index - 1)}
          className={button}
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Next project"
          aria-controls="trail-carousel"
          disabled={index === total - 1}
          onClick={() => go(index + 1)}
          className={button}
        >
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

function TrailCard({
  project,
  index,
  total,
  variant,
  progress,
}: {
  project: Project;
  index: number;
  total: number;
  variant: "pinned" | "carousel" | "static";
  /** Drives the off-centre shrink and dim. Omitted with reduced motion. */
  progress?: MotionValue<number>;
}): ReactNode {
  const carousel = variant === "carousel";
  // How far this card is from the centre, in cards: -1 (one to the right of
  // centre) .. 0 (centred) .. 1 (one to the left).
  // Function-form transforms: see the scroll-timeline note in hero.tsx.
  const offset = (): number =>
    progress ? clamp(progress.get() * (total - 1) - index, -1, 1) : 0;

  // The swipe row shrinks and dims a little less, and doesn't tilt.
  const scale = useTransform(
    () => 1 - Math.abs(offset()) * (carousel ? 0.06 : 0.1)
  );
  const rotate = useTransform(() => (carousel ? 0 : offset() * -3));
  const dim = useTransform(() => Math.abs(offset()) * (carousel ? 0.35 : 0.45));

  const detailsHref = `/projects#${project.id}`;

  return (
    <motion.article
      style={progress ? { scale, rotate } : {}}
      className={`relative w-full overflow-hidden rounded-[1.75rem] p-5 shadow-[0_30px_60px_-30px_rgba(20,26,10,0.7)] ${
        carousel
          ? "flex h-full flex-col gap-5 sm:p-7"
          : "grid grid-cols-12 content-center gap-x-10 gap-y-5 rounded-[2rem] p-10"
      } ${variant === "pinned" ? "h-[min(74vh,44rem)]" : ""} ${
        THEMES[index % THEMES.length]
      }`}
    >
      {/* Screenshot */}
      <div className={carousel ? "" : "col-span-7"}>
        <Link
          href={detailsHref}
          data-cursor="view"
          aria-label={`${project.title}: details`}
          className="focus-ring group block rounded-lg"
        >
          <ProjectShot
            project={project}
            sizes={carousel ? "(min-width: 640px) 34rem, 85vw" : "42vw"}
            drift={!carousel}
          />
        </Link>
      </div>

      {/* Text */}
      <div className={`flex min-h-0 flex-col ${carousel ? "flex-1" : "col-span-5"}`}>
        <div className="flex items-center gap-4">
          <p className="t-label">
            {String(index + 1).padStart(2, "0")} /{" "}
            {String(total).padStart(2, "0")}
          </p>
          <div aria-hidden="true" className="flex gap-1.5">
            {Array.from({ length: total }, (_, tick) => (
              <span
                key={tick}
                className={`h-1 w-6 bg-current ${
                  tick <= index ? "opacity-100" : "opacity-25"
                }`}
              />
            ))}
          </div>
        </div>

        <h3
          className={`t-h1 mt-4 !text-[clamp(1.9rem,3.5vw,4rem)] ${carousel ? "" : "mt-6"}`}
        >
          {project.title}
        </h3>
        <p className={`t-h7 mt-3 ${carousel ? "" : "mt-5"}`}>{project.tagline}</p>
        <p className={`t-body mt-2 ${carousel ? "line-clamp-5" : "mt-4"}`}>
          {project.summary ?? project.description}
        </p>

        {carousel ? (
          <p className="t-label mt-3 opacity-70">{project.meta}</p>
        ) : null}
        <ul className={`mt-5 flex-wrap gap-2 ${carousel ? "hidden" : "flex"}`}>
          {project.meta.split(" · ").map((tag) => (
            <li
              key={tag}
              className="t-label border border-current/40 px-2.5 py-2"
            >
              {tag}
            </li>
          ))}
        </ul>

        <div
          className={`flex flex-wrap gap-x-6 gap-y-3 ${carousel ? "mt-auto pt-5" : "mt-7"}`}
        >
          {project.live && (
            <TrailLink href={project.live}>
              {project.liveLabel ?? "Live demo"}
            </TrailLink>
          )}
          {project.github && (
            <TrailLink href={project.github}>GitHub</TrailLink>
          )}
          <TrailLink href={detailsHref}>Details</TrailLink>
        </div>
        {project.privateRepo && <PrivateRepoNote className="mt-3" />}
      </div>

      {/* Darkens the card while it is off-centre. */}
      {progress && (
        <motion.div
          aria-hidden="true"
          style={{ opacity: dim }}
          className="pointer-events-none absolute inset-0 bg-ink"
        />
      )}
    </motion.article>
  );
}

function TrailLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}): ReactNode {
  const external = href.startsWith("http");
  const className =
    "focus-ring tap-target t-h8 group inline-flex items-center gap-1.5 border-b border-current pb-1";
  const arrow = (
    <ArrowUpRight
      className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      aria-hidden="true"
    />
  );

  if (!external) {
    return (
      <Link href={href} className={className}>
        {children}
        {arrow}
      </Link>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
      {arrow}
    </a>
  );
}
