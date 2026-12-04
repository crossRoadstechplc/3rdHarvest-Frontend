"use client";

import { useEffect } from "react";

/**
 * Pops each `.icon-tile` in as it first scrolls into view, staggering tiles
 * that arrive together. Renders nothing; icons stay visible without JS or
 * when reduced motion is preferred.
 */
export function IconReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const tiles = Array.from(document.querySelectorAll<HTMLElement>(".icon-tile"));
    const io = new IntersectionObserver(
      (entries) => {
        entries
          .filter((e) => e.isIntersecting)
          .forEach((e, i) => {
            const el = e.target as HTMLElement;
            el.style.animationDelay = `${i * 90}ms`;
            el.classList.replace("tile-pending", "tile-in");
            io.unobserve(el);
          });
      },
      { threshold: 0.4, rootMargin: "0px 0px -8% 0px" },
    );

    tiles.forEach((el) => {
      el.classList.add("tile-pending");
      io.observe(el);
    });
    return () => {
      io.disconnect();
      tiles.forEach((el) => el.classList.remove("tile-pending", "tile-in"));
    };
  }, []);

  return null;
}
