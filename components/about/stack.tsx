"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

type Chip = {
  label: string;
  slug: string;
  bg: string;
  fg: string;
  iconUrl?: string;
};

const CHIPS: Chip[] = [
  {
    label: "Python",
    slug: "python",
    bg: "#3776AB",
    fg: "#ffffff",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon@2.18.0/icons/python/python-original.svg",
  },
  {
    label: "Java",
    slug: "java",
    bg: "#5382A1",
    fg: "#ffffff",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon@2.18.0/icons/java/java-original.svg",
  },
  {
    label: "C",
    slug: "c",
    bg: "#3949AB",
    fg: "#ffffff",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon@2.18.0/icons/c/c-original.svg",
  },
  {
    label: "C++",
    slug: "cplusplus",
    bg: "#00599C",
    fg: "#ffffff",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon@2.18.0/icons/cplusplus/cplusplus-original.svg",
  },
  {
    label: "JavaScript",
    slug: "javascript",
    bg: "#F7DF1E",
    fg: "#111111",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon@2.18.0/icons/javascript/javascript-original.svg",
  },
  {
    label: "TypeScript",
    slug: "typescript",
    bg: "#3178C6",
    fg: "#ffffff",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon@2.18.0/icons/typescript/typescript-original.svg",
  },
  {
    label: "React",
    slug: "react",
    bg: "#20232A",
    fg: "#61DAFB",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon@2.18.0/icons/react/react-original.svg",
  },
  {
    label: "Node.js",
    slug: "nodejs",
    bg: "#339933",
    fg: "#ffffff",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon@2.18.0/icons/nodejs/nodejs-original.svg",
  },
  {
    label: "SQL",
    slug: "postgresql",
    bg: "#336791",
    fg: "#ffffff",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon@2.18.0/icons/postgresql/postgresql-original.svg",
  },
  {
    label: "HTML",
    slug: "html5",
    bg: "#E34F26",
    fg: "#ffffff",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon@2.18.0/icons/html5/html5-original.svg",
  },
  {
    label: "CSS",
    slug: "css3",
    bg: "#1572B6",
    fg: "#ffffff",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon@2.18.0/icons/css3/css3-original.svg",
  },
  {
    label: "GitHub",
    slug: "github",
    bg: "#181717",
    fg: "#ffffff",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon@2.18.0/icons/github/github-original.svg",
  },
  {
    label: "Git",
    slug: "git",
    bg: "#F05032",
    fg: "#ffffff",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon@2.18.0/icons/git/git-original.svg",
  },
  {
    label: "Microsoft Azure",
    slug: "azure",
    bg: "#0078D4",
    fg: "#ffffff",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon@2.18.0/icons/azure/azure-original.svg",
  },
  {
    label: "Tailwind CSS",
    slug: "tailwindcss",
    bg: "#06B6D4",
    fg: "#ffffff",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon@2.18.0/icons/tailwindcss/tailwindcss-original.svg",
  },
  {
    label: "Pandas",
    slug: "pandas",
    bg: "#150458",
    fg: "#ffffff",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon@2.18.0/icons/pandas/pandas-original.svg",
  },
  {
    label: "NumPy",
    slug: "numpy",
    bg: "#013243",
    fg: "#ffffff",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon@2.18.0/icons/numpy/numpy-original.svg",
  },
  {
    label: "OpenCV",
    slug: "opencv",
    bg: "#5C3EE8",
    fg: "#ffffff",
    iconUrl:
      "https://cdn.jsdelivr.net/gh/devicons/devicon@2.18.0/icons/opencv/opencv-original.svg",
  },
];

const CHIP_RADIUS = 14;
const ICON_RADIUS = 10;
const WALL_PAD = 16;

type ChipState = {
  chip: Chip;
  body: Matter.Body;
  width: number;
  height: number;
};

