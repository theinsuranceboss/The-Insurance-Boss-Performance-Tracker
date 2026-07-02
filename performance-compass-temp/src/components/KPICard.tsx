import { Card, CardContent } from "@/components/ui/card";
import { ReactNode } from "react";

interface KPICardProps {
  label: string;
  value: string | number;
  suffix?: string;
  trend?: "up" | "down" | "flat";
  status?: "elite" | "warning" | "danger" | "neutral";
  icon?: ReactNode;
  target?: string | number;
  variant?: "top" | "default";
}

export function KPICard({ label, value, suffix = "", trend, status = "neutral", icon, target, variant = "default" }: KPICardProps) {
  // Status determines left border accent and value color
  const borderAccent = {
    elite: "border-l-4 border-l-green-500",
    warning: "border-l-4 border-l-yellow-500",
    danger: "border-l-4 border-l-rose-500",
    neutral: "border-l-4 border-l-[#113fa4]/30",
  }[status];

  const valueColor = {
    elite: "text-green-600",
    warning: "text-yellow-600",
    danger: "text-rose-600",
    neutral: "text-[#113fa4]",
  }[status];

  const iconBg = {
    elite: "bg-green-50 text-green-600",
    warning: "bg-yellow-50 text-yellow-600",
    danger: "bg-rose-50 text-rose-600",
    neutral: "bg-[#113fa4]/8 text-[#113fa4]",
  }[status];

  const trendIcon = trend === "up" ? "↑" : trend === "down" ? "↓" : "";
  const trendColor = trend === "up" ? "text-green-600" : trend === "down" ? "text-red-600" : "";

  if (variant === "top") {
    return (
      <Card className={`${borderAccent} transition-all hover:shadow-md bg-card h-full border border-border`}>
        <CardContent className="p-5 flex flex-col justify-between h-full min-h-[140px]">
          {/* Top Row: label + icon */}
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-bold text-muted-foreground tracking-wider uppercase">{label}</p>
            {icon && (
              <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${iconBg}`}>
                {icon}
              </div>
            )}
          </div>
          {/* Big value */}
          <div className="flex-1 flex items-end">
            <div>
              <div className={`text-4xl font-black tracking-tight leading-none ${valueColor}`}>
                {value}{suffix}
              </div>
              {target !== undefined && (
                <p className="text-[11px] text-muted-foreground mt-2 font-semibold">Goal: {target}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`${borderAccent} transition-all hover:scale-[1.02] bg-card h-full border border-border`}>
      <CardContent className="p-4 sm:p-5 flex flex-col gap-2">
        <div className="flex items-center gap-2 text-muted-foreground">
          {icon && <div className="text-muted-foreground/80 w-4 h-4 flex items-center justify-center shrink-0">{icon}</div>}
          <p className="text-[11px] font-semibold tracking-wide uppercase line-clamp-1" title={label}>{label}</p>
        </div>
        <div>
          <div className="flex items-baseline gap-1 mt-1">
            <span className={`text-2xl font-bold tracking-tight ${valueColor}`}>{value}</span>
            {suffix && <span className="text-sm font-semibold text-muted-foreground">{suffix}</span>}
            {trendIcon && <span className={`text-sm font-bold ml-1 ${trendColor}`}>{trendIcon}</span>}
          </div>
          {target !== undefined && <p className="text-[10px] uppercase font-bold text-muted-foreground/70 mt-1">Target: {target}</p>}
        </div>
      </CardContent>
    </Card>
  );
}
