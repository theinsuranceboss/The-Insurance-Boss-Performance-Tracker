import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, AlertTriangle, TrendingUp, DollarSign } from "lucide-react";
import type { RepPerformance } from "@/lib/types";

export function TeamOverview({ data }: { data: RepPerformance[] }) {
  const totalPremium = data.reduce((s, p) => s + p.today.premium, 0);
  const totalBinds = data.reduce((s, p) => s + p.today.binds, 0);
  const avgScore = Math.round(data.reduce((s, p) => s + p.score.total, 0) / data.length);
  const alerts = data.filter((p) => p.alertLevel !== "none").length;
  const problems = data.filter((p) => p.score.tier === "problem").length;

  const stats = [
    { icon: Users, label: "Active Reps", value: data.length, sub: `${problems} flagged` },
    { icon: TrendingUp, label: "Avg Score", value: avgScore, sub: avgScore >= 80 ? "On track" : "Below target" },
    { icon: DollarSign, label: "Total Premium", value: `$${totalPremium.toLocaleString()}`, sub: `${totalBinds} policies` },
    { icon: AlertTriangle, label: "Active Alerts", value: alerts, sub: alerts > 0 ? "Action needed" : "All clear" },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {stats.map((s) => (
        <Card key={s.label} className="hover:scale-[1.02] transition-transform">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <s.icon className="w-4 h-4 text-muted-foreground" />
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{s.label}</span>
            </div>
            <p className="text-2xl font-mono font-bold">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