export function Stack(): ReactNode {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const measureRef = useRef<HTMLDivElement | null>(null);
  const chipRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [resetKey, setResetKey] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    const measure = measureRef.current;
    if (!container || !measure) return;

    let cancelled = false;
    let started = false;
    let cleanup: (() => void) | undefined;

    // Build the world the first time the box comes into view (so the drop is
    // actually seen), and pause the physics whenever it is off screen.
    let onScreen = false;
    let pause: ((paused: boolean) => void) | undefined;
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = Boolean(entry?.isIntersecting);
      if (onScreen && !started) {
        started = true;
        void build();
      }
      pause?.(!onScreen);
    });
    visibility.observe(container);

    async function build(): Promise<void> {
      const Matter = await import("matter-js");
      if (cancelled || !container || !measure) return;

      const {
        Engine,
        Runner,
        World,
        Bodies,
        Body,
        Mouse,
        MouseConstraint,
        Events,
        Query,
      } = Matter;

      const measureChildren = Array.from(measure.children) as HTMLElement[];
      const dims = measureChildren.map((el) => {
        const r = el.getBoundingClientRect();
        return { w: Math.max(80, r.width), h: Math.max(28, r.height) };
      });

      let width = container.clientWidth;
      let height = container.clientHeight;

      // Sleeping lets chips that have settled stop costing anything.
      const engine = Engine.create({ enableSleeping: true });
      engine.gravity.y = 1;
      const world = engine.world;

      const wallThickness = 400;

      const floor = Bodies.rectangle(
        width / 2,
        height - WALL_PAD + wallThickness / 2,
        width * 3,
        wallThickness,
        { isStatic: true }
      );

      const leftWall = Bodies.rectangle(
        WALL_PAD - wallThickness / 2,
        height / 2,
        wallThickness,
        height * 4,
        { isStatic: true }
      );

      const rightWall = Bodies.rectangle(
        width - WALL_PAD + wallThickness / 2,
        height / 2,
        wallThickness,
        height * 4,
        { isStatic: true }
      );

      World.add(world, [floor, leftWall, rightWall]);

      const states: ChipState[] = CHIPS.map((chip, i) => {
        const dim = dims[i] ?? { w: 120, h: 36 };
        const { w, h } = dim;
        const halfW = w / 2;
        const minX = WALL_PAD + halfW + 4;
        const maxX = width - WALL_PAD - halfW - 4;
        const x = minX + Math.random() * Math.max(1, maxX - minX);
        const y = -80 - i * 60 - Math.random() * 120;

        const body = Bodies.rectangle(x, y, w, h, {
          chamfer: { radius: CHIP_RADIUS },
          restitution: 0.35,
          friction: 0.5,
          frictionAir: 0.025,
          density: 0.0018,
          angle: (Math.random() - 0.5) * 0.4,
        });

        World.add(world, body);

        return { chip, body, width: w, height: h };
      });
      const bodies = states.map((state) => state.body);

      // Matter's mouse listens to the wheel and to touch on the whole box,
      // and cancels both, which stops the page scrolling over it. Take those
      // listeners off; mouse dragging keeps working.
      const mouse = Mouse.create(container);
      const handlers = mouse as unknown as Record<
        "mousedown" | "mousemove" | "mouseup" | "mousewheel",
        EventListener
      >;
      container.removeEventListener("wheel", handlers.mousewheel);
      container.removeEventListener("DOMMouseScroll", handlers.mousewheel);
      container.removeEventListener("touchstart", handlers.mousedown);
      container.removeEventListener("touchmove", handlers.mousemove);
      container.removeEventListener("touchend", handlers.mouseup);

      // Touch: a finger that lands on a chip drags it; anywhere else it
      // scrolls the page as normal.
      function onTouchStart(event: TouchEvent): void {
        const touch = event.touches[0];
        if (!touch || !container) return;
        const box = container.getBoundingClientRect();
        const point = { x: touch.clientX - box.left, y: touch.clientY - box.top };
        if (Query.point(bodies, point).length === 0) return;
        event.preventDefault();
        handlers.mousedown(event);
        container.addEventListener("touchmove", onTouchMove, { passive: false });
        container.addEventListener("touchend", onTouchEnd);
        container.addEventListener("touchcancel", onTouchEnd);
      }
      function onTouchMove(event: TouchEvent): void {
        event.preventDefault();
        handlers.mousemove(event);
      }
      function onTouchEnd(event: TouchEvent): void {
        handlers.mouseup(event);
        container?.removeEventListener("touchmove", onTouchMove);
        container?.removeEventListener("touchend", onTouchEnd);
        container?.removeEventListener("touchcancel", onTouchEnd);
      }
      container.addEventListener("touchstart", onTouchStart, { passive: false });

      const mouseConstraint = MouseConstraint.create(engine, {
        mouse,
        constraint: {
          stiffness: 0.2,
          damping: 0.2,
          render: { visible: false },
        },
      });

      World.add(world, mouseConstraint);

      Events.on(mouseConstraint, "startdrag", () => {
        container.style.cursor = "grabbing";
      });

      Events.on(mouseConstraint, "enddrag", () => {
        container.style.cursor = "grab";
      });

      const runner = Runner.create();

      // Move the chips after each physics step (no second animation loop).
      Events.on(runner, "afterTick", () => {
        for (let i = 0; i < states.length; i++) {
          const s = states[i];
          const el = chipRefs.current[i];
          if (!s || !el || s.body.isSleeping) continue;
          const { x, y } = s.body.position;
          el.style.transform = `translate3d(${x - s.width / 2}px, ${
            y - s.height / 2
          }px, 0) rotate(${s.body.angle}rad)`;
        }
      });

      let running = false;
      pause = (paused) => {
        if (paused && running) {
          Runner.stop(runner);
          running = false;
        } else if (!paused && !running) {
          Runner.run(runner, engine);
          running = true;
        }
      };
      pause(!onScreen);

      const onResize = (): void => {
        const newW = container.clientWidth;
        const newH = container.clientHeight;

        if (newW === width && newH === height) return;

        Body.setPosition(floor, {
          x: newW / 2,
          y: newH - WALL_PAD + wallThickness / 2,
        });

        Body.setPosition(leftWall, {
          x: WALL_PAD - wallThickness / 2,
          y: newH / 2,
        });

        Body.setPosition(rightWall, {
          x: newW - WALL_PAD + wallThickness / 2,
          y: newH / 2,
        });

        width = newW;
        height = newH;
      };

      const ro = new ResizeObserver(onResize);
      ro.observe(container);

      cleanup = () => {
        ro.disconnect();
        pause = undefined;
        Runner.stop(runner);
        Events.off(runner, "afterTick");
        Events.off(mouseConstraint, "startdrag");
        Events.off(mouseConstraint, "enddrag");
        container.removeEventListener("mousedown", handlers.mousedown);
        container.removeEventListener("mousemove", handlers.mousemove);
        container.removeEventListener("mouseup", handlers.mouseup);
        container.removeEventListener("touchstart", onTouchStart);
        container.removeEventListener("touchmove", onTouchMove);
        container.removeEventListener("touchend", onTouchEnd);
        container.removeEventListener("touchcancel", onTouchEnd);
        World.clear(world, false);
        Engine.clear(engine);
      };
    }

    return () => {
      cancelled = true;
      visibility.disconnect();
      cleanup?.();
    };
  }, [resetKey]);

  return (
    <div>
      <h3 className="t-label mb-4 opacity-70">
        Stack &mdash; <span className="pointer-coarse:hidden">drag them around</span>
        <span className="hidden pointer-coarse:inline">drag a chip around</span>
      </h3>

      <div className="relative h-[22rem] overflow-hidden border border-current/30 sm:h-72">
        <button
          type="button"
          onClick={() => setResetKey((k) => k + 1)}
          aria-label="Reset stack"
          className="focus-ring absolute top-3 right-3 z-20 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-accent text-cream-light transition-transform duration-500 hover:-rotate-180"
        >
          <RotateCcw
            className="h-4 w-4"
            strokeWidth={2.25}
            aria-hidden="true"
          />
        </button>

        <div
          ref={measureRef}
          aria-hidden="true"
          className="pointer-events-none invisible absolute top-0 left-0 flex flex-wrap gap-2"
        >
          {CHIPS.map((chip) => (
            <ChipPill key={`m-${chip.label}`} chip={chip} measure />
          ))}
        </div>

        <div
          ref={containerRef}
          className="absolute inset-0 cursor-grab select-none"
        >
          {CHIPS.map((chip, i) => (
            <div
              key={`${resetKey}-${chip.label}`}
              ref={(el) => {
                chipRefs.current[i] = el;
              }}
              data-stack-chip
              className="pointer-events-none absolute top-0 left-0 will-change-transform"
              style={{
                transform: "translate3d(-9999px, -9999px, 0)",
              }}
            >
              <ChipPill chip={chip} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ChipPill({
  chip,
  measure = false,
}: {
  chip: Chip;
  /** The hidden copy used only to measure chip sizes: no icon download. */
  measure?: boolean;
}): ReactNode {
  return (
    <div
      className=" inline-flex items-center gap-2 p-1 pr-2 text-[15px] font-medium tracking-tight sm:text-[16px]"
      style={{
        backgroundColor: chip.bg,
        color: chip.fg,
        borderRadius: `${CHIP_RADIUS}px`,
      }}
    >
      <span
        className="inline-flex h-8 w-8 items-center justify-center bg-white/95"
        style={{ borderRadius: `${ICON_RADIUS}px` }}
        aria-hidden="true"
      >
        {!measure && chip.iconUrl && (
          // External SVG icons (devicon): next/image would not optimize them.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={chip.iconUrl}
            alt=""
            width={20}
            height={20}
            loading="lazy"
            className="h-5 w-5 object-contain"
            draggable={false}
          />
        )}
      </span>

      <span>{chip.label}</span>
    </div>
  );
}