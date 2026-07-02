import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { RepPerformance } from "@/lib/types";
import { Users, Phone, Target, TrendingUp, DollarSign, AlertCircle, Trophy, Activity, ShieldCheck, Clock, Mail } from "lucide-react";
import { KPICard } from "./KPICard";
import { DEFAULT_BENCHMARKS } from "@/lib/engine";
import { useAppStore } from "@/lib/useAppStore";

export function TeamAnalytics({ data }: { data: RepPerformance[] }) {
  const benchmarks = useAppStore(state => state.benchmarks);
  if (data.length === 0) return null;

  const totalDials = data.reduce((sum, p) => sum + p.today.dials, 0);
  const totalContacts = data.reduce((sum, p) => sum + p.today.contacts, 0);
  const totalQuotes = data.reduce((sum, p) => sum + p.today.quotes, 0);
  const totalBinds = data.reduce((sum, p) => sum + p.today.binds, 0);
  const totalPremium = data.reduce((sum, p) => sum + p.today.premium, 0);
  const avgScore = Math.round(data.reduce((sum, p) => sum + (p.score.total || 0), 0) / data.length);

  // Service specific totals
  const totalSaves = data.reduce((sum, p) => sum + (p.today.customerSaves || 0), 0);
  const totalIvantageSold = data.reduce((sum, p) => sum + (p.today.ivantageSold || 0), 0);
  const totalEmails = data.reduce((sum, p) => sum + (p.today.emailsResolved || 0), 0);

  const teamContactRate = totalDials > 0 ? ((totalContacts / totalDials) * 100).toFixed(1) : "0.0";
  const teamQuoteToClose = totalQuotes > 0 ? ((totalBinds / totalQuotes) * 100).toFixed(1) : "0.0";

  const isServiceView = data.every(p => p.rep.role === "service") && data.length > 0;
  const isSalesView = data.every(p => p.rep.role === "sales") && data.length > 0;

  const sortedByScore = [...data].sort((a, b) => (b.score.total || 0) - (a.score.total || 0));
  const topPerformer = sortedByScore[0];
  const lowestPerformer = sortedByScore[sortedByScore.length - 1];


  const getStatus = (val: number, target: number) => {
    if (!target) return "neutral";
    const ratio = val / target;
    if (ratio >= 0.9) return "elite";
    if (ratio >= 0.7) return "warning";
    return "danger";
  };

  const salesBenchmark = benchmarks.sales;
  const serviceBenchmark = benchmarks.service;
  const teamSize = data.length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className={`${avgScore >= 80 ? 'bg-green-50/80 border-green-200' : avgScore >= 65 ? 'bg-amber-50/80 border-amber-200' : 'bg-rose-50/80 border-rose-200'} shadow-sm transition-all border`}>
          <CardContent className="p-6 flex flex-col items-center justify-center text-center h-full min-h-[140px]">
            <h3 className={`text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-2 ${avgScore >= 80 ? 'text-green-800/60' : avgScore >= 65 ? 'text-amber-800/60' : 'text-rose-800/60'}`}>
              <Activity className="w-4 h-4" /> Average Team Score
            </h3>
            <div className={`text-6xl font-black ${avgScore >= 80 ? 'text-green-700' : avgScore >= 65 ? 'text-amber-700' : 'text-rose-700'}`}>{avgScore}</div>
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-green-50/80 shadow-sm border overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Trophy className="w-5 h-5 text-green-600" />
              <h3 className="font-bold text-sm uppercase tracking-wider text-green-800/70">Top Performer Today</h3>
            </div>
            <div className="flex justify-between items-center">
              <div>
                <p className="text-2xl font-black text-green-900">{topPerformer.rep.name}</p>
                <p className="text-xs font-bold text-green-800/60 uppercase mt-1">Score: {topPerformer.score.total}</p>
              </div>
              <Badge className="bg-green-100/50 text-green-700 font-bold border-green-200">ELITE</Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="border-rose-200 bg-rose-50/80 shadow-sm border overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <AlertCircle className="w-5 h-5 text-rose-500" />
              <h3 className="font-bold text-sm uppercase tracking-wider text-rose-800/70">Needs Attention</h3>
            </div>
            <div className="flex justify-between items-center">
              <div>
                <p className="text-2xl font-black text-rose-900">{lowestPerformer.rep.name}</p>
                <p className="text-xs font-bold text-rose-800/60 uppercase mt-1">Score: {lowestPerformer.score.total}</p>
              </div>
              <Badge className="bg-rose-100/50 text-rose-700 font-bold border-rose-200">COACHING</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <KPICard 
          label="Total Dials" 
          value={totalDials} 
          target={(isServiceView ? serviceBenchmark.dials : salesBenchmark.dials) * teamSize}
          status={getStatus(totalDials, (isServiceView ? serviceBenchmark.dials : salesBenchmark.dials) * teamSize)}
          icon={<Phone />}
        />
        <KPICard 
          label="Contacts" 
          value={totalContacts} 
          target={(isServiceView ? serviceBenchmark.contacts : salesBenchmark.contacts) * teamSize}
          status={getStatus(totalContacts, (isServiceView ? serviceBenchmark.contacts : salesBenchmark.contacts) * teamSize)}
          icon={<Users />}
        />

        {isServiceView ? (
          <>
            <KPICard 
              label="Customer Saves" 
              value={totalSaves} 
              status="neutral"
              icon={<ShieldCheck />}
            />
            <KPICard 
              label="Resolved Emails" 
              value={totalEmails} 
              status="neutral"
              icon={<Mail />}
            />
          </>
        ) : (
          <>
            <KPICard 
              label="Total Quotes" 
              value={totalQuotes} 
              target={salesBenchmark.quotes * teamSize}
              status={getStatus(totalQuotes, salesBenchmark.quotes * teamSize)}
              icon={<Target />}
            />
            <KPICard 
              label="Policies Bound" 
              value={totalBinds} 
              target={salesBenchmark.binds * teamSize}
              status={getStatus(totalBinds, salesBenchmark.binds * teamSize)}
              icon={<TrendingUp />}
            />
            <KPICard 
              label="Total Premium" 
              value={`$${totalPremium.toLocaleString()}`} 
              target={`$${(salesBenchmark.premium * teamSize).toLocaleString()}`}
              status={getStatus(totalPremium, salesBenchmark.premium * teamSize)}
              icon={<DollarSign />}
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <KPICard 
          label="Team Contact Rate" 
          value={`${teamContactRate}%`} 
          target="30%+"
          status={parseFloat(teamContactRate) >= 30 ? "elite" : parseFloat(teamContactRate) >= 20 ? "warning" : "danger"}
          icon={<Users />}
        />
        <KPICard 
          label="Team Quote-to-Close" 
          value={`${teamQuoteToClose}%`} 
          target="35%+"
          status={parseFloat(teamQuoteToClose) >= 35 ? "elite" : parseFloat(teamQuoteToClose) >= 25 ? "warning" : "danger"}
          icon={<TrendingUp />}
        />
      </div>
    </div>
  );
}



