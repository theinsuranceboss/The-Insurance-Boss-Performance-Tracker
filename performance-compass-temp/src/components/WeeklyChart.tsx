import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import type { DailyMetrics, RepRole } from "@/lib/types";
import { calculateScore } from "@/lib/engine";

interface WeeklyChartProps {
  weekData: DailyMetrics[];
  role: RepRole;
}

export function WeeklyChart({ weekData, role }: WeeklyChartProps) {
  const chartData = weekData.map((d) => ({
    day: new Date(d.date).toLocaleDateString("en-US", { weekday: "short" }),
    dials: d.dials,
    contacts: d.contacts,
    binds: d.binds,
    premium: d.premium,
    score: calculateScore(d, role).total,
  }));

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground">Weekly Trends</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 18%)" />
              <XAxis dataKey="day" tick={{ fill: "hsl(215, 12%, 50%)", fontSize: 12 }} axisLine={false} />
              <YAxis tick={{ fill: "hsl(215, 12%, 50%)", fontSize: 12 }} axisLine={false} />
              <Tooltip
                contentStyle={{
                  background: "hsl(220, 18%, 10%)",
                  border: "1px solid hsl(220, 14%, 18%)",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
              />
              <Line type="monotone" dataKey="score" stroke="hsl(142, 72%, 45%)" strokeWidth={2} dot={{ r: 3 }} name="Score" />
              <Line type="monotone" dataKey="dials" stroke="hsl(210, 80%, 55%)" strokeWidth={1.5} dot={false} name="Dials" />
              {role !== "telemarketer" && (
                <Line type="monotone" dataKey="binds" stroke="hsl(38, 95%, 55%)" strokeWidth={1.5} dot={false} name="Binds" />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
