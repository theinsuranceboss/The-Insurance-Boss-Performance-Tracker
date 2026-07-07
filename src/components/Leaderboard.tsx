import { Trophy, Medal, Settings } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScoreGauge } from "./ScoreGauge";
import type { RepPerformance } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { isDayGreen } from "@/lib/engine";
import { useAppStore } from "@/lib/useAppStore";
import { useState } from "react";
import { LeaderboardConfig } from "./LeaderboardConfig";
import { ALL_FIELDS } from "./AgentMetrics";
import { Button } from "@/components/ui/button";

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
    const savedVisibility = useAppStore(state => state.leaderboardVisibility);
    const customMetrics = useAppStore(state => state.customMetrics) || [];

    const fallbackVisibility = {
      sales: ['allstatePoliciesBound', 'allstateLobQuoted', 'talkTimeMinutes', 'dials'],
      service: ['talkTimeMinutes', 'dials', 'emailsResolved', 'pivots', 'onboarding'],
      probation: ['talkTimeMinutes', 'dials', 'quotes', 'telemarketerTransfers']
    };

    // Keep the exact label overrides the user requested, plus the fallbackKey logic
    const labelOverrides: Record<string, { label: string, fallbackKey?: string }> = {
      'allstatePoliciesBound': { label: 'ITEMS' },
      'allstateLobQuoted': { label: 'QUOTES' },
      'talkTimeMinutes': { label: 'TALK TIME' },
      'dials': { label: role === 'sales' ? 'DIALS' : 'TOTAL CALLS' },
      'emailsResolved': { label: 'EMAILS/TEXTS' },
      'proactiveReferrals': { label: 'REFERRALS' },
      'pivots': { label: 'PIVOTS' },
      'onboarding': { label: 'ONBOARDING' },
      'quotes': { label: 'QUOTES' },
      'telemarketerTransfers': { label: 'TRANSFERS' }
    };

    let visibleColKeys = savedVisibility?.[role] || fallbackVisibility[role as keyof typeof fallbackVisibility] || [];
    
    if (visibleColKeys.length === 0) {
      visibleColKeys = fallbackVisibility[role as keyof typeof fallbackVisibility] || [];
    }

    let visibleCols = visibleColKeys.map((colKey: string) => {
       const override = labelOverrides[colKey];
       if (override) {
         return { key: colKey as keyof RepPerformance['today'], label: override.label, fallbackKey: override.fallbackKey };
       }
       // If no override, try ALL_FIELDS
       const field = ALL_FIELDS.find(f => f.key === colKey);
       if (field) return { key: colKey as keyof RepPerformance['today'], label: field.label.toUpperCase() };
       return { key: colKey as keyof RepPerformance['today'], label: colKey.toUpperCase() };
    });

    // Automatically append any active custom metrics for this role
    const activeCustomForRole = customMetrics.filter(c => c.role === role && !c.isDeleted);
    activeCustomForRole.forEach(cm => {
      // Avoid duplicates case-insensitively
      const cmNameLower = cm.name.toLowerCase().trim();
      if (!visibleCols.some(col => 
        (col.fallbackKey && col.fallbackKey.toLowerCase() === cmNameLower) || 
        String(col.key).toLowerCase() === cmNameLower ||
        col.label.toLowerCase() === cmNameLower
      )) {
        visibleCols.push({ key: cm.name as keyof RepPerformance['today'], label: cm.name.toUpperCase() });
      }
    });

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
              {p.rep.role === "service" ? "CX-Pro" : p.rep.role === "sales" ? "Sales" : p.rep.role === "probation" ? "Training" : p.rep.role}
            </span>
            <span className="text-xs text-muted-foreground">•</span>
            {getAgentStatusBadge(p)}
          </div>
        </div>

        <div className="flex-1 flex justify-end items-center gap-6 pr-6 overflow-x-auto">
          {visibleCols.map(({ key: col, label, fallbackKey }) => {
            let val = Number(p.today[col as keyof typeof p.today]) || 0;
            
            // Try case-insensitive fallback mapping
            if (!val && fallbackKey) {
              const matchKey = Object.keys(p.today).find(k => k.toLowerCase().trim() === fallbackKey.toLowerCase());
              if (matchKey) {
                val = Number(p.today[matchKey as keyof typeof p.today]) || 0;
              }
            }
            
            // Special formatting
            const isMoney = String(col).toLowerCase().includes('premium');
            const isTime = String(col).toLowerCase().includes('time');
            
            let displayVal = val;
            if (isMoney) displayVal = `$${Number(val).toLocaleString()}`;
            else if (isTime) displayVal = `${val}m`;
            
            let colorClass = "text-muted-foreground";
            if (isMoney) colorClass = "text-primary";
            else if (isTime) colorClass = "text-blue-600";
            else if (['quotes', 'binds', 'allstatePoliciesBound', 'allstateLobQuoted'].includes(String(col))) colorClass = "text-green-600";
            else if (['dials', 'ricochetCalls', 'ringCentralCalls'].includes(String(col))) colorClass = "text-[#113fa4]";
            else if (['proactiveReferrals', 'emailsResolved', 'onboarding', 'pivots'].includes(String(col))) colorClass = "text-purple-600";

            return (
              <div key={String(col)} className="text-right min-w-[60px]">
                <p className={`text-sm font-mono font-bold ${colorClass}`}>{displayVal}</p>
                <p className="text-[9px] text-muted-foreground uppercase tracking-wider font-extrabold">{label}</p>
              </div>
            );
          })}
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
          <CardHeader className="pb-3 px-6 bg-gradient-to-r from-muted/50 to-muted/10 border-b flex flex-row items-center justify-between">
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
          <CardHeader className="pb-3 px-6 bg-gradient-to-r from-muted/50 to-muted/10 border-b flex flex-row items-center justify-between">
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

        {/* Training Section */}
        <Card className="border border-border shadow-sm">
          <CardHeader className="pb-3 px-6 bg-gradient-to-r from-muted/50 to-muted/10 border-b flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-md font-bold text-indigo-600">
              <Trophy className="w-5 h-5 text-indigo-500" />
              Training Agents
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {probationAgents.length === 0 ? (
                <p className="text-sm text-muted-foreground p-6 text-center">No active Training agents.</p>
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
      <CardHeader className="pb-3 px-6 bg-muted/20 flex flex-row items-center justify-between">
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
