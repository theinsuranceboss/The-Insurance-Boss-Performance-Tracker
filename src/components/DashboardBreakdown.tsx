import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Info, BarChart3, Activity, ShieldCheck, FileText, Phone, Clock, Target, Users, Zap } from "lucide-react";

export function DashboardBreakdown() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-black tracking-tight flex items-center gap-3">
          <Info className="w-8 h-8 text-primary" /> Dashboard Logic Breakdown
        </h2>
        <p className="text-muted-foreground">
          A comprehensive guide on how performance scores are calculated, how metrics are weighted, and how the "Multi-Path" system works for both Sales and Service agents.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Sales Dashboard Logic */}
        <Card className="border-border shadow-md">
          <CardHeader className="bg-primary/5 border-b">
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-primary" /> Sales Dashboard Logic
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="space-y-4">
              <h4 className="font-bold text-sm uppercase tracking-wider text-primary">Weighted Performance Score (0-100)</h4>
              <p className="text-sm text-muted-foreground">The primary numerical score is a weighted average of three core areas:</p>
              <div className="grid grid-cols-1 gap-3">
                <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                  <div className="bg-blue-500 text-white p-2 rounded-md font-bold text-xs">30%</div>
                  <div>
                    <p className="text-sm font-bold">Activity</p>
                    <p className="text-xs text-muted-foreground">Measured by Dials, Contacts, and Talk Time against daily benchmarks.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                  <div className="bg-amber-500 text-white p-2 rounded-md font-bold text-xs">30%</div>
                  <div>
                    <p className="text-sm font-bold">Conversion</p>
                    <p className="text-xs text-muted-foreground">Measured by Contact Rate and Quote-to-Close ratios.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                  <div className="bg-green-500 text-white p-2 rounded-md font-bold text-xs">40%</div>
                  <div>
                    <p className="text-sm font-bold">Production</p>
                    <p className="text-xs text-muted-foreground">Measured by Allstate Items Sold and Premium Volume.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t">
              <h4 className="font-bold text-sm uppercase tracking-wider text-green-600">Multi-Path "Shortcut to Green"</h4>
              <p className="text-sm text-muted-foreground">Even if a score is lower than 80, an agent can turn their dashboard <strong>GREEN</strong> by hitting specific targets:</p>
              <ul className="space-y-2">
                <li className="text-sm flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-green-500" /> 
                  <span><strong>Path A (Production):</strong> Sold 2 Items OR Quoted 8 Lines</span>
                </li>
                <li className="text-sm flex items-center gap-2">
                  <Phone className="w-4 h-4 text-green-500" /> 
                  <span><strong>Path B (Activity):</strong> 150 Dials AND 210 Min Talk Time</span>
                </li>
              </ul>
              <div className="p-3 bg-rose-50 border border-rose-100 rounded-lg">
                <p className="text-xs text-rose-700">
                  <strong>Constraint:</strong> Green is only awarded if the overall score is at least <strong>80%</strong> OR the above targets are met. If the overall score is in the "Problem" tier (&lt;65), the dashboard remains <strong>RED</strong> regardless of hit targets.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Service Dashboard Logic */}
        <Card className="border-border shadow-md">
          <CardHeader className="bg-primary/5 border-b">
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" /> Service Dashboard Logic
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="space-y-4">
              <h4 className="font-bold text-sm uppercase tracking-wider text-primary">KPI Average Score (0-100)</h4>
              <p className="text-sm text-muted-foreground">Service performance is calculated by averaging the achievement percentage of 4 core KPIs:</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-muted/50 rounded-lg text-center">
                  <p className="text-xs font-bold">Proactive Referrals</p>
                  <p className="text-[10px] text-muted-foreground">Target: 3/day</p>
                </div>
                <div className="p-3 bg-muted/50 rounded-lg text-center">
                  <p className="text-xs font-bold">Customer Saves</p>
                  <p className="text-[10px] text-muted-foreground">Target: 5/day</p>
                </div>
                <div className="p-3 bg-muted/50 rounded-lg text-center">
                  <p className="text-xs font-bold">Policy Reviews</p>
                  <p className="text-[10px] text-muted-foreground">Target: 3/day</p>
                </div>
                <div className="p-3 bg-muted/50 rounded-lg text-center">
                  <p className="text-xs font-bold">Renewal Reviews</p>
                  <p className="text-[10px] text-muted-foreground">Target: 2/day</p>
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t">
              <h4 className="font-bold text-sm uppercase tracking-wider text-primary">Color Coding Tiers</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-2 rounded border-l-4 border-green-500 bg-green-50">
                  <span className="text-xs font-bold text-green-700">Elite / Strong</span>
                  <span className="text-xs text-green-600 font-bold">80% - 100%</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded border-l-4 border-yellow-500 bg-yellow-50">
                  <span className="text-xs font-bold text-yellow-700">Average / Coaching</span>
                  <span className="text-xs text-yellow-600 font-bold">65% - 79%</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded border-l-4 border-rose-500 bg-rose-50">
                  <span className="text-xs font-bold text-rose-700">Problem / Needs Help</span>
                  <span className="text-xs text-rose-600 font-bold">0% - 64%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border shadow-md">
        <CardHeader className="bg-muted/50 border-b">
          <CardTitle className="text-lg flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary" /> Aggregation & Weekly Consistency
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="space-y-2">
              <h5 className="font-bold text-sm">Aggregated Views (Weekly/Monthly)</h5>
              <p className="text-xs text-muted-foreground">
                When viewing a week or month, the dashboard aggregates all items, dials, and talk time. Benchmarks are automatically multiplied by the number of active days in that period to maintain accuracy.
              </p>
            </div>
            <div className="space-y-2">
              <h5 className="font-bold text-sm text-rose-600">Strict Daily Compliance</h5>
              <p className="text-xs text-muted-foreground">
                <strong>Crucial Rule:</strong> If an agent misses their daily target even once during a week, the Weekly Dashboard will <strong>NOT</strong> show Green, even if the total volume for the week is high. This encourages consistency.
              </p>
            </div>
            <div className="space-y-2">
              <h5 className="font-bold text-sm">Live KPI Tracking</h5>
              <p className="text-xs text-muted-foreground">
                Metrics like <strong>Bundle Rate</strong> and <strong>Close Rate</strong> are pulled live from the Customer Activity logs submitted by agents throughout the day, providing real-time quality assurance.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
