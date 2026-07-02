import { Trophy, Medal } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScoreGauge } from "./ScoreGauge";
import type { RepPerformance } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { TIER_CONFIG } from "@/lib/engine";

interface LeaderboardProps {
  data: RepPerformance[];
  sortBy: "score" | "premium" | "binds";
}

export function Leaderboard({ data, sortBy }: LeaderboardProps) {
  const sorted = [...data].sort((a, b) => {
    if (sortBy === "score") return b.score.total - a.score.total;
    if (sortBy === "premium") return b.today.premium - a.today.premium;
    return b.today.binds - a.today.binds;
  });

  const roleLabel: Record<string, string> = {
    sales: "Sales",
    service: "Service",
    telemarketer: "Telemarketer",
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Trophy className="w-5 h-5 text-accent" />
          Leaderboard
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-border">
          {sorted.map((p, i) => (
            <div
              key={p.rep.id}
              data-rep-id={p.rep.id}
              className={`flex items-center gap-4 px-6 py-4 transition-colors hover:bg-secondary/50 ${i < 3 ? "bg-primary/[0.03]" : ""}`}
            >
              <div className="w-8 text-center flex flex-col items-center">
                {i === 0 ? <Medal className="w-5 h-5 text-accent" /> : <span className="font-mono text-sm font-bold text-muted-foreground">{i + 1}</span>}
              </div>
              <div className="w-48 min-w-0">
                <p className="text-base font-semibold truncate">{p.rep.name}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs text-muted-foreground">{roleLabel[p.rep.role]}</span>
                  <span className="text-xs text-muted-foreground">•</span>
                  <Badge variant="outline" className={`text-[10px] px-1.5 py-0 border-transparent ${TIER_CONFIG[p.score.tier].class} bg-current/10 border-current bg-transparent`}>
                    {TIER_CONFIG[p.score.tier].label}
                  </Badge>
                </div>
              </div>
              
              <div className="flex-1 flex justify-end items-center gap-6 pr-6">
                <div className="text-right hidden md:block">
                  <p className="text-sm font-mono font-bold">{p.today.dials}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Dials</p>
                </div>
                <div className="text-right hidden md:block">
                  <p className="text-sm font-mono font-bold">{p.today.contacts}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Contacts</p>
                </div>
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-mono font-bold">{p.today.quotes}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Quotes</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-mono font-bold">{p.today.binds}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Binds</p>
                </div>
                <div className="text-right w-20">
                  <p className="text-sm font-mono font-bold">${p.today.premium.toLocaleString()}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Premium</p>
                </div>
              </div>

              <ScoreGauge score={p.score} size="sm" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
