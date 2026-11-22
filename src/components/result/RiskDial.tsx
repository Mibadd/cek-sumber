"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";

interface RiskDialProps {
  score: number;
  strokeHex: string;
}

const DIAL_RADIUS = 76;
const CENTER_X = 96;
const CENTER_Y = 92;
const ARC_LENGTH = Math.PI * DIAL_RADIUS;
const ZONE_TICKS = [35, 65] as const;

export default function RiskDial({ score, strokeHex }: RiskDialProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) => Math.round(latest));
  const [displayNumber, setDisplayNumber] = useState(0);

  useEffect(() => {
    const controls = animate(count, clamped, {
      duration: 1.05,
      ease: [0.22, 1, 0.36, 1],
    });
    const unsubscribe = rounded.on("change", setDisplayNumber);
    return () => {
      controls.stop();
      unsubscribe();
    };
  }, [clamped, count, rounded]);

  const targetOffset = ARC_LENGTH * (1 - clamped / 100);
  const angleRad = Math.PI * (1 - clamped / 100);
  const markerX = CENTER_X + DIAL_RADIUS * Math.cos(angleRad);
  const markerY = CENTER_Y - DIAL_RADIUS * Math.sin(angleRad);
  const arcPath = `M ${CENTER_X - DIAL_RADIUS} ${CENTER_Y} A ${DIAL_RADIUS} ${DIAL_RADIUS} 0 0 1 ${CENTER_X + DIAL_RADIUS} ${CENTER_Y}`;

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative w-48 h-28">
        <svg viewBox="0 0 192 106" className="w-full h-full overflow-visible">
          <path
            d={arcPath}
            fill="none"
            stroke="#E5DEC9"
            strokeWidth="12"
            strokeLinecap="round"
          />

          {ZONE_TICKS.map((pct) => {
            const tickAngle = Math.PI * (1 - pct / 100);
            return (
              <line
                key={pct}
                x1={CENTER_X + (DIAL_RADIUS - 9) * Math.cos(tickAngle)}
                y1={CENTER_Y - (DIAL_RADIUS - 9) * Math.sin(tickAngle)}
                x2={CENTER_X + (DIAL_RADIUS + 9) * Math.cos(tickAngle)}
                y2={CENTER_Y - (DIAL_RADIUS + 9) * Math.sin(tickAngle)}
                stroke="#F5F2EB"
                strokeWidth="2.5"
              />
            );
          })}

          <motion.path
            d={arcPath}
            fill="none"
            stroke={strokeHex}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={ARC_LENGTH}
            initial={{ strokeDashoffset: ARC_LENGTH }}
            animate={{ strokeDashoffset: targetOffset }}
            transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
          />

          <motion.circle
            cx={markerX}
            cy={markerY}
            r="6"
            fill="#FCFBF8"
            stroke={strokeHex}
            strokeWidth="3.5"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.75, type: "spring", stiffness: 360, damping: 22 }}
          />
        </svg>

        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">
          <div className="flex items-baseline gap-0.5">
            <span className="font-mono text-4xl font-semibold tracking-tight text-ink tabular-nums">
              {displayNumber}
            </span>
            <span className="font-mono text-xs text-ink-faint">/100</span>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
            Skor Risiko
          </span>
        </div>
      </div>

      <div className="w-48 flex items-center justify-between font-mono text-[9px] uppercase tracking-wider text-ink-faint mt-2 pt-2 border-t border-rule">
        <span>0 Aman</span>
        <span>50 Konteks</span>
        <span>100 Hoaks</span>
      </div>
    </div>
  );
}
