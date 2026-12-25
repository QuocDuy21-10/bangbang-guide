import type { CSSProperties } from "react";
import { JACKPOT, PRIZES, prizePicture } from "@/data/checkin";

const SLICE = 360 / PRIZES.length;
const COLORS = ["#1d4ed8", "#0e7490"];
/** How far from the centre the prizes stand. */
const REACH = 131;
export const SPIN_MS = 5000;

/** The next angle that brings slice `index` under the pointer, five full turns later. */
export const turnTo = (angle: number, index: number): number =>
  angle + 5 * 360 + ((((-index * SLICE - angle) % 360) + 360) % 360);

/** A slice from the centre, its middle pointing up. */
const half = ((SLICE / 2) * Math.PI) / 180;
const x = 190 * Math.sin(half);
const y = 190 * Math.cos(half);
const WEDGE = `M0 0L${-x} ${-y}A190 190 0 0 1 ${x} ${-y}Z`;

/** Rounded, so the server and the browser write the same number. */
const place = (index: number): string => {
  const at = (index * SLICE * Math.PI) / 180;
  return `translate(${(REACH * Math.sin(at)).toFixed(2)} ${(-REACH * Math.cos(at)).toFixed(2)})`;
};

/** A class, not a style: the page is drawn on the server, which cannot know who asked for less motion. */
const TURNING =
  "transition-transform ease-[cubic-bezier(0.12,0.7,0.1,1)] motion-reduce:transition-none";
const turned = (by: number): CSSProperties => ({
  transform: `rotate(${by}deg)`,
  transitionDuration: `${SPIN_MS}ms`,
});

/** Drawn for the eye only: the table of odds lists the prizes as text. */
export function Wheel({ angle }: { angle: number }) {
  return (
    <svg
      aria-hidden
      viewBox="-200 -212 400 412"
      className="mx-auto block w-full max-w-md"
    >
      <circle r="198" fill="#fbbf24" />
      <g className={TURNING} style={turned(angle)}>
        {PRIZES.map((prize, i) => (
          <path
            key={prize.key}
            d={WEDGE}
            transform={`rotate(${i * SLICE})`}
            fill={prize.key === JACKPOT ? "#b91c1c" : COLORS[i % 2]}
            stroke="#fbbf24"
            strokeWidth="2"
          />
        ))}
        {PRIZES.map((prize, i) => (
          <g key={prize.key} transform={place(i)}>
            {/* Turns back exactly as the wheel turns, so a prize stands upright all the way round. */}
            <g
              className={TURNING}
              style={turned(-angle)}
              textAnchor="middle"
              fontWeight="800"
              fill="#fff"
              stroke="#0f172a"
              strokeWidth="3"
              strokeLinejoin="round"
              paintOrder="stroke"
            >
              <text y="-27" fontSize="14.5">
                {prize.count}
              </text>
              <image
                href={prizePicture(prize.key)}
                x="-23"
                y="-23"
                width="46"
                height="46"
              />
              <text y="34" fontSize="11">
                {prize.short}
              </text>
            </g>
          </g>
        ))}
      </g>
      <circle r="26" fill="#0f172a" stroke="#fbbf24" strokeWidth="5" />
      <path d="M-15 -210H15L0 -174Z" fill="#fff" stroke="#0f172a" strokeWidth="3" />
    </svg>
  );
}
