"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";

import { scrollToTarget } from "@/components/layout/smooth-scroll";
import type { Project } from "@/lib/data";
import { MQ } from "@/lib/media";
import { EASE, useReducedMotion } from "@/lib/motion";

/**
 * A sticky list of project names beside the rows on wide screens. The project
 * on screen is highlighted, and clicking a name scrolls to it.
 *
 * It watches the rows itself, and only on screens wide enough to show it, so
 * phones don't re-render the whole list each time a row passes the middle.
 */
export function SideIndex({ projects }: { projects: Project[] }): ReactNode {
  const reducedMotion = useReducedMotion();
  const key = projects.map((project) => project.id).join(",");
  // Remember which list the index belongs to, so a new filter starts at 0.
  const [onScreen, setOnScreen] = useState({ key, index: 0 });
  const active = onScreen.key === key ? onScreen.index : 0;

  useEffect(() => {
    if (!window.matchMedia(MQ.xl).matches) return;
    const ids = key.split(",");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = ids.indexOf(entry.target.id);
          if (index >= 0) setOnScreen({ key, index });
        }
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );
    // Rows that are fading out still hold their id; give the new ones a frame.
    const frame = requestAnimationFrame(() => {
      for (const id of ids) {
        const row = document.getElementById(id);
        if (row) observer.observe(row);
      }
    });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [key]);

  function go(id: string): void {
    const row = document.getElementById(id);
    if (!row) return;
    scrollToTarget(row, { offset: -96 });
  }

  return (
    <nav aria-label="Projects on this page" className="hidden xl:block">
      <div className="h-pin sticky top-0 flex items-center pl-[var(--margin)]">
        <ul className="flex flex-col gap-1">
          <AnimatePresence mode="popLayout" initial={false}>
            {projects.map((project, index) => {
              const current = index === active;
              return (
                <motion.li
                  key={project.id}
                  layout={reducedMotion ? false : "position"}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: reducedMotion ? 0 : 0.4, ease: EASE }}
                >
                  <button
                    type="button"
                    onClick={() => go(project.id)}
                    aria-current={current ? "true" : undefined}
                    className={`focus-ring t-label relative flex items-center py-1.5 text-left transition-[opacity,padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      current
                        ? "pl-8 opacity-100"
                        : "pl-0 opacity-45 hover:opacity-100"
                    }`}
                  >
                    {current && (
                      <motion.span
                        layoutId="side-index-line"
                        aria-hidden="true"
                        transition={
                          reducedMotion
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 380, damping: 32 }
                        }
                        className="bg-accent absolute left-0 h-0.5 w-6"
                      />
                    )}
                    {project.title}
                  </button>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      </div>
    </nav>
  );
}
