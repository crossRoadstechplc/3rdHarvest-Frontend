"use client";

import { useEffect, useRef } from "react";

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

/**
 * Counts every number in `value` up from 0 the first time it scrolls into view,
 * keeping the text around it: 1500, "7,000+", "30 to 40%", "2+ hours".
 * The server renders the final text, so it reads correctly without JS
 * and for anyone who prefers reduced motion.
 */
export function CountUp({ value, duration = 1600 }: { value: number | string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const text = typeof value === "number" ? fmt(value) : value;

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Split into text and numbers; odd indexes are the numbers.
    const parts = text.split(/(\d[\d,]*)/);
    const targets = parts.map((p, i) => (i % 2 ? Number(p.replace(/,/g, "")) : 0));
    const render = (k: number) => {
      el.textContent = parts.map((p, i) => (i % 2 ? fmt(targets[i] * k) : p)).join("");
    };

    render(0);
    let frame = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          render(1 - Math.pow(1 - t, 3));
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      el.textContent = text;
    };
  }, [text, duration]);

  return (
    <>
      <span ref={ref} aria-hidden className="tabular-nums">
        {text}
      </span>
      <span className="sr-only">{text}</span>
    </>
  );
}
