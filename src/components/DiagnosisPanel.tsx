import { AlertTriangle, TrendingDown, Target, Zap } from "lucide-react";
import type { Diagnosis } from "@/lib/types";

const ICONS: Record<string, React.ElementType> = {
  effort: Zap,
  activity: TrendingDown,
  closing: Target,
  upsell: AlertTriangle,
};

export function DiagnosisPanel({ diagnoses }: { diagnoses: Diagnosis[] }) {
  if (diagnoses.length === 0) {
    return (
      <div className="flex items-center gap-2 p-4 rounded-lg bg-primary/5 border border-primary/20">
        <span className="status-elite text-sm font-medium">✓ No issues detected — performing at or above benchmark.</span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {diagnoses.map((d, i) => {
        const Icon = ICONS[d.type] || AlertTriangle;
        const severityClass = d.severity === "high" ? "border-destructive/40 bg-destructive/5" : "border-accent/30 bg-accent/5";
        return (
          <div key={i} className={`flex items-start gap-3 p-3 rounded-lg border ${severityClass}`}>
            <Icon className={`w-4 h-4 mt-0.5 ${d.severity === "high" ? "status-danger" : "status-warning"}`} />
            <div>
              <p className={`text-sm font-semibold ${d.severity === "high" ? "status-danger" : "status-warning"}`}>{d.label}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{d.detail}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
