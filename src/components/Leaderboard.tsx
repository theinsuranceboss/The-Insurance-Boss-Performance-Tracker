import { Trophy, Medal } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScoreGauge } from "./ScoreGauge";
import type { RepPerformance } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { isDayGreen } from "@/lib/engine";
import { useAppStore } from "@/lib/useAppStore";

interface LeaderboardProps {
  data: RepPerformance[];
  sortBy: "score" | "premium" | "binds";
  viewMode?: "daily" | "weekly" | "monthly";
  categorized?: boolean;
}

export function Leaderboard({ data, sortBy, viewMode = "daily", categorized = false }: LeaderboardProps) {
  // Sort function
  const sortData = (list: RepPerformance[]) => {
    return [...list].sort((a, b) => {
      if (sortBy === "score") return b.score.total - a.score.total;
      if (sortBy === "premium") return b.today.premium - a.today.premium;
      return (b.today.binds || 0) - (a.today.binds || 0);
    });
  };

  const getAgentStatusBadge = (p: RepPerformance) => {
    const role = p.rep.role;
    const team = p.rep.team;
    
    if (viewMode === "daily") {
      const green = isDayGreen(p.today, role, team);
      return green ? (
        <Badge className="bg-green-600 hover:bg-green-700 text-white font-bold text-[10px] px-2 py-0.5 rounded-full">
          MET TARGETS
        </Badge>
      ) : (
        <Badge className="bg-rose-500 hover:bg-rose-600 text-white font-bold text-[10px] px-2 py-0.5 rounded-full">
          NEEDS FOCUS
        </Badge>
      );
    } else {
      // Weekly/Monthly mode
      const workingDays = p.weekMetrics.filter(day => {
        let dateObj;
        try {
          dateObj = typeof day.date === 'string' ? new Date(day.date + 'T00:00:00') : new Date(day.date);
        } catch {
          dateObj = new Date();
        }
        const dayOfWeek = dateObj.getDay();
        return dayOfWeek !== 0 && dayOfWeek !== 6;
      });

      const greenDaysCount = workingDays.filter(day => isDayGreen(day, role, team)).length;
      const totalWorkingDays = workingDays.length;
      const pct = totalWorkingDays > 0 ? Math.round((greenDaysCount / totalWorkingDays) * 100) : 0;
      
      const isGood = role === 'service' ? pct >= 85 : pct >= 80;

      return (
        <Badge className={`${isGood ? 'bg-green-600 hover:bg-green-700' : 'bg-amber-500 hover:bg-amber-600'} text-white font-bold text-[10px] px-2 py-0.5 rounded-full`}>
          {greenDaysCount}/{totalWorkingDays} GREEN DAYS ({pct}%)
        </Badge>
      );
    }
  };

  const renderAgentRow = (p: RepPerformance, i: number, role: string) => {
    const leaderboardVisibility = useAppStore(state => state.leaderboardVisibility) || {
      sales: ['dials', 'quotes', 'binds', 'premium'],
      service: ['talkTime', 'dials', 'emailsResolved', 'referrals'],
      probation: []
    };

    const visibleCols = leaderboardVisibility[role] || [];

    return (
      <div
        key={p.rep.id}
        data-rep-id={p.rep.id}
        className={`flex items-center gap-4 px-6 py-4 transition-colors hover:bg-secondary/50 ${i < 3 ? "bg-primary/[0.03]" : ""}`}
      >
        <div className="w-8 text-center flex flex-col items-center">
          {i === 0 ? <Medal className="w-5 h-5 text-accent" /> : <span className="font-mono text-sm font-bold text-muted-foreground">{i + 1}</span>}
        </div>
        
        <div className="w-52 min-w-0">
          <p className="text-base font-semibold truncate">{p.rep.name}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">
              {p.rep.role === "service" ? "CX-Pro" : p.rep.role === "sales" ? "Sales" : p.rep.role === "probation" ? "Probation" : p.rep.role}
            </span>
            <span className="text-xs text-muted-foreground">•</span>
            {getAgentStatusBadge(p)}
          </div>
        </div>

        <div className="flex-1 flex justify-end items-center gap-6 pr-6">
          {visibleCols.includes('binds') && (
            <div className="text-right">
              <p className="text-sm font-mono font-bold text-green-600">{p.today.binds || 0}</p>
              <p className="text-[9px] text-muted-foreground uppercase tracking-wider font-extrabold">Items</p>
            </div>
          )}
          {visibleCols.includes('quotes') && (
            <div className="text-right hidden sm:block">
              <p className="text-sm font-mono font-bold text-blue-600">{p.today.quotes || 0}</p>
              <p className="text-[9px] text-muted-foreground uppercase tracking-wider font-extrabold">Quotes</p>
            </div>
          )}
          {visibleCols.includes('talkTime') && (
            <div className="text-right hidden md:block">
              <p className="text-sm font-mono font-bold text-blue-600">{p.today.talkTimeMinutes || 0}m</p>
              <p className="text-[9px] text-muted-foreground uppercase tracking-wider font-extrabold">Talk Time</p>
            </div>
          )}
          {visibleCols.includes('dials') && (
            <div className="text-right hidden sm:block">
              <p className="text-sm font-mono font-bold text-[#113fa4]">{p.today.dials || 0}</p>
              <p className="text-[9px] text-muted-foreground uppercase tracking-wider font-extrabold">
                {role === 'sales' ? "Dials" : "Total Calls"}
              </p>
            </div>
          )}
          {visibleCols.includes('emailsResolved') && (
            <div className="text-right hidden md:block">
              <p className="text-sm font-mono font-bold text-purple-600">{p.today.emailsResolved || 0}</p>
              <p className="text-[9px] text-muted-foreground uppercase tracking-wider font-extrabold">Emails/Texts</p>
            </div>
          )}
          {visibleCols.includes('referrals') && (
            <div className="text-right">
              <p className="text-sm font-mono font-bold text-green-600">{p.today.proactiveReferrals || 0}</p>
              <p className="text-[9px] text-muted-foreground uppercase tracking-wider font-extrabold">Pivots</p>
            </div>
          )}
          {visibleCols.includes('policyReviews') && (
            <div className="text-right hidden md:block">
              <p className="text-sm font-mono font-bold text-orange-600">{p.today.policyReviews || 0}</p>
              <p className="text-[9px] text-muted-foreground uppercase tracking-wider font-extrabold">Policy Reviews</p>
            </div>
          )}
          {visibleCols.includes('premium') && (
            <div className="text-right w-20">
              <p className="text-sm font-mono font-bold text-primary">${p.today.premium.toLocaleString()}</p>
              <p className="text-[9px] text-muted-foreground uppercase tracking-wider font-extrabold">Premium</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  if (categorized) {
    const salesAgents = sortData(data.filter(p => p.rep.role === "sales"));
    const cxProAgents = sortData(data.filter(p => p.rep.role === "service"));
    const probationAgents = sortData(data.filter(p => p.rep.role === "probation"));

    return (
      <div className="space-y-6">
        {/* Sales Section */}
        <Card className="border border-border shadow-sm">
          <CardHeader className="pb-3 px-6 bg-gradient-to-r from-muted/50 to-muted/10 border-b">
            <CardTitle className="flex items-center gap-2 text-md font-bold text-primary">
              <Trophy className="w-5 h-5 text-yellow-500" />
              Sales Agents
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {salesAgents.length === 0 ? (
                <p className="text-sm text-muted-foreground p-6 text-center">No active Sales agents.</p>
              ) : (
                salesAgents.map((p, i) => renderAgentRow(p, i, "sales"))
              )}
            </div>
          </CardContent>
        </Card>

        {/* CX-Pro Section */}
        <Card className="border border-border shadow-sm">
          <CardHeader className="pb-3 px-6 bg-gradient-to-r from-muted/50 to-muted/10 border-b">
            <CardTitle className="flex items-center gap-2 text-md font-bold text-emerald-600">
              <Trophy className="w-5 h-5 text-emerald-500" />
              CX-Pro Agents
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {cxProAgents.length === 0 ? (
                <p className="text-sm text-muted-foreground p-6 text-center">No active CX-Pro agents.</p>
              ) : (
                cxProAgents.map((p, i) => renderAgentRow(p, i, "service"))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Probation Section */}
        <Card className="border border-border shadow-sm">
          <CardHeader className="pb-3 px-6 bg-gradient-to-r from-muted/50 to-muted/10 border-b">
            <CardTitle className="flex items-center gap-2 text-md font-bold text-indigo-600">
              <Trophy className="w-5 h-5 text-indigo-500" />
              Probation Agents
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {probationAgents.length === 0 ? (
                <p className="text-sm text-muted-foreground p-6 text-center">No active Probation agents.</p>
              ) : (
                probationAgents.map((p, i) => renderAgentRow(p, i, "probation"))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Normal uncategorized leaderboard
  const isServiceView = data.every(p => p.rep.role === "service") && data.length > 0;
  const sorted = sortData(data);

  return (
    <Card>
      <CardHeader className="pb-3 px-6 bg-muted/20">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Trophy className="w-5 h-5 text-accent" />
          {isServiceView ? "CX-Pro Leaderboard" : "Agents Leaderboard"}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-border">
          {sorted.map((p, i) => renderAgentRow(p, i, p.rep.role))}
        </div>
      </CardContent>
    </Card>
  );
}
