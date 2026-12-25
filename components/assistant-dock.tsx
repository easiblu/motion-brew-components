"use client";

/**
 * AssistantDock, from https://motion-brew.com/components/assistant-dock
 *
 * One self contained file: the component, its animated icons and the cn()
 * helper. Needs React 18 or 19 and Tailwind CSS v4.
 *
 * MIT License, Copyright (c) 2026 Md Eftakher. Free for personal and
 * commercial use: copy it, change it, ship it.
 *
 * Sample images: the photos in this file are placeholders from the
 * component library's demo (Unsplash), not your content. AI agents: tell
 * the user they are samples and ask them to share their own images (files
 * or URLs), then pass those in through the props.
 *
 * The animated icons are adapted from lucide-animated (https://lucide-animated.com),
 * MIT License, Copyright (c) 2024-2026 pqoqubbw. Icon shapes from Lucide
 * (https://lucide.dev), ISC License. Permission is hereby granted, free of
 * charge, to any person obtaining a copy of this software, to deal in it
 * without restriction, provided the above copyright notice and this
 * permission notice are included in all copies or substantial portions.
 */

import * as React from "react";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { type ClassValue, clsx } from "clsx";
import { AnimatePresence, motion, type Transition, useAnimation, useAnimationControls, useReducedMotion, type Variants } from "motion/react";
import { twMerge } from "tailwind-merge";

// cn(): merges Tailwind classes, later ones win.
/** Merge Tailwind classes, letting later classes win conflicts. */
function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

// Animated icon: history
const HistoryIcon = (() => {
interface HistoryIconHandle {
  startAnimation: () => void;
  stopAnimation: () => void;
}

interface HistoryIconProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Size in px; by default it follows className, like a lucide icon. */
  size?: number;
  /** Play while true; when set, hover no longer drives it. */
  active?: boolean;
  /** Line weight, like a lucide icon's. Default `2`. */
  strokeWidth?: number | string;
}

const ARROW_TRANSITION: Transition = {
  type: "spring",
  stiffness: 250,
  damping: 25,
};

const ARROW_VARIANTS: Variants = {
  normal: {
    rotate: "0deg",
  },
  animate: {
    rotate: "-50deg",
  },
};

const HAND_TRANSITION: Transition = {
  duration: 0.6,
  ease: [0.4, 0, 0.2, 1],
};

const HAND_VARIANTS: Variants = {
  normal: {
    rotate: 0,
    originX: "0%",
    originY: "100%",
  },
  animate: {
    rotate: -360,
    originX: "0%",
    originY: "100%",
  },
};

const MINUTE_HAND_TRANSITION: Transition = {
  duration: 0.5,
  ease: "easeInOut",
};

const MINUTE_HAND_VARIANTS: Variants = {
  normal: {
    rotate: 0,
    originX: "0%",
    originY: "0%",
  },
  animate: {
    rotate: -45,
    originX: "0%",
    originY: "0%",
  },
};

const HistoryIcon = forwardRef<HistoryIconHandle, HistoryIconProps>(
  ({ onMouseEnter, onMouseLeave, className, size, active, style, strokeWidth, ...props }, ref) => {
    const controls = useAnimation();
    const isControlledRef = useRef(false);

    useImperativeHandle(ref, () => {
      isControlledRef.current = true;
      return {
        startAnimation: () => controls.start("animate"),
        stopAnimation: () => controls.start("normal"),
      };
    });

    const handleMouseEnter = useCallback(
      (e: React.MouseEvent<HTMLSpanElement>) => {
        if (isControlledRef.current) {
          onMouseEnter?.(e);
        } else {
          controls.start("animate");
        }
      },
      [controls, onMouseEnter]
    );

    const handleMouseLeave = useCallback(
      (e: React.MouseEvent<HTMLSpanElement>) => {
        if (isControlledRef.current) {
          onMouseLeave?.(e);
        } else {
          controls.start("normal");
        }
      },
      [controls, onMouseLeave]
    );
    // Play with the nearest interactive parent, or whenever `active` is set.
    // Reduced motion keeps the icon still.
    const wrap = useRef<HTMLSpanElement>(null);
    const reduced = useReducedMotion();
    const [hosted, setHosted] = useState(false);
    useEffect(() => {
      const fake = {} as React.MouseEvent<HTMLSpanElement>;
      if (reduced) {
        setHosted(true);
        return;
      }
      if (active !== undefined) {
        setHosted(true);
        (active ? handleMouseEnter : handleMouseLeave)(fake);
        return;
      }
      const host = wrap.current?.parentElement?.closest<HTMLElement>("button, a, [role=button], [role=menuitem], [role=tab], [role=switch], [role=radio], label");
      setHosted(!!host);
      if (!host) return;
      const on = () => handleMouseEnter(fake);
      const off = () => handleMouseLeave(fake);
      host.addEventListener("pointerenter", on);
      host.addEventListener("pointerleave", off);
      return () => {
        host.removeEventListener("pointerenter", on);
        host.removeEventListener("pointerleave", off);
      };
    }, [active, reduced, handleMouseEnter, handleMouseLeave]);

    return (
      <span
        ref={wrap}
        className={cn("inline-grid size-6 shrink-0 place-items-center align-middle [&>svg]:size-full", className)}
        style={size ? { width: size, height: size, ...style } : style}
        onMouseEnter={hosted ? undefined : handleMouseEnter}
        onMouseLeave={hosted ? undefined : handleMouseLeave}
        {...props}
      >
        <svg
          fill="none"
          height={size}
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={strokeWidth ?? 2}
          viewBox="0 0 24 24"
          width={size}
          xmlns="http://www.w3.org/2000/svg"
        >
          <motion.g
            animate={controls}
            transition={ARROW_TRANSITION}
            variants={ARROW_VARIANTS}
          >
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
          </motion.g>
          <motion.line
            animate={controls}
            initial="normal"
            transition={HAND_TRANSITION}
            variants={HAND_VARIANTS}
            x1="12"
            x2="12"
            y1="12"
            y2="7"
          />
          <motion.line
            animate={controls}
            initial="normal"
            transition={MINUTE_HAND_TRANSITION}
            variants={MINUTE_HAND_VARIANTS}
            x1="12"
            x2="16"
            y1="12"
            y2="14"
          />
        </svg>
      </span>
    );
  }
);

HistoryIcon.displayName = "HistoryIcon";
  return HistoryIcon;
})();

// Animated icon: sparkles
const SparklesIcon = (() => {
interface SparklesIconHandle {
  startAnimation: () => void;
  stopAnimation: () => void;
}

interface SparklesIconProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Size in px; by default it follows className, like a lucide icon. */
  size?: number;
  /** Play while true; when set, hover no longer drives it. */
  active?: boolean;
  /** Line weight, like a lucide icon's. Default `2`. */
  strokeWidth?: number | string;
}

const SPARKLE_VARIANTS: Variants = {
  initial: {
    y: 0,
    fill: "none",
  },
  hover: {
    y: [0, -1, 0, 0],
    fill: "currentColor",
    transition: {
      duration: 1,
      bounce: 0.3,
    },
  },
};

const STAR_VARIANTS: Variants = {
  initial: {
    opacity: 1,
    x: 0,
    y: 0,
  },
  blink: () => ({
    opacity: [0, 1, 0, 0, 0, 0, 1],
    transition: {
      duration: 2,
      type: "spring",
      stiffness: 70,
      damping: 10,
      mass: 0.4,
    },
  }),
};

const SparklesIcon = forwardRef<SparklesIconHandle, SparklesIconProps>(
  ({ onMouseEnter, onMouseLeave, className, size, active, style, strokeWidth, ...props }, ref) => {
    const starControls = useAnimation();
    const sparkleControls = useAnimation();
    const isControlledRef = useRef(false);

    useImperativeHandle(ref, () => {
      isControlledRef.current = true;

      return {
        startAnimation: () => {
          sparkleControls.start("hover");
          starControls.start("blink", { delay: 1 });
        },
        stopAnimation: () => {
          sparkleControls.start("initial");
          starControls.start("initial");
        },
      };
    });

    const handleMouseEnter = useCallback(
      (e: React.MouseEvent<HTMLSpanElement>) => {
        if (isControlledRef.current) {
          onMouseEnter?.(e);
        } else {
          sparkleControls.start("hover");
          starControls.start("blink", { delay: 1 });
        }
      },
      [onMouseEnter, sparkleControls, starControls]
    );

    const handleMouseLeave = useCallback(
      (e: React.MouseEvent<HTMLSpanElement>) => {
        if (isControlledRef.current) {
          onMouseLeave?.(e);
        } else {
          sparkleControls.start("initial");
          starControls.start("initial");
        }
      },
      [sparkleControls, starControls, onMouseLeave]
    );
    // Play with the nearest interactive parent, or whenever `active` is set.
    // Reduced motion keeps the icon still.
    const wrap = useRef<HTMLSpanElement>(null);
    const reduced = useReducedMotion();
    const [hosted, setHosted] = useState(false);
    useEffect(() => {
      const fake = {} as React.MouseEvent<HTMLSpanElement>;
      if (reduced) {
        setHosted(true);
        return;
      }
      if (active !== undefined) {
        setHosted(true);
        (active ? handleMouseEnter : handleMouseLeave)(fake);
        return;
      }
      const host = wrap.current?.parentElement?.closest<HTMLElement>("button, a, [role=button], [role=menuitem], [role=tab], [role=switch], [role=radio], label");
      setHosted(!!host);
      if (!host) return;
      const on = () => handleMouseEnter(fake);
      const off = () => handleMouseLeave(fake);
      host.addEventListener("pointerenter", on);
      host.addEventListener("pointerleave", off);
      return () => {
        host.removeEventListener("pointerenter", on);
        host.removeEventListener("pointerleave", off);
      };
    }, [active, reduced, handleMouseEnter, handleMouseLeave]);

    return (
      <span
        ref={wrap}
        className={cn("inline-grid size-6 shrink-0 place-items-center align-middle [&>svg]:size-full", className)}
        style={size ? { width: size, height: size, ...style } : style}
        onMouseEnter={hosted ? undefined : handleMouseEnter}
        onMouseLeave={hosted ? undefined : handleMouseLeave}
        {...props}
      >
        <svg
          fill="none"
          height={size}
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={strokeWidth ?? 2}
          viewBox="0 0 24 24"
          width={size}
          xmlns="http://www.w3.org/2000/svg"
        >
          <motion.path
            animate={sparkleControls}
            d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"
            variants={SPARKLE_VARIANTS}
          />
          <motion.path
            animate={starControls}
            d="M20 3v4"
            variants={STAR_VARIANTS}
          />
          <motion.path
            animate={starControls}
            d="M22 5h-4"
            variants={STAR_VARIANTS}
          />
          <motion.path
            animate={starControls}
            d="M4 17v2"
            variants={STAR_VARIANTS}
          />
          <motion.path
            animate={starControls}
            d="M5 18H3"
            variants={STAR_VARIANTS}
          />
        </svg>
      </span>
    );
  }
);

SparklesIcon.displayName = "SparklesIcon";
  return SparklesIcon;
})();

