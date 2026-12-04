import { useEffect, useMemo, useState } from "react";

const SRC = "/assets/images/cat-bike-realistic.png";

// Measured on the 404 screenshot (screen px). REF = the bike's box on that screenshot.
const REF = { left: 783, bottom: 966, width: 540 };
const WHEELS = [
  { id: "rear", x: 889, y: 864, r: 84 },
  { id: "front", x: 1229, y: 870, r: 83 },
];
const TAIL = {
  pivot: [948, 688],
  poly: [[775, 535], [900, 535], [930, 640], [945, 655], [953, 672], [953, 712], [900, 714], [775, 714]],
};
const SPOKES = 36;
const CALIBRATE =
  typeof window !== "undefined" && new URLSearchParams(window.location.search).has("calibrate");

// Finds the non-transparent area of the PNG, so the overlays work even if the PNG has padding
function measure(img) {
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  let minX = width, maxX = 0, maxY = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 40) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  return { minX, maxX, maxY, W: width, H: height };
}

export default function RealisticCatBike() {
  const [m, setM] = useState(null);
  const reduce = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  useEffect(() => {
    const img = new Image();
    img.onload = () => setM(measure(img));
    img.src = SRC;
  }, []);

  // Until measured (or if it fails) show the plain picture
  if (!m) return <img src={SRC} alt="" draggable="false" className="block h-auto w-full" />;

  const k = (m.maxX - m.minX) / REF.width;
  const P = ([x, y]) => [m.minX + (x - REF.left) * k, m.maxY - (REF.bottom - y) * k];
  const tailPts = TAIL.poly.map(P).map((p) => p.join(",")).join(" ");
  const [px, py] = P(TAIL.pivot);
  const img = <image href={SRC} width={m.W} height={m.H} />;

  return (
    <svg viewBox={`0 0 ${m.W} ${m.H}`} className="block h-auto w-full overflow-visible" aria-hidden="true">
      <defs>
        <clipPath id="cat-tail-clip"><polygon points={tailPts} /></clipPath>
        <clipPath id="cat-root-patch"><circle cx={px} cy={py} r={11 * k} /></clipPath>
        <mask id="cat-no-tail" maskUnits="userSpaceOnUse" x="0" y="0" width={m.W} height={m.H}>
          <rect width={m.W} height={m.H} fill="#fff" />
          <polygon points={tailPts} fill="#000" />
        </mask>
      </defs>

      {/* 1. Tail: the clip lives INSIDE the rotating group, so the cut-out turns with the tail */}
      <g>
        {!reduce && (
          <animateTransform
            attributeName="transform"
            type="rotate"
            values={`-4 ${px} ${py};7 ${px} ${py};-4 ${px} ${py}`}
            keyTimes="0;0.5;1"
            calcMode="spline"
            keySplines=".45 0 .55 1;.45 0 .55 1"
            dur="1.4s"
            repeatCount="indefinite"
          />
        )}
        <g clipPath="url(#cat-tail-clip)">{img}</g>
      </g>

      {/* 2. Body without the tail, plus a tiny static patch that hides the seam at the root */}
      <g mask="url(#cat-no-tail)">{img}</g>
      <g clipPath="url(#cat-root-patch)">{img}</g>

      {/* 3. Wheels: motion-blur ring + rotating spokes over the photo wheel */}
      {WHEELS.map((w) => {
        const [cx, cy] = P([w.x, w.y]);
        const r = w.r * k;
        const ri = r * 0.16;
        const ring =
          `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0` +
          `M${cx - ri} ${cy}a${ri} ${ri} 0 1 0 ${2 * ri} 0a${ri} ${ri} 0 1 0 ${-2 * ri} 0Z`;
        return (
          <g key={w.id}>
            <path d={ring} fillRule="evenodd" fill="#0f2119" opacity="0.28" />
            <g stroke="#cfc8b4" strokeWidth={1.1 * k} strokeLinecap="round" opacity="0.6">
              {!reduce && (
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  from={`0 ${cx} ${cy}`}
                  to={`360 ${cx} ${cy}`}
                  dur="0.9s"
                  repeatCount="indefinite"
                />
              )}
              {Array.from({ length: SPOKES }, (_, i) => {
                const a = (i / SPOKES) * Math.PI * 2;
                return (
                  <line
                    key={i}
                    x1={cx + Math.cos(a) * ri} y1={cy + Math.sin(a) * ri}
                    x2={cx + Math.cos(a) * r * 0.97} y2={cy + Math.sin(a) * r * 0.97}
                  />
                );
              })}
            </g>
          </g>
        );
      })}

      {/* Open /xyz?calibrate to see where the overlays sit */}
      {CALIBRATE && (
        <g fill="none" stroke="red" strokeWidth={2 * k}>
          <polygon points={tailPts} />
          <circle cx={px} cy={py} r={5 * k} fill="red" />
          {WHEELS.map((w) => {
            const [cx, cy] = P([w.x, w.y]);
            return <circle key={w.id} cx={cx} cy={cy} r={w.r * k} />;
          })}
        </g>
      )}
    </svg>
  );
}