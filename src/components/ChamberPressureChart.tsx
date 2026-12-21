"use client";

import { useRef, useState } from "react";

// Chamber pressure (psia) from MiniMotors_FEA_Loads.m, sampled every 50 ms
// from the 1 ms simulation, plus the first and last steps of the burn.
const DATA: [number, number][] = [
  [0.001, 539.6], [0.05, 541.4], [0.1, 543.3], [0.15, 545.2], [0.2, 547.0],
  [0.25, 548.8], [0.3, 550.5], [0.35, 552.3], [0.4, 553.9], [0.45, 555.5],
  [0.5, 557.1], [0.55, 558.7], [0.6, 560.2], [0.65, 561.7], [0.7, 563.1],
  [0.75, 564.5], [0.8, 565.8], [0.85, 567.1], [0.9, 568.4], [0.95, 569.6],
  [1.0, 570.8], [1.05, 571.9], [1.1, 573.0], [1.15, 574.1], [1.2, 575.1],
  [1.25, 576.1], [1.3, 577.0], [1.35, 577.9], [1.4, 578.8], [1.45, 579.6],
  [1.5, 580.3], [1.55, 581.1], [1.6, 581.7], [1.65, 582.4], [1.7, 583.0],
  [1.75, 583.5], [1.8, 584.0], [1.85, 584.5], [1.9, 584.9], [1.95, 585.3],
  [2.0, 585.7], [2.05, 586.0], [2.1, 586.2], [2.15, 586.4], [2.2, 586.6],
  [2.25, 586.7], [2.3, 586.8], [2.369, 586.8], [2.4, 586.8], [2.45, 586.8],
  [2.5, 586.7], [2.55, 586.6], [2.6, 586.4], [2.65, 586.2], [2.7, 585.9],
  [2.75, 585.6], [2.8, 585.2], [2.85, 584.8], [2.9, 584.4], [2.95, 583.9],
  [3.0, 583.4], [3.05, 582.8], [3.1, 582.2], [3.15, 581.6], [3.2, 580.9],
  [3.25, 580.2], [3.3, 579.4], [3.35, 578.6], [3.4, 577.7], [3.45, 576.8],
  [3.5, 575.9], [3.55, 574.9], [3.6, 573.8], [3.65, 572.8], [3.7, 571.7],
  [3.75, 570.5], [3.8, 569.3], [3.85, 568.1], [3.9, 566.8], [3.95, 565.5],
  [4.0, 564.1], [4.05, 562.7], [4.1, 561.3], [4.15, 559.8], [4.2, 558.3],
  [4.25, 556.7], [4.255, 556.6],
];
const PEAK: [number, number] = [2.369, 586.8];

const W = 520;
const H = 250;
const M = { top: 20, right: 20, bottom: 40, left: 52 };
const X_MAX = 4.5;
const Y_MIN = 530;
const Y_MAX = 595;
const xs = (t: number) => M.left + (t / X_MAX) * (W - M.left - M.right);
const ys = (p: number) =>
  M.top + ((Y_MAX - p) / (Y_MAX - Y_MIN)) * (H - M.top - M.bottom);

const path = DATA.map(([t, p], i) => `${i ? "L" : "M"}${xs(t).toFixed(1)},${ys(p).toFixed(1)}`).join("");
const xTicks = [0, 1, 2, 3, 4];
const yTicks = [540, 560, 580];

export default function ChamberPressureChart() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const t = (((e.clientX - rect.left) / rect.width) * W - M.left) / (W - M.left - M.right) * X_MAX;
    let best = 0;
    for (let i = 1; i < DATA.length; i++) {
      if (Math.abs(DATA[i][0] - t) < Math.abs(DATA[best][0] - t)) best = i;
    }
    setHover(best);
  };

  const h = hover !== null ? DATA[hover] : null;
  const tipLeft = h ? (xs(h[0]) / W) * 100 : 0;

  return (
    <figure className="rounded-lg border border-border bg-surface/40 p-3 sm:p-4">
      <div className="relative">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full touch-none select-none"
          role="img"
          aria-label="Chamber pressure against time. Pressure starts at 539.6 psi, rises to a peak of 586.8 psi at 2.37 seconds, and falls to 556.6 psi at burnout at 4.26 seconds."
          onPointerMove={onMove}
          onPointerDown={onMove}
          onPointerLeave={() => setHover(null)}
        >
          {yTicks.map((p) => (
            <g key={p}>
              <line x1={M.left} x2={W - M.right} y1={ys(p)} y2={ys(p)} stroke="var(--border)" strokeWidth={1} />
              <text x={M.left - 8} y={ys(p)} dy="0.32em" textAnchor="end" className="fill-muted font-mono text-[11px]">
                {p}
              </text>
            </g>
          ))}
          {xTicks.map((t) => (
            <text key={t} x={xs(t)} y={H - M.bottom + 18} textAnchor="middle" className="fill-muted font-mono text-[11px]">
              {t}
            </text>
          ))}
          <text x={(M.left + W - M.right) / 2} y={H - 4} textAnchor="middle" className="fill-muted font-mono text-[11px]">
            Time (s)
          </text>
          <text
            transform={`translate(12 ${(M.top + H - M.bottom) / 2}) rotate(-90)`}
            textAnchor="middle"
            className="fill-muted font-mono text-[11px]"
          >
            Chamber pressure (psi)
          </text>

          <path d={path} fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />

          {/* Peak marker and label */}
          <line x1={xs(PEAK[0])} x2={xs(PEAK[0])} y1={ys(PEAK[1])} y2={H - M.bottom} stroke="var(--muted)" strokeWidth={1} strokeDasharray="3 3" />
          <circle cx={xs(PEAK[0])} cy={ys(PEAK[1])} r={5} fill="var(--accent)" stroke="var(--background)" strokeWidth={2} />
          {!h && (
            <text x={xs(PEAK[0])} y={ys(PEAK[1]) - 10} textAnchor="middle" className="fill-foreground font-mono text-[11px]">
              MEOP 586.8 psi at 2.37 s
            </text>
          )}

          {h && (
            <g pointerEvents="none">
              <line x1={xs(h[0])} x2={xs(h[0])} y1={M.top} y2={H - M.bottom} stroke="var(--foreground)" strokeOpacity={0.35} strokeWidth={1} />
              <circle cx={xs(h[0])} cy={ys(h[1])} r={5} fill="var(--accent)" stroke="var(--background)" strokeWidth={2} />
            </g>
          )}
          {/* Hit area across the whole plot */}
          <rect x={M.left} y={M.top} width={W - M.left - M.right} height={H - M.top - M.bottom} fill="transparent" />
        </svg>
        {h && (
          <div
            className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-md border border-border bg-surface-raised px-2.5 py-1.5 font-mono text-[11px] text-foreground shadow"
            style={{ left: `clamp(4rem, ${tipLeft}%, calc(100% - 4rem))` }}
          >
            {h[0].toFixed(2)} s &middot; {h[1].toFixed(1)} psi
          </div>
        )}
      </div>
      <figcaption className="mt-2 font-mono text-[11px] text-muted">
        Simulated chamber pressure over the 4.26 s burn. The sim stops at
        burnout, so there is no ignition transient or tail-off. The y-axis
        starts at 530 psi.
      </figcaption>
    </figure>
  );
}