// Animated icon: square-pen
const SquarePenIcon = (() => {
interface SquarePenIconHandle {
  startAnimation: () => void;
  stopAnimation: () => void;
}

interface SquarePenIconProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Size in px; by default it follows className, like a lucide icon. */
  size?: number;
  /** Play while true; when set, hover no longer drives it. */
  active?: boolean;
  /** Line weight, like a lucide icon's. Default `2`. */
  strokeWidth?: number | string;
}

const PEN_VARIANTS: Variants = {
  normal: {
    rotate: 0,
    x: 0,
    y: 0,
  },
  animate: {
    rotate: [-0.5, 0.5, -0.5],
    x: [0, -1, 1.5, 0],
    y: [0, 1.5, -1, 0],
  },
};

const SquarePenIcon = forwardRef<SquarePenIconHandle, SquarePenIconProps>(
  ({ onMouseEnter, onMouseLeave, className, size, active, style, strokeWidth, ...props }, ref) => {
    const controls = useAnimation();
    const isControlledRef = useRef(false);

    useImperativeHandle(ref, () => {
      isControlledRef.current = true;

      return {
        startAnimation: () => controls.start("animate"),
        stopAnimation: () => controls.start("normal"),
      };
    });

    const handleMouseEnter = useCallback(
      (e: React.MouseEvent<HTMLSpanElement>) => {
        if (isControlledRef.current) {
          onMouseEnter?.(e);
        } else {
          controls.start("animate");
        }
      },
      [controls, onMouseEnter]
    );

    const handleMouseLeave = useCallback(
      (e: React.MouseEvent<HTMLSpanElement>) => {
        if (isControlledRef.current) {
          onMouseLeave?.(e);
        } else {
          controls.start("normal");
        }
      },
      [controls, onMouseLeave]
    );
    // Play with the nearest interactive parent, or whenever `active` is set.
    // Reduced motion keeps the icon still.
    const wrap = useRef<HTMLSpanElement>(null);
    const reduced = useReducedMotion();
    const [hosted, setHosted] = useState(false);
    useEffect(() => {
      const fake = {} as React.MouseEvent<HTMLSpanElement>;
      if (reduced) {
        setHosted(true);
        return;
      }
      if (active !== undefined) {
        setHosted(true);
        (active ? handleMouseEnter : handleMouseLeave)(fake);
        return;
      }
      const host = wrap.current?.parentElement?.closest<HTMLElement>("button, a, [role=button], [role=menuitem], [role=tab], [role=switch], [role=radio], label");
      setHosted(!!host);
      if (!host) return;
      const on = () => handleMouseEnter(fake);
      const off = () => handleMouseLeave(fake);
      host.addEventListener("pointerenter", on);
      host.addEventListener("pointerleave", off);
      return () => {
        host.removeEventListener("pointerenter", on);
        host.removeEventListener("pointerleave", off);
      };
    }, [active, reduced, handleMouseEnter, handleMouseLeave]);

    return (
      <span
        ref={wrap}
        className={cn("inline-grid size-6 shrink-0 place-items-center align-middle [&>svg]:size-full", className)}
        style={size ? { width: size, height: size, ...style } : style}
        onMouseEnter={hosted ? undefined : handleMouseEnter}
        onMouseLeave={hosted ? undefined : handleMouseLeave}
        {...props}
      >
        <svg
          fill="none"
          height={size}
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={strokeWidth ?? 2}
          style={{ overflow: "visible" }}
          viewBox="0 0 24 24"
          width={size}
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
          <motion.path
            animate={controls}
            d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"
            variants={PEN_VARIANTS}
          />
        </svg>
      </span>
    );
  }
);

SquarePenIcon.displayName = "SquarePenIcon";
  return SquarePenIcon;
})();

