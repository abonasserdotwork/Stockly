// A cat riding a bike, drawn in SVG with the Stockly palette (no image file needed).
// Wheels and pedals spin with Tailwind's `animate-spin`; the cat bobs with `animate-bob`.
// `animate-bob` is defined in index.css. Purely decorative, so it is hidden from screen readers.
const spin =
  "[transform-box:fill-box] origin-center animate-spin [animation-duration:0.7s]";

function Wheel({ cx }) {
  return (
    <g className={spin}>
      <circle cx={cx} cy="100" r="24" className="fill-none stroke-accent-warm" strokeWidth="4" />
      <line x1={cx - 24} y1="100" x2={cx + 24} y2="100" className="stroke-accent-warm" strokeWidth="1.5" />
      <line x1={cx} y1="76" x2={cx} y2="124" className="stroke-accent-warm" strokeWidth="1.5" />
      <line x1={cx - 17} y1="83" x2={cx + 17} y2="117" className="stroke-accent-warm" strokeWidth="1.5" />
      <line x1={cx - 17} y1="117" x2={cx + 17} y2="83" className="stroke-accent-warm" strokeWidth="1.5" />
    </g>
  );
}

export default function CatBike({ className = "w-56 sm:w-72" }) {
  return (
    <svg viewBox="0 0 220 126" className={`h-auto ${className}`} aria-hidden="true">
      <Wheel cx={50} />
      <Wheel cx={170} />

      {/* Frame, seat and handlebar */}
      <path
        d="M50 100 L98 100 L82 64 L50 100 M82 64 L148 64 L98 100 M148 64 L170 100 M148 64 L152 48 L164 48"
        className="fill-none stroke-accent"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1="72" y1="61" x2="92" y2="61" className="stroke-accent-warm" strokeWidth="5" strokeLinecap="round" />

      {/* Pedals: the cat's paws */}
      <g className={spin}>
        <line x1="86" y1="100" x2="110" y2="100" className="stroke-accent-warm" strokeWidth="3" />
        <circle cx="86" cy="100" r="3.5" className="fill-chart-5" />
        <circle cx="110" cy="100" r="3.5" className="fill-chart-5" />
      </g>

      {/* The cat */}
      <g className="animate-bob">
        <path d="M72 56 C48 56 40 34 52 22" className="fill-none stroke-chart-5" strokeWidth="7" strokeLinecap="round" />
        <path d="M84 58 L96 92" className="stroke-chart-5" strokeWidth="8" strokeLinecap="round" />
        <ellipse cx="92" cy="52" rx="24" ry="13" transform="rotate(-8 92 52)" className="fill-chart-5" />
        <path d="M82 42 L86 54 M92 40 L95 52" className="stroke-sidebar/40" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M110 50 L160 49" className="stroke-chart-5" strokeWidth="7" strokeLinecap="round" />
        <circle cx="162" cy="49" r="4" className="fill-chart-5" />

        <polygon points="111,26 113,10 125,20" className="fill-chart-5" />
        <polygon points="124,20 136,10 138,27" className="fill-chart-5" />
        <circle cx="124" cy="34" r="15" className="fill-chart-5" />
        <ellipse cx="125" cy="40" rx="7" ry="5" className="fill-accent-warm" />
        <circle cx="119" cy="32" r="2" className="fill-sidebar" />
        <circle cx="131" cy="32" r="2" className="fill-sidebar" />
        <circle cx="125" cy="38" r="1.6" className="fill-danger" />
        <path d="M105 38 L116 39 M105 43 L116 41 M145 38 L134 39 M145 43 L134 41" className="stroke-accent-warm" strokeWidth="1" strokeLinecap="round" />
      </g>
    </svg>
  );
}