"use client";

import {
  useEffect,
  useEffectEvent,
  useRef,
  type CSSProperties,
} from "react";
import { useSound } from "@/components/sound-provider";
import { JACKPOT, PRIZES, prizePicture } from "@/data/checkin";
import type { FileSound } from "@/lib/sound";

const SLICE = 360 / PRIZES.length;
const COLORS = ["#1d4ed8", "#0e7490"];
/** How far from the centre the prizes stand. */
const REACH = 142;
/** As long as wheel-music.mp3, so the whole tune is heard. */
export const SPIN_MS = 19_200;
/** Enough that the wheel is still going round late in the tune. */
const TURNS = 18;
/** Ten spins at once: too short for the tune, so only the ticks are heard. */
export const FAST_MS = 4_000;
export const FAST_TURNS = 5;
/** At full speed a slice passes every frame: ticks closer than this only blur together. */
const TICK_GAP_MS = 60;

/** The next angle that brings slice `index` under the pointer, `turns` full turns later. */
export const turnTo = (angle: number, index: number, turns = TURNS): number =>
  angle + turns * 360 + ((((-index * SLICE - angle) % 360) + 360) % 360);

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
  "transition-transform ease-[cubic-bezier(0.25,0.4,0.25,1)] motion-reduce:transition-none";
const turned = (by: number, ms: number): CSSProperties => ({
  transform: `rotate(${by}deg)`,
  transitionDuration: `${ms}ms`,
});

/** Drawn for the eye only: the table of odds lists the prizes as text. */
export function Wheel({ angle, ms }: { angle: number; ms: number }) {
  const { playFile } = useSound();
  // An effect event, so muting in the middle of a spin is obeyed.
  const play = useEffectEvent((name: FileSound) => playFile(name));
  const wheel = useRef<SVGGElement>(null);
  /** A page brought back from the router cache runs its effects again: not a new spin. */
  const heard = useRef(0);

  useEffect(() => {
    if (angle === heard.current) return;
    heard.current = angle;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      play("result");
      return;
    }
    const stopMusic = ms === SPIN_MS ? play("music") : null;
    let slice: number | null = null;
    let ticked = 0;
    let frame = requestAnimationFrame(function watch(time) {
      if (!wheel.current) return;
      const { a, b } = new DOMMatrix(getComputedStyle(wheel.current).transform);
      const turn = (Math.atan2(b, a) * 180) / Math.PI;
      const under =
        (Math.round(-turn / SLICE) + PRIZES.length) % PRIZES.length;
      if (slice !== null && under !== slice && time - ticked >= TICK_GAP_MS) {
        play("tick");
        ticked = time;
      }
      slice = under;
      frame = requestAnimationFrame(watch);
    });
    const end = () => {
      cancelAnimationFrame(frame);
      stopMusic?.();
    };
    const timer = setTimeout(() => {
      end();
      play("result");
    }, ms);
    return () => {
      clearTimeout(timer);
      end();
    };
  }, [angle, ms]);

  return (
    <svg
      aria-hidden
      viewBox="-200 -212 400 412"
      className="mx-auto block w-full max-w-md"
    >
      <circle r="198" fill="#fbbf24" />
      <g ref={wheel} className={TURNING} style={turned(angle, ms)}>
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
              style={turned(-angle, ms)}
              textAnchor="middle"
              fontWeight="800"
              fill="#fff"
              stroke="#0f172a"
              strokeWidth="3"
              strokeLinejoin="round"
              paintOrder="stroke"
            >
              <text y="-23" fontSize="13">
                {prize.count}
              </text>
              <image
                href={prizePicture(prize.key)}
                x="-20"
                y="-20"
                width="40"
                height="40"
              />
              <text y="31" fontSize="10">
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
