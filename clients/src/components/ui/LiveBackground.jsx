import { useEffect, useRef } from "react";
import { useTheme } from "../../context/ThemeContext";

// A canvas cannot read Tailwind classes, so these are the palette hex values
// from the design system (Forest, Sage, Sand, Amber, Lake).
const DOTS = {
  light: ["#3f7d5c", "#3f7d5c", "#8fb996", "#8fb996", "#d9a441", "#4f8ea3"],
  dark: ["#8fb996", "#8fb996", "#e9dfc7", "#d9a441", "#4f8ea3"],
};
const LINE_RGB = { light: "63,125,92", dark: "143,185,150" };
const GLOW_RGB = "143,185,150";

const LEVELS = {
  normal: { density: 15000, dotAlpha: 0.6, lineAlpha: 0.24, glowAlpha: 0.22 },
  subtle: { density: 32000, dotAlpha: 0.4, lineAlpha: 0.13, glowAlpha: 0.12 },
};

/**
 * Live background: drifting dots that connect with thin lines.
 * Near the cursor, the dots part like leaves and a web of lines reaches the pointer.
 *
 * Props:
 *  - tone: "light" (Mist pages) or "dark" (Pine sections)
 *  - subtle: calmer version for the dashboard
 *  - fixed: cover the whole screen behind the page (public pages)
 *
 * It listens to the pointer on `window`, so page content can sit on top of it.
 */

export default function LiveBackground({ tone: toneProp = "light", subtle = false, fixed = false }) {
  const { isDark } = useTheme();
  const tone = isDark ? "dark" : toneProp;
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const cfg = subtle ? LEVELS.subtle : LEVELS.normal;
    const palette = DOTS[tone];
    const lineRgb = LINE_RGB[tone];
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const LINK = 120; // max distance between two dots that get a line
    const PUSH = 110; // cursor pushes dots away inside this radius
    const REACH = 190; // cursor draws lines to dots inside this radius
    const GLOW = 170;

    let width = 0;
    let height = 0;
    let dots = [];
    let raf = 0;
    let running = false;
    let inView = true;
    const mouse = { x: 0, y: 0, active: false };

    function makeDot() {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.08 + Math.random() * 0.22;
      const bx = Math.cos(angle) * speed;
      const by = Math.sin(angle) * speed;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        bx,
        by,
        vx: bx,
        vy: by,
        r: 1.4 + Math.random() * 1.8,
        color: palette[Math.floor(Math.random() * palette.length)],
        pulse: Math.random() * Math.PI * 2,
      };
    }

    function step() {
      for (const d of dots) {
        // ease back to the dot's own drift
        d.vx += (d.bx - d.vx) * 0.03;
        d.vy += (d.by - d.vy) * 0.03;

        if (mouse.active) {
          const dx = d.x - mouse.x;
          const dy = d.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < PUSH && dist > 0.01) {
            const force = 1 - dist / PUSH;
            d.vx += (dx / dist) * force * 0.9;
            d.vy += (dy / dist) * force * 0.9;
          }
        }

        const speed = Math.hypot(d.vx, d.vy);
        if (speed > 3) {
          d.vx = (d.vx / speed) * 3;
          d.vy = (d.vy / speed) * 3;
        }

        d.x += d.vx;
        d.y += d.vy;
        d.pulse += 0.02;

        if (d.x < -20) d.x = width + 20;
        else if (d.x > width + 20) d.x = -20;
        if (d.y < -20) d.y = height + 20;
        else if (d.y > height + 20) d.y = -20;
      }
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);

      if (mouse.active) {
        const g = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, GLOW);
        g.addColorStop(0, `rgba(${GLOW_RGB},${cfg.glowAlpha})`);
        g.addColorStop(1, `rgba(${GLOW_RGB},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(mouse.x - GLOW, mouse.y - GLOW, GLOW * 2, GLOW * 2);
      }

      ctx.lineWidth = 1;
      for (let i = 0; i < dots.length; i++) {
        const a = dots[i];
        for (let j = i + 1; j < dots.length; j++) {
          const b = dots[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < LINK * LINK) {
            const alpha = (1 - Math.sqrt(d2) / LINK) * cfg.lineAlpha;
            ctx.strokeStyle = `rgba(${lineRgb},${alpha})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        if (mouse.active) {
          const dist = Math.hypot(a.x - mouse.x, a.y - mouse.y);
          if (dist < REACH) {
            const alpha = (1 - dist / REACH) * cfg.lineAlpha * 3;
            ctx.strokeStyle = `rgba(${lineRgb},${alpha})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }

      for (const d of dots) {
        ctx.globalAlpha = cfg.dotAlpha * (0.75 + 0.25 * Math.sin(d.pulse));
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function frame() {
      step();
      draw();
      raf = requestAnimationFrame(frame);
    }

    function sync() {
      const shouldRun = inView && !document.hidden && !reduceMotion;
      if (shouldRun && !running) {
        running = true;
        raf = requestAnimationFrame(frame);
      } else if (!shouldRun && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    }

    function resize() {
      const rect = wrap.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(Math.round((width * height) / cfg.density), 140);
      dots = Array.from({ length: count }, makeDot);
      draw(); // with reduced motion this single frame is all the person sees
    }

    function onMove(event) {
      const rect = wrap.getBoundingClientRect();
      mouse.x = event.clientX - rect.left;
      mouse.y = event.clientY - rect.top;
      mouse.active =
        mouse.x >= 0 && mouse.y >= 0 && mouse.x <= rect.width && mouse.y <= rect.height;
    }
    const onLeave = () => {
      mouse.active = false;
    };
    const onPointerUp = (event) => {
      if (event.pointerType !== "mouse") mouse.active = false; // touch ends = no cursor
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(wrap);
    const intersection = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    intersection.observe(wrap);

    if (!reduceMotion) {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerup", onPointerUp, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }
    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      intersection.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onPointerUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [tone, subtle]);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className={`pointer-events-none overflow-hidden ${
        fixed ? "fixed inset-0 -z-10" : "absolute inset-0 z-0"
      }`}
    >
      {/* Soft colour clouds that drift slowly behind the dots */}
      <div className={subtle ? "opacity-60" : ""}>
        {tone === "light" ? (
          <>
            <div className="animate-blob absolute -left-24 -top-24 h-96 w-96 rounded-full bg-accent/25 blur-3xl" />
            <div className="animate-blob absolute -right-20 top-1/3 h-80 w-80 rounded-full bg-accent-warm/70 blur-3xl [animation-delay:-6s]" />
            <div className="animate-blob absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-info/10 blur-3xl [animation-delay:-12s]" />
          </>
        ) : (
          <>
            <div className="animate-blob absolute -left-16 -top-16 h-80 w-80 rounded-full bg-primary/40 blur-3xl" />
            <div className="animate-blob absolute -bottom-16 right-0 h-72 w-72 rounded-full bg-accent/15 blur-3xl [animation-delay:-9s]" />
          </>
        )}
      </div>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
