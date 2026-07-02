import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { RepPerformance } from "@/lib/types";
import { Users, Phone, Target, TrendingUp, DollarSign, AlertCircle, Trophy } from "lucide-react";

export function TeamAnalytics({ data }: { data: RepPerformance[] }) {
  if (data.length === 0) return null;

  const totalDials = data.reduce((sum, p) => sum + p.today.dials, 0);
  const totalContacts = data.reduce((sum, p) => sum + p.today.contacts, 0);
  const totalQuotes = data.reduce((sum, p) => sum + p.today.quotes, 0);
  const totalBinds = data.reduce((sum, p) => sum + p.today.binds, 0);
  const totalPremium = data.reduce((sum, p) => sum + p.today.premium, 0);
  const avgScore = Math.round(data.reduce((sum, p) => sum + p.score.total, 0) / data.length);

  const teamContactRate = totalDials > 0 ? ((totalContacts / totalDials) * 100).toFixed(1) : "0.0";
  const teamQuoteToClose = totalQuotes > 0 ? ((totalBinds / totalQuotes) * 100).toFixed(1) : "0.0";

  const sortedByScore = [...data].sort((a, b) => b.score.total - a.score.total);
  const topPerformer = sortedByScore[0];
  const lowestPerformer = sortedByScore[sortedByScore.length - 1];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-6 flex flex-col items-center justify-center text-center">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Average Team Score</h3>
            <div className="text-5xl font-black text-primary">{avgScore}</div>
          </CardContent>
        </Card>
        
        <Card className="border-border">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Trophy className="w-5 h-5 text-accent" />
              <h3 className="font-semibold">Top Performer Today</h3>
            </div>
            <div className="flex justify-between items-center">
              <div>
                <p className="text-xl font-bold">{topPerformer.rep.name}</p>
                <p className="text-sm text-muted-foreground">Score: {topPerformer.score.total}</p>
              </div>
              <Badge variant="default" className="bg-status-elite text-white">Elite</Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <AlertCircle className="w-5 h-5 text-destructive" />
              <h3 className="font-semibold">Lowest Performer</h3>
            </div>
            <div className="flex justify-between items-center">
              <div>
                <p className="text-xl font-bold">{lowestPerformer.rep.name}</p>
                <p className="text-sm text-muted-foreground">Score: {lowestPerformer.score.total}</p>
              </div>
              <Badge variant="destructive">Needs Coaching</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4 text-center space-y-2">
            <Phone className="w-5 h-5 mx-auto text-muted-foreground" />
            <p className="text-2xl font-mono font-bold">{totalDials}</p>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Total Dials</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center space-y-2">
            <Users className="w-5 h-5 mx-auto text-muted-foreground" />
            <p className="text-2xl font-mono font-bold">{totalContacts}</p>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Total Contacts</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center space-y-2">
            <Target className="w-5 h-5 mx-auto text-muted-foreground" />
            <p className="text-2xl font-mono font-bold">{totalQuotes}</p>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Total Quotes</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center space-y-2">
            <TrendingUp className="w-5 h-5 mx-auto text-muted-foreground" />
            <p className="text-2xl font-mono font-bold">{totalBinds}</p>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Total Binds</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center space-y-2">
            <DollarSign className="w-5 h-5 mx-auto text-muted-foreground" />
            <p className="text-2xl font-mono font-bold">${totalPremium.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Total Premium</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-6 flex justify-between items-center">
            <div>
              <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Team Contact Rate</p>
              <p className="text-xs text-muted-foreground mt-1">Goal: 30%+</p>
            </div>
            <p className="text-3xl font-mono font-bold text-primary">{teamContactRate}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex justify-between items-center">
            <div>
              <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Team Quote-to-Close</p>
              <p className="text-xs text-muted-foreground mt-1">Goal: 35%+</p>
            </div>
            <p className="text-3xl font-mono font-bold text-primary">{teamQuoteToClose}%</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
