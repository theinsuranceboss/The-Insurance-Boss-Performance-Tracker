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

export function KPICard({
  label, value, suffix = "", trend, status = "neutral", icon, target, variant = "default"
}: KPICardProps) {
  // Color mapping for full-card thematic styling
  const statusStyles = {
    elite: {
      bg: "bg-green-50/80 border-green-200",
      accent: "bg-green-100/50",
      text: "text-green-700",
      label: "text-green-800/60",
      icon: "text-green-600",
      target: "text-green-800/50"
    },
    warning: {
      bg: "bg-amber-50/80 border-amber-200",
      accent: "bg-amber-100/50",
      text: "text-amber-700",
      label: "text-amber-800/60",
      icon: "text-amber-600",
      target: "text-amber-800/50"
    },
    danger: {
      bg: "bg-rose-50/80 border-rose-200",
      accent: "bg-rose-100/50",
      text: "text-rose-700",
      label: "text-rose-800/60",
      icon: "text-rose-600",
      target: "text-rose-800/50"
    },
    neutral: {
      bg: "bg-blue-50/80 border-blue-200",
      accent: "bg-blue-100/50",
      text: "text-blue-700",
      label: "text-blue-800/60",
      icon: "text-blue-600",
      target: "text-blue-800/50"
    }
  }[status];

  const trendIcon = trend === "up" ? "↑" : trend === "down" ? "↓" : "";
  const trendColor = trend === "up" ? "text-green-600" : trend === "down" ? "text-red-600" : "";

  const formattedValue = typeof value === 'number' ? value.toLocaleString() : value;

  if (variant === "top") {
    return (
      <Card className={`${statusStyles.bg} transition-all hover:shadow-md h-full border overflow-hidden`}>
        <CardContent className="p-5 flex flex-col justify-between h-full min-h-[140px]">
          <div className="flex items-center justify-between mb-3">
            <p className={`text-xs font-bold ${statusStyles.label} tracking-wider uppercase leading-tight`}>{label}</p>
            {icon && (
              <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${statusStyles.accent} ${statusStyles.icon}`}>
                {icon}
              </div>
            )}
          </div>
          <div className="flex-1 flex items-end">
            <div>
              <div className={`text-4xl font-black tracking-tight leading-none ${statusStyles.text}`}>
                {formattedValue}{suffix}
              </div>
              {target !== undefined && (
                <p className={`text-[11px] ${statusStyles.target} mt-2 font-bold uppercase tracking-tight`}>Goal: {target}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`${statusStyles.bg} transition-all hover:scale-[1.02] h-full border shadow-sm`}>
      <CardContent className="p-4 sm:p-5 flex flex-col gap-2">
        <div className="flex items-center gap-2">
          {icon && <div className={`${statusStyles.icon} w-4 h-4 flex items-center justify-center shrink-0`}>{icon}</div>}
          <p className={`text-[11px] font-bold tracking-wide uppercase leading-[1.1] ${statusStyles.label}`} title={label}>{label}</p>
        </div>
        <div>
          <div className="flex items-baseline gap-1 mt-1">
            <span className={`text-2xl font-black tracking-tight ${statusStyles.text}`}>{formattedValue}</span>
            {suffix && <span className={`text-sm font-semibold ${statusStyles.label}`}>{suffix}</span>}
            {trendIcon && <span className={`text-sm font-bold ml-1 ${trendColor}`}>{trendIcon}</span>}
          </div>
          {target !== undefined && <p className={`text-[10px] uppercase font-black ${statusStyles.target} mt-1`}>Target: {target}</p>}
        </div>
      </CardContent>
    </Card>
  );
}
