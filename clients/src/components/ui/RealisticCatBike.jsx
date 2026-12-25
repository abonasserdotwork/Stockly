import { useEffect, useRef } from "react";
import "./RealisticCatBike.css";

// Two layers cut from cat-bike-realistic.png:
// the cat + frame with the wheels removed, and one complete wheel (400x400, centred).
const BODY = "/assets/images/cat-bike-body.webp";
const WHEEL = "/assets/images/cat-bike-wheel.webp";

// Everything below is in the pixels of the 1536x1024 artwork
const W = 1536;
const H = 1024;
const WHEEL_HALF = 200; // half the wheel image
const TYRE_RADIUS = 198; // tyre radius inside the wheel image
// The bike is drawn slightly from the side, so each wheel is a slim ellipse (rx, ry)
const WHEELS = [
  { id: "rear", cx: 483, cy: 787.5, rx: 197, ry: 199.5 },
  { id: "front", cx: 1156, cy: 799, rx: 185.5, ry: 189 },
];
const ROLLING_RADIUS = 193; // average of both wheels

const TAIL_PIVOT = [597.6, 438.7];
const TAIL_POINTS = "255,136 503,136 562,344 592,373 607,407 607,453 570,457 503,475 255,490";

export default function RealisticCatBike() {
  const svgRef = useRef(null);

  // Match the spin to the ride: one turn per tyre circumference travelled, so the wheels never skid.
  useEffect(() => {
    const svg = svgRef.current;
    const rider = svg?.closest(".cat-bike-rider");
    if (!rider) return undefined;

    const sync = () => {
      const width = rider.offsetWidth;
      const rideSeconds = parseFloat(getComputedStyle(rider).animationDuration);
      if (!width || !rideSeconds) return;
      const distance = window.innerWidth + width * 1.05; // see stockly-ride-across
      const circumference = 2 * Math.PI * ROLLING_RADIUS * (width / W);
      svg.style.setProperty("--wheel-turn", `${(rideSeconds * circumference) / distance}s`);
    };

    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, []);

  const [px, py] = TAIL_PIVOT;
  const body = <image href={BODY} width={W} height={H} />;

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${W} ${H}`}
      className="block h-auto w-full overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="cat-bike-shadow">
          <stop offset="0" stopColor="#040a07" stopOpacity="0.85" />
          <stop offset="0.45" stopColor="#040a07" stopOpacity="0.45" />
          <stop offset="1" stopColor="#040a07" stopOpacity="0" />
        </radialGradient>
        <clipPath id="cat-tail-clip"><polygon points={TAIL_POINTS} /></clipPath>
        <clipPath id="cat-root-patch"><circle cx={px} cy={py} r="22" /></clipPath>
        <mask id="cat-no-tail" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
          <rect width={W} height={H} fill="#fff" />
          <polygon points={TAIL_POINTS} fill="#000" />
        </mask>
      </defs>

      {/* Shadows on the road: one soft pool under the bike, one tight contact patch per tyre */}
      <g fill="url(#cat-bike-shadow)">
        <ellipse cx="820" cy="990" rx="620" ry="34" opacity="0.7" />
        {WHEELS.map(({ id, cx, cy, ry }) => (
          <ellipse key={id} cx={cx} cy={cy + ry} rx="120" ry="13" />
        ))}
      </g>

      {/* 1. Wheels, behind the frame. The ellipse scale stays outside the spin, so they don't wobble. */}
      {WHEELS.map(({ id, cx, cy, rx, ry }) => (
        <g key={id} transform={`translate(${cx} ${cy}) scale(${rx / TYRE_RADIUS} ${ry / TYRE_RADIUS})`}>
          <g className="cat-bike-wheel">
            <image
              href={WHEEL}
              x={-WHEEL_HALF}
              y={-WHEEL_HALF}
              width={WHEEL_HALF * 2}
              height={WHEEL_HALF * 2}
            />
          </g>
        </g>
      ))}

      {/* 2. Tail: the clip lives INSIDE the rotating group, so the cut-out turns with the tail */}
      <g className="cat-bike-tail" style={{ transformOrigin: `${px}px ${py}px` }}>
        <g clipPath="url(#cat-tail-clip)">{body}</g>
      </g>

      {/* 3. Cat and frame without the tail, plus a tiny static patch that hides the seam at the root */}
      <g mask="url(#cat-no-tail)">{body}</g>
      <g clipPath="url(#cat-root-patch)">{body}</g>
    </svg>
  );
}