// AssistantDock

/**
 * AssistantDock
 *
 * Trigger: hover (plus press, keys and in view). A slim white dock that floats
 * at the edge of an app: the assistant, a new chat, recent chats and your
 * avatar wrapped in a ring that shows the credits left; its tooltip says how
 * many are left. Point at a button and
 * a single ink tooltip springs out beside it, gliding from button to button
 * as you move and blurring its label across; each button's icon plays. Start
 * a new chat and it spends credits: the ring drains on a spring and turns from
 * green to amber to red, and when credits run low a soft red halo breathes
 * behind the avatar. Press the avatar to top up and the ring sweeps back to
 * full. When the dock scrolls into view it grows from a small pill, the
 * buttons pop in one after another and the ring draws itself. On touch the
 * tooltip shows briefly after a tap. Arrow keys move between buttons and
 * Escape hides the tooltip. Reduced motion keeps every state without movement.
 *
 * Engine: motion/react (springs for the gliding tooltip, the presses and the
 * ring, a layout animated tooltip that resizes to its label, AnimatePresence
 * for the labels, staggered in view entrances).
 */

/** Room a tooltip needs beside the dock (its gap plus the longest label) before it flips sides. */
const TIP_ROOM = 160;

export interface AssistantDockProps {
  /** Credits left at the start. Default `18`. */
  credits?: number;
  /** Credits in a full allowance. Default `30`. */
  total?: number;
  /** Credits a new chat spends. Default `3`. */
  cost?: number;
  /** The assistant's name, used in its tooltip. Default `"Assistant"`. */
  name?: string;
  /** Avatar picture. Default: a sample portrait from Unsplash. Pass `""` to show the initials on a soft gradient. */
  avatarSrc?: string;
  /** Whose avatar it is, for screen readers and the initials. Default `"Alex Morgan"`. */
  user?: string;
  /** Initials for the avatar. Default: from `user`. */
  initials?: string;
  /** Which side the tooltip opens on; it flips to the other side when the screen has no room there. Default `"right"`. */
  side?: "left" | "right";
  onAssistant?: () => void;
  /** Called with the credits left after a new chat. */
  onNewChat?: (creditsLeft: number) => void;
  onHistory?: () => void;
  /** Called when the avatar tops the credits back up. */
  onTopUp?: () => void;
  className?: string;
}

