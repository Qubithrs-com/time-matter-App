"use client";

import React, { useEffect, useRef } from "react";
import { animate, stagger } from "animejs";

export function MotionReveal({
  children,
  className = "",
  staggerSelector,
}: {
  children: React.ReactNode;
  className?: string;
  staggerSelector?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const animated = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !animated.current) {
            animated.current = true;
            const targets = staggerSelector
              ? el.querySelectorAll(staggerSelector)
              : el;
            animate(targets, {
              translateY: [20, 0],
              opacity: [0, 1],
              duration: 700,
              ease: "outExpo",
              delay: staggerSelector ? stagger(70) : 0,
            });
            observer.disconnect();
          }
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [staggerSelector]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
