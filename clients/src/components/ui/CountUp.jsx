import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";

// Counts from 0 up to `to` once, when it scrolls into view.
export default function CountUp({ to, prefix = "", duration = 1.4 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!inView || !ref.current) return;
    const node = ref.current;
    const show = (value) => {
      node.textContent = `${prefix}${Math.round(value).toLocaleString("en-US")}`;
    };
    if (reduce) {
      show(to);
      return;
    }
    const controls = animate(0, to, { duration, ease: "easeOut", onUpdate: show });
    return () => controls.stop();
  }, [inView, reduce, to, prefix, duration]);

  return <span ref={ref}>{prefix}0</span>;
}
