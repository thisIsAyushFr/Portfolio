"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { getLenis } from "@/components/layout/smooth-scroll";
import { Magnetic } from "@/components/motion/magnetic";
import { RollText } from "@/components/motion/roll-text";
import { NAV_ITEMS, SOCIALS } from "@/lib/data";
import { MQ } from "@/lib/media";
import { EASE } from "@/lib/motion";

function isActive(pathname: string, href: string): boolean {
  return href === "/"
    ? pathname === "/"
    : pathname === href || pathname.startsWith(`${href}/`);
}

export function Header(): ReactNode {
  const pathname = usePathname();
  const { scrollY, scrollYProgress } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  // The menu remembers which page it was opened on, so it closes by itself
  // when a link navigates away.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  const setOpen = (next: boolean): void => setOpenAt(next ? pathname : null);
  const toggle = useRef<HTMLButtonElement | null>(null);
  const menu = useRef<HTMLDivElement | null>(null);

  useMotionValueEvent(scrollY, "change", (y) => {
    const previous = scrollY.getPrevious() ?? 0;
    setSolid(y > 40);
    setHidden(y > previous && y > 240);
  });

  // Tell other fixed UI (the /projects filter bar) whether the header shows.
  useEffect(() => {
    document.documentElement.dataset.header = hidden && !open ? "hidden" : "shown";
  }, [hidden, open]);

  // While the menu is open: lock the page, keep focus and screen readers in
  // the menu, and close on Escape or when the screen grows past the phone layout.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const lenis = getLenis();
    const background = ["main", "#contact", "footer"]
      .map((selector) => document.querySelector<HTMLElement>(selector))
      .filter((el): el is HTMLElement => el !== null);
    const toggleButton = toggle.current;

    root.style.overflow = "hidden";
    lenis?.stop();
    background.forEach((el) => {
      el.inert = true;
    });
    const focusFirst = window.setTimeout(() => {
      menu.current?.querySelector<HTMLElement>("a")?.focus();
    }, 50);

    function onKey(event: KeyboardEvent): void {
      if (event.key === "Escape") setOpenAt(null);
    }
    const desktop = window.matchMedia(MQ.md);
    function onResize(): void {
      if (desktop.matches) setOpenAt(null);
    }
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);

    return () => {
      window.clearTimeout(focusFirst);
      root.style.overflow = "";
      lenis?.start();
      background.forEach((el) => {
        el.inert = false;
      });
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
      toggleButton?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <>
      {/* Reading progress: a thin line that fills as the page scrolls. */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: scrollYProgress }}
        className="bg-sage fixed inset-x-0 top-0 z-[60] h-1 origin-left"
      />

      <motion.header
        initial={false}
        animate={{ y: hidden && !open ? "-130%" : "0%" }}
        transition={{ duration: 0.6, ease: EASE }}
        className="fixed inset-x-0 top-0 z-50 p-3 sm:p-4"
      >
        <div
          className={`text-ink flex h-14 items-center justify-between px-4 transition-colors duration-500 sm:px-5 ${
            solid || open ? "bg-cream-light" : "bg-transparent"
          }`}
        >
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="focus-ring t-h3 inline-flex h-11 items-center leading-none"
            aria-label="Ayush, home"
          >
            Ayush
          </Link>

          <nav aria-label="Primary" className="hidden md:block">
            <ul className="flex items-center gap-8">
              {NAV_ITEMS.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className="focus-ring t-h8 group relative inline-block py-2"
                    >
                      <RollText>{item.label}</RollText>
                      <span
                        aria-hidden="true"
                        className={`bg-accent absolute inset-x-0 bottom-0 h-px origin-left transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 ${
                          active ? "scale-x-100" : "scale-x-0"
                        }`}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            {/* Shown on phones too: the quickest way to get in touch. */}
            <Magnetic>
              <a
                href={`mailto:${SOCIALS.email}`}
                className="focus-ring t-h8 bg-accent text-cream-light hover:bg-ink inline-flex h-11 items-center px-3.5 whitespace-nowrap transition-colors duration-300 sm:px-4"
              >
                <RollText>Let&rsquo;s talk</RollText>
              </a>
            </Magnetic>
            <button
              ref={toggle}
              type="button"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              {...(open ? { "aria-controls": "mobile-menu" } : {})}
              className="focus-ring t-h8 border-ink h-11 cursor-pointer border px-3.5 sm:px-4 md:hidden"
            >
              {open ? "Close" : "Menu"}
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menu}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease: EASE }}
            className="bg-deep text-cream fixed inset-0 z-40 flex flex-col justify-between px-5 pt-28 pb-8 md:hidden"
          >
            <nav aria-label="Mobile">
              <ul className="flex flex-col gap-2">
                {NAV_ITEMS.map((item, index) => (
                  <motion.li
                    key={item.href}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.6,
                      delay: 0.15 + index * 0.07,
                      ease: EASE,
                    }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={
                        isActive(pathname, item.href) ? "page" : undefined
                      }
                      className="focus-ring t-l aria-[current=page]:text-sage block"
                    >
                      {item.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </nav>

            <div className="t-h8 flex flex-wrap gap-x-6 [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center">
              <a href={`mailto:${SOCIALS.email}`} className="focus-ring">
                Email
              </a>
              <a
                href={SOCIALS.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring"
              >
                LinkedIn
              </a>
              <a
                href={SOCIALS.github}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring"
              >
                GitHub
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