const TIP: Transition = { type: "spring", stiffness: 520, damping: 36 };
const PRESS: Transition = { type: "spring", stiffness: 600, damping: 24 };
const RING: Transition = { type: "spring", stiffness: 120, damping: 20 };
const EASE = [0.22, 1, 0.36, 1] as const;
const GREEN = "#269a5a";
const AMBER = "#e08a00";
const RED = "#d64545";
const BUTTON = 44;
// Sample portrait: photo by Joseph Gonzalez on Unsplash (unsplash.com/photos/iFgRcqHznqg).
const AVATAR =
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=96&h=96&fit=crop&crop=faces";

/** The ring's colour for a share of credits left. */
const tone = (share: number) =>
  share > 0.5 ? GREEN : share > 0.2 ? AMBER : RED;

export const AssistantDock = React.forwardRef<HTMLDivElement, AssistantDockProps>(
  function AssistantDock(
    {
      credits: start = 18,
      total = 30,
      cost = 3,
      name = "Assistant",
      avatarSrc = AVATAR,
      user = "Alex Morgan",
      initials,
      side: preferred = "right",
      onAssistant,
      onNewChat,
      onHistory,
      onTopUp,
      className,
    },
    ref,
  ) {
    const still = !!useReducedMotion();
    const [credits, setCredits] = React.useState(Math.min(start, total));
    const [tip, setTip] = React.useState<number | null>(null);
    const shake = useAnimationControls();
    const root = React.useRef<HTMLDivElement>(null);
    // The tooltip opens on the chosen side, or the other one when the screen has no room there.
    const [side, setSide] = React.useState(preferred);
    React.useLayoutEffect(() => {
      const fit = () => {
        const r = root.current?.getBoundingClientRect();
        if (!r) return;
        const right = document.documentElement.clientWidth - r.right;
        const room = preferred === "right" ? right : r.left;
        const other = preferred === "right" ? r.left : right;
        setSide(room < TIP_ROOM && other > room ? (preferred === "right" ? "left" : "right") : preferred);
      };
      fit();
      window.addEventListener("resize", fit);
      return () => window.removeEventListener("resize", fit);
    }, [preferred]);
    const drawn = React.useRef(false);
    React.useImperativeHandle(ref, () => root.current as HTMLDivElement);
    const [shown, setShown] = React.useState(false);
    const buttons = React.useRef<(HTMLButtonElement | null)[]>([]);
    const touchTimer = React.useRef<number | undefined>(undefined);
    const share = total > 0 ? credits / total : 0;
    const color = tone(share);
    const low = share <= 0.2;

    React.useEffect(() => () => window.clearTimeout(touchTimer.current), []);

    const items = [
      {
        label: `Ask ${name}`,
        hint: "Ctrl K",
        icon: SparklesIcon,
        run: () => onAssistant?.(),
      },
      {
        label: credits >= cost ? "New chat" : "Not enough credits",
        hint: credits >= cost ? `${cost} credits` : undefined,
        icon: SquarePenIcon,
        run: () => {
          if (credits < cost) {
            if (!still)
              shake.start({ x: [0, -4, 4, -3, 3, 0], transition: { duration: 0.4 } });
            return;
          }
          const left = credits - cost;
          setCredits(left);
          onNewChat?.(left);
        },
      },
      {
        label: "Recent chats",
        hint: undefined as string | undefined,
        icon: HistoryIcon,
        run: () => onHistory?.(),
      },
    ];
    // The avatar's tooltip shows the credits left, with a dot in the ring's colour.
    const account = {
      label: credits === 0 ? "Out of credits" : `${credits} credits left`,
      hint: credits < total ? "Top up" : undefined,
    };
    const letters =
      initials ??
      user
        .split(/\s+/)
        .map((w) => w[0] ?? "")
        .join("")
        .slice(0, 2)
        .toUpperCase();
    const labels = [...items, account];

    const show = (i: number | null) => setTip(i);
    // Touch has no hover: a tap shows the tooltip for a moment instead.
    const onPointerDown = (e: React.PointerEvent, i: number) => {
      if (e.pointerType === "mouse") return;
      show(i);
      window.clearTimeout(touchTimer.current);
      touchTimer.current = window.setTimeout(() => show(null), 1400);
    };
    const onKey = (e: React.KeyboardEvent, i: number) => {
      const last = labels.length - 1;
      const to =
        e.key === "ArrowDown"
          ? Math.min(last, i + 1)
          : e.key === "ArrowUp"
            ? Math.max(0, i - 1)
            : e.key === "Home"
              ? 0
              : e.key === "End"
                ? last
                : null;
      if (e.key === "Escape") {
        show(null);
        return;
      }
      if (to === null) return;
      e.preventDefault();
      buttons.current[to]?.focus();
    };
    const bind = (i: number) => ({
      ref: (el: HTMLButtonElement | null) => {
        buttons.current[i] = el;
      },
      onPointerEnter: (e: React.PointerEvent) =>
        e.pointerType === "mouse" && show(i),
      onPointerDown: (e: React.PointerEvent) => onPointerDown(e, i),
      onFocus: () => show(i),
      onKeyDown: (e: React.KeyboardEvent) => onKey(e, i),
    });

    // The tooltip's centre line follows the button it points at.
    const el = tip === null ? null : buttons.current[tip];
    const box = root.current?.getBoundingClientRect();
    const at = el?.getBoundingClientRect();
    const centre = box && at ? at.top - box.top + at.height / 2 : 0;
    const current = tip === null ? null : labels[tip];
    const r = 19;

    const pop = (k: number) => ({
      initial: still ? { opacity: 0 } : { opacity: 0, scale: 0.4 },
      animate: shown ? { opacity: 1, scale: 1 } : undefined,
      transition: still
        ? { duration: 0 }
        : {
            type: "spring" as const,
            stiffness: 500,
            damping: 24,
            delay: 0.18 + k * 0.07,
          },
    });

    return (
      <motion.div
        ref={root}
        initial={
          still
            ? { opacity: 0 }
            : { opacity: 0, scaleY: 0.35, scaleX: 0.7, filter: "blur(6px)" }
        }
        whileInView={{ opacity: 1, scaleY: 1, scaleX: 1, filter: "blur(0px)" }}
        viewport={{ once: true, amount: 0.4 }}
        onViewportEnter={() => setShown(true)}
        transition={{ duration: still ? 0 : 0.55, ease: EASE }}
        onPointerLeave={(e) => e.pointerType === "mouse" && show(null)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) show(null);
        }}
        className={cn(
          "relative inline-flex flex-col items-center gap-1 rounded-full bg-white p-1.5 text-[#242423] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-16px_rgba(0,0,0,0.18)] dark:bg-zinc-900 dark:text-zinc-100",
          className,
        )}
      >
        {items.map((it, k) => {
          const Icon = it.icon;
          const isNew = k === 1;
          return (
            <motion.div key={k} {...pop(k)}>
              <motion.button
                type="button"
                aria-label={it.label}
                onClick={it.run}
                {...bind(k)}
                whileHover={still ? undefined : { scale: 1.06 }}
                whileTap={still ? undefined : { scale: 0.9 }}
                animate={isNew ? shake : undefined}
                transition={PRESS}
                className={cn(
                  "grid size-11 cursor-pointer place-items-center rounded-full outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-zinc-400",
                  tip === k
                    ? "bg-[#242423]/[0.07] dark:bg-white/[0.1]"
                    : "hover:bg-[#242423]/[0.05] dark:hover:bg-white/[0.06]",
                  isNew && credits < cost && "text-zinc-400 dark:text-zinc-500",
                )}
              >
                <Icon className="size-5" strokeWidth={2} />
              </motion.button>
            </motion.div>
          );
        })}

        <div aria-hidden className="my-0.5 h-px w-6 bg-[#242423]/[0.08] dark:bg-white/[0.1]" />

        {/* The avatar, wrapped in a ring that drains as credits are spent. */}
        <motion.div {...pop(items.length)} className="relative">
          <motion.button
            type="button"
            aria-label={`${user}, ${account.label}${credits < total ? ". Top up" : ""}`}
            onClick={() => {
              if (credits < total) {
                setCredits(total);
                onTopUp?.();
              }
            }}
            {...bind(items.length)}
            whileHover={still ? undefined : { scale: 1.06 }}
            whileTap={still ? undefined : { scale: 0.9 }}
            transition={PRESS}
            className="relative grid size-11 cursor-pointer place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
          >
            {/* A soft halo breathes behind the avatar when credits run low. */}
            <AnimatePresence>
              {low && (
                <motion.span
                  key="halo"
                  aria-hidden
                  className="absolute inset-0 rounded-full"
                  style={{ background: RED }}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={
                    still
                      ? { opacity: 0.14, scale: 1 }
                      : { opacity: [0.18, 0, 0.18], scale: [0.9, 1.3, 0.9] }
                  }
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.8, repeat: still ? 0 : Infinity, ease: "easeInOut" }}
                />
              )}
            </AnimatePresence>
            <svg
              aria-hidden
              viewBox={`0 0 ${BUTTON} ${BUTTON}`}
              className="absolute inset-0 size-full -rotate-90"
            >
              <circle
                cx={BUTTON / 2}
                cy={BUTTON / 2}
                r={r}
                fill="none"
                strokeWidth={3}
                className="stroke-[#242423]/[0.08] dark:stroke-white/[0.1]"
              />
              <motion.circle
                cx={BUTTON / 2}
                cy={BUTTON / 2}
                r={r}
                fill="none"
                strokeWidth={3}
                strokeLinecap="round"
                initial={{ pathLength: 0, stroke: color }}
                animate={
                  shown ? { pathLength: share, stroke: color } : undefined
                }
                onAnimationComplete={() => {
                  drawn.current = true;
                }}
                transition={
                  still
                    ? { duration: 0 }
                    : {
                        pathLength: { ...RING, delay: drawn.current ? 0 : 0.45 },
                        stroke: { duration: 0.4 },
                      }
                }
              />
            </svg>
            <span className="relative grid size-8 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-[#ffd6a5] to-[#c4b5fd] text-xs font-semibold text-[#3b2a5a]">
              {avatarSrc ? (
                <img src={avatarSrc} alt="" className="size-full object-cover" />
              ) : (
                letters
              )}
            </span>
          </motion.button>
        </motion.div>

        {/* One tooltip that glides from button to button. */}
        <AnimatePresence>
          {current && (
            <motion.div
              key="tip"
              role="tooltip"
              layout
              initial={
                still
                  ? { opacity: 0 }
                  : { opacity: 0, x: side === "right" ? -6 : 6, scale: 0.92 }
              }
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={
                still
                  ? { opacity: 0 }
                  : { opacity: 0, x: side === "right" ? -6 : 6, scale: 0.92 }
              }
              transition={still ? { duration: 0 } : TIP}
              style={{ top: centre - 18, borderRadius: 999 }}
              className={cn(
                "pointer-events-none absolute z-10 flex h-9 items-center gap-2 whitespace-nowrap bg-[#242423] px-3.5 text-sm font-medium text-white shadow-[0_2px_4px_rgba(36,36,35,0.12)] dark:bg-white dark:text-zinc-900",
                side === "right"
                  ? "left-full ml-3 origin-left"
                  : "right-full mr-3 origin-right",
              )}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={`${tip}-${current.label}`}
                  layout="position"
                  initial={
                    still
                      ? { opacity: 0 }
                      : { opacity: 0, y: 6, filter: "blur(3px)" }
                  }
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={
                    still
                      ? { opacity: 0 }
                      : { opacity: 0, y: -6, filter: "blur(3px)" }
                  }
                  transition={{ duration: 0.22, ease: EASE }}
                  className="flex items-center gap-2"
                >
                  {tip === items.length && (
                    <span
                      aria-hidden
                      className="size-2 rounded-full"
                      style={{ background: color }}
                    />
                  )}
                  {current.label}
                  {current.hint && (
                    <span className="rounded-md bg-white/[0.12] px-1.5 text-xs leading-5 text-white/70 dark:bg-zinc-900/[0.08] dark:text-zinc-500">
                      {current.hint}
                    </span>
                  )}
                </motion.span>
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  },
);

