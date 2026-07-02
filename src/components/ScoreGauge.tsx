import { TIER_CONFIG } from "@/lib/engine";
import type { ScoreBreakdown } from "@/lib/types";

interface ScoreGaugeProps {
  score: ScoreBreakdown;
  size?: "sm" | "lg" | "xl";
  hideText?: boolean;
}

export function ScoreGauge({ score, size = "sm", hideText = false }: ScoreGaugeProps) {
  const config = TIER_CONFIG[score.tier];
  const circumference = 2 * Math.PI * 40;
  const offset = circumference - (score.total / 100) * circumference;
  const isLarge = size === "lg";
  const isXl = size === "xl";

  const strokeColor = {
    elite: "hsl(142, 72%, 45%)",
    strong: "hsl(142, 50%, 38%)",
    coaching: "hsl(38, 95%, 55%)",
    problem: "hsl(0, 72%, 52%)",
  }[score.tier];

  return (
    <div className="flex flex-col items-center gap-1">
      <div className={`relative ${isLarge ? "w-28 h-28" : isXl ? "w-36 h-36" : "w-16 h-16"}`}>
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" className="text-secondary opacity-20" strokeWidth="8" />
          <circle
            cx="50" cy="50" r="40" fill="none"
            stroke={strokeColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700"
          />
        </svg>
        {!hideText && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={`font-mono font-bold ${config.class} ${isLarge ? "text-2xl" : "text-sm"}`}>
              {score.total}
            </span>
          </div>
        )}
      </div>
      {!hideText && (
        <span className={`text-xs font-semibold uppercase tracking-wider ${config.class}`}>
          {config.label}
        </span>
      )}
    </div>
  );
}
