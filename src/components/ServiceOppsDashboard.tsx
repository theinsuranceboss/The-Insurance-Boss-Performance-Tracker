import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAppStore } from "@/lib/useAppStore";
import { aggregateMetrics } from "@/lib/engine";
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, isWithinInterval, parseISO } from "date-fns";
import type { Rep, DailyMetrics } from "@/lib/types";
import { Badge } from "@/components/ui/badge";

interface ServiceOppsDashboardProps {
    date: string;
    agentId?: string;
    viewMode?: 'daily' | 'weekly' | 'monthly';
}

const PremiumGauge = ({ value, label, max, id }: { value: number, label: string, max: number, id: string }) => {
    const percentage = Math.min((value / max) * 100, 100);
    const radius = 40;
    const circumference = Math.PI * radius; // Semi-circle
    const dashOffset = circumference * (1 - percentage / 100);

    const getStatusStyles = (percent: number) => {
        if (percent >= 90) return { bg: "bg-green-500", text: "text-white", label: "text-green-50", stroke: "#ffffff", arc: "#ffffff" }; 
        if (percent >= 70) return { bg: "bg-amber-500", text: "text-white", label: "text-amber-50", stroke: "#ffffff", arc: "#ffffff" };
        return { bg: "bg-rose-500", text: "text-white", label: "text-rose-50", stroke: "#ffffff", arc: "#ffffff" };
    };

    const styles = getStatusStyles(percentage);

    return (
        <Card className={`flex flex-col items-center justify-center p-6 rounded-2xl border-none shadow-lg transition-all duration-700 h-full group ${styles.bg}`}>
            <div className="relative w-44 h-28 flex items-center justify-center">
                <svg className="w-full h-full" viewBox="0 0 100 60">
                    <defs>
                        <filter id="shadow">
                           <feDropShadow dx="0" dy="1" stdDeviation="1" floodOpacity="0.3"/>
                        </filter>
                    </defs>
                    {/* Background Arc */}
                    <path
                        d="M 10 50 A 40 40 0 0 1 90 50"
                        fill="none"
                        stroke="rgba(255,255,255,0.2)"
                        strokeWidth="7"
                        strokeLinecap="round"
                    />
                    {/* Progress Arc */}
                    <path
                        d="M 10 50 A 40 40 0 0 1 90 50"
                        fill="none"
                        stroke={styles.arc}
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        style={{
                            strokeDashoffset: dashOffset,
                            transition: "stroke-dashoffset 1.5s cubic-bezier(0.34, 1.56, 0.64, 1)",
                            filter: "url(#shadow)"
                        }}
                    />
                    {/* Tick Marks */}
                    {[0, 25, 50, 75, 100].map(tick => {
                        const angle = (tick / 100) * 180;
                        const rad = (angle * Math.PI) / 180;
                        const x1 = 50 - 45 * Math.cos(rad);
                        const y1 = 50 - 45 * Math.sin(rad);
                        const x2 = 50 - 40 * Math.cos(rad);
                        const y2 = 50 - 40 * Math.sin(rad);
                        return (
                            <line key={tick} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
                        );
                    })}
                </svg>
                <div className="absolute inset-x-0 bottom-2 flex flex-col items-center">
                    <span className={`text-4xl font-black tracking-tighter transition-all duration-700 ${styles.text}`}>{value}</span>
                    <div className={`flex justify-between w-32 text-[8px] font-bold uppercase mt-1 px-1 ${styles.label}`}>
                        <span>0</span>
                        <span>{max} Goal</span>
                    </div>
                </div>
            </div>
            <p className={`text-[11px] font-black uppercase text-center tracking-tight leading-none mt-4 max-w-[120px] ${styles.text}`}>
                {label}
            </p>
        </Card>
    );
};

export function ServiceOppsDashboard({ date, agentId = 'all', viewMode = 'daily' }: ServiceOppsDashboardProps) {
    const reps = useAppStore(s => s.reps);
    const accountabilityLog = useAppStore(s => s.accountabilityLog);

    const targetDate = parseISO(date);
    
    const dateInterval = useMemo(() => {
        if (viewMode === 'weekly') {
            return { start: startOfWeek(targetDate), end: endOfWeek(targetDate) };
        }
        if (viewMode === 'monthly') {
            return { start: startOfMonth(targetDate), end: endOfMonth(targetDate) };
        }
        return { start: targetDate, end: targetDate };
    }, [targetDate, viewMode]);

    const serviceReps = useMemo(() => {
        let list = reps.filter(r => r.role === 'service');
        if (agentId !== 'all') {
            list = list.filter(r => r.id === agentId);
        }
        return list;
    }, [reps, agentId]);

    const currentStats = useMemo(() => {
        return serviceReps.map(rep => {
            const logs = (accountabilityLog || {})[rep.id] || [];
            const inRange = logs.filter(l => {
                const d = parseISO(l.date);
                return isWithinInterval(d, dateInterval);
            });
            const metrics = inRange.length > 0 ? aggregateMetrics(inRange) : {
                sgOppsCreated: 0, sgLifeReferralsSent: 0, sgTotalQuotedHHs: 0,
                sgCrossSellQuotedHHs: 0, sgCrossSellQuotedByOthers: 0, sgOutboundGrossSellsBySelf: 0, sgInboundGrossSellsBySelf: 0,
                sgReferralHHs: 0, sgReferralsQuotedBySelf: 0, sgReferralsQuotedByOthers: 0,
                sgOutboundQuotedHHs: 0, sgOutboundNewProspectQuotedByOthers: 0
            } as any;
            return { rep, metrics };
        });
    }, [serviceReps, accountabilityLog, dateInterval]);

    const totals = useMemo(() => {
        return currentStats.reduce((acc, s) => ({
            sgOppsCreated: acc.sgOppsCreated + (s.metrics.sgOppsCreated || 0),
            sgLifeReferralsSent: acc.sgLifeReferralsSent + (s.metrics.sgLifeReferralsSent || 0),
            sgTotalQuotedHHs: acc.sgTotalQuotedHHs + (s.metrics.sgTotalQuotedHHs || 0),
            sgCrossSellQuotedHHs: acc.sgCrossSellQuotedHHs + (s.metrics.sgCrossSellQuotedHHs || 0),
            sgCrossSellQuotedByOthers: acc.sgCrossSellQuotedByOthers + (s.metrics.sgCrossSellQuotedByOthers || 0),
            sgOutboundGrossSellsBySelf: acc.sgOutboundGrossSellsBySelf + (s.metrics.sgOutboundGrossSellsBySelf || 0),
            sgInboundGrossSellsBySelf: acc.sgInboundGrossSellsBySelf + (s.metrics.sgInboundGrossSellsBySelf || 0),
            sgReferralHHs: acc.sgReferralHHs + (s.metrics.sgReferralHHs || 0),
            sgReferralsQuotedBySelf: acc.sgReferralsQuotedBySelf + (s.metrics.sgReferralsQuotedBySelf || 0),
            sgReferralsQuotedByOthers: acc.sgReferralsQuotedByOthers + (s.metrics.sgReferralsQuotedByOthers || 0),
            sgOutboundQuotedHHs: acc.sgOutboundQuotedHHs + (s.metrics.sgOutboundQuotedHHs || 0),
            sgOutboundNewProspectQuotedByOthers: acc.sgOutboundNewProspectQuotedByOthers + (s.metrics.sgOutboundNewProspectQuotedByOthers || 0),
        }), {
            sgOppsCreated: 0, sgLifeReferralsSent: 0, sgTotalQuotedHHs: 0,
            sgCrossSellQuotedHHs: 0, sgCrossSellQuotedByOthers: 0, sgOutboundGrossSellsBySelf: 0, sgInboundGrossSellsBySelf: 0,
            sgReferralHHs: 0, sgReferralsQuotedBySelf: 0, sgReferralsQuotedByOthers: 0,
            sgOutboundQuotedHHs: 0, sgOutboundNewProspectQuotedByOthers: 0
        });
    }, [currentStats]);

    const periodText = useMemo(() => {
        if (viewMode === 'weekly') return `Week of ${format(dateInterval.start, 'MMM do')} - ${format(dateInterval.end, 'MMM do')}`;
        if (viewMode === 'monthly') return `Month of ${format(targetDate, 'MMMM yyyy')}`;
        return format(targetDate, 'MMMM do, yyyy');
    }, [viewMode, dateInterval, targetDate]);

    // Adjust goals based on period
    const goalMultiplier = useMemo(() => {
        if (viewMode === 'daily') return 1;
        const dayOfWeek = targetDate.getDay();
        if (viewMode === 'weekly') {
            if (dayOfWeek === 0 || dayOfWeek === 6) return 5;
            return dayOfWeek;
        }
        
        // monthly
        const year = targetDate.getFullYear();
        const month = targetDate.getMonth();
        const dayOfMonth = targetDate.getDate();
        let count = 0;
        for (let d = 1; d <= dayOfMonth; d++) {
            const tempDate = new Date(year, month, d);
            const tempDayOfWeek = tempDate.getDay();
            if (tempDayOfWeek !== 0 && tempDayOfWeek !== 6) {
                count++;
            }
        }
        return count;
    }, [viewMode, targetDate]);

    return (
        <Card className="bg-[#fcfcfd] border-none shadow-none space-y-8 p-1">
            <header className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
                <div>
                   <Badge className="bg-[#113fa4] mb-2 uppercase tracking-widest text-[10px] px-3 py-1 font-black">Admin Insights</Badge>
                   <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase leading-none">
                      Service Generated <span className="text-[#113fa4]">Opportunities</span>
                   </h1>
                   <p className="text-slate-400 text-sm font-medium mt-1">
                        {agentId === 'all' ? 'Team-wide' : serviceReps[0]?.name} production audit for {periodText}
                   </p>
                </div>
            </header>

            <div className="grid lg:grid-cols-4 gap-6 px-1">
                <PremiumGauge id="total" label="Total Opportunities Created" value={totals.sgOppsCreated} max={25 * goalMultiplier} />
                <PremiumGauge id="cross" label="Cross Sell Quoted Households" value={totals.sgCrossSellQuotedHHs} max={15 * goalMultiplier} />
                <PremiumGauge id="ref" label="New Customer Referral Quotes" value={totals.sgReferralHHs} max={10 * goalMultiplier} />
                <PremiumGauge id="out" label="Outbound Prospecting Quotes" value={totals.sgOutboundQuotedHHs} max={10 * goalMultiplier} />
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                {/* Summary Table */}
                <Card className="rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <Table>
                        <TableHeader className="bg-slate-50">
                            <TableRow className="hover:bg-transparent border-slate-200">
                                <TableHead className="font-black text-slate-900 text-[10px] uppercase tracking-wider py-4">Employee</TableHead>
                                <TableHead className="font-black text-slate-900 text-center text-[10px] uppercase tracking-wider border-l border-slate-200/50">SG Opps</TableHead>
                                <TableHead className="font-black text-slate-900 text-center text-[10px] uppercase tracking-wider border-l border-slate-200/50">SG Life</TableHead>
                                <TableHead className="font-black text-slate-900 text-center text-[10px] uppercase tracking-wider border-l border-slate-200/50">SG Totals</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {currentStats.map(s => (
                                <TableRow key={s.rep.id} className="border-slate-100 hover:bg-transparent transition-colors">
                                    <TableCell className="font-bold text-slate-700 py-3">{s.rep.name}</TableCell>
                                    <TableCell className={`text-center font-black border-l border-slate-100/50 ${s.metrics.sgOppsCreated > 0 ? 'text-[#113fa4] bg-blue-50/30' : 'text-slate-400'}`}>{s.metrics.sgOppsCreated || 0}</TableCell>
                                    <TableCell className={`text-center font-black border-l border-slate-100/50 ${s.metrics.sgLifeReferralsSent > 0 ? 'text-[#113fa4] bg-blue-50/30' : 'text-slate-400'}`}>{s.metrics.sgLifeReferralsSent || 0}</TableCell>
                                    <TableCell className="text-center font-black text-slate-900 border-l border-slate-100/50 bg-slate-50/20">{s.metrics.sgTotalQuotedHHs || 0}</TableCell>
                                </TableRow>
                            ))}
                            <TableRow className="bg-[#113fa4] text-white font-black hover:bg-[#113fa4]">
                                <TableCell className="py-4 rounded-bl-2xl">TEAM TOTALS</TableCell>
                                <TableCell className="text-center border-l border-white/10">{totals.sgOppsCreated}</TableCell>
                                <TableCell className="text-center border-l border-white/10">{totals.sgLifeReferralsSent}</TableCell>
                                <TableCell className="text-center bg-[#0d2f7a] rounded-br-2xl border-l border-white/10">{totals.sgTotalQuotedHHs}</TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </Card>

                {/* Cross Sell Table */}
                <Card className="rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <Table>
                        <TableHeader className="bg-slate-50">
                            <TableRow className="hover:bg-transparent border-slate-200">
                                <TableHead className="font-black text-slate-900 text-[10px] uppercase tracking-wider py-4">Employee</TableHead>
                                <TableHead className="font-black text-slate-900 text-center text-[10px] uppercase tracking-wider border-l border-slate-200/50">Cross Sell</TableHead>
                                <TableHead className="font-black text-slate-900 text-center text-[10px] uppercase tracking-wider border-l border-slate-200/50">Others</TableHead>
                                <TableHead className="font-black text-slate-900 text-center text-[10px] uppercase tracking-wider border-l border-slate-200/50">Inbound</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {currentStats.map(s => (
                                <TableRow key={s.rep.id} className="border-slate-100 hover:bg-transparent transition-colors">
                                    <TableCell className="font-bold text-slate-700 py-3">{s.rep.name}</TableCell>
                                    <TableCell className={`text-center font-black border-l border-slate-100/50 ${s.metrics.sgCrossSellQuotedHHs > 0 ? 'text-[#113fa4] bg-blue-50/30' : 'text-slate-400'}`}>{s.metrics.sgCrossSellQuotedHHs || 0}</TableCell>
                                    <TableCell className={`text-center font-black border-l border-slate-100/50 ${s.metrics.sgCrossSellQuotedByOthers > 0 ? 'text-[#113fa4] bg-blue-50/30' : 'text-slate-400'}`}>{s.metrics.sgCrossSellQuotedByOthers || 0}</TableCell>
                                    <TableCell className="text-center font-black text-slate-900 border-l border-slate-100/50 bg-slate-50/20">{s.metrics.sgInboundGrossSellsBySelf || 0}</TableCell>
                                </TableRow>
                            ))}
                            <TableRow className="bg-[#113fa4] text-white font-black hover:bg-[#113fa4]">
                                <TableCell className="py-4 rounded-bl-2xl">CROSS SELL TOTALS</TableCell>
                                <TableCell className="text-center border-l border-white/10">{totals.sgCrossSellQuotedHHs}</TableCell>
                                <TableCell className="text-center border-l border-white/10">{totals.sgCrossSellQuotedByOthers}</TableCell>
                                <TableCell className="text-center bg-[#0d2f7a] rounded-br-2xl border-l border-white/10">{totals.sgInboundGrossSellsBySelf}</TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </Card>

                {/* Referral Table */}
                <Card className="rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <Table>
                        <TableHeader className="bg-slate-50">
                            <TableRow className="hover:bg-transparent border-slate-200">
                                <TableHead className="font-black text-slate-900 text-[10px] uppercase tracking-wider py-4">Employee</TableHead>
                                <TableHead className="font-black text-slate-900 text-center text-[10px] uppercase tracking-wider border-l border-slate-200/50">Referral</TableHead>
                                <TableHead className="font-black text-slate-900 text-center text-[10px) uppercase tracking-wider border-l border-slate-200/50">Self</TableHead>
                                <TableHead className="font-black text-slate-900 text-center text-[10px] uppercase tracking-wider border-l border-slate-200/50">Others</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {currentStats.map(s => (
                                <TableRow key={s.rep.id} className="border-slate-100 hover:bg-transparent transition-colors">
                                    <TableCell className="font-bold text-slate-700 py-3">{s.rep.name}</TableCell>
                                    <TableCell className={`text-center font-black border-l border-slate-100/50 ${s.metrics.sgReferralHHs > 0 ? 'text-[#113fa4] bg-blue-50/30' : 'text-slate-400'}`}>{s.metrics.sgReferralHHs || 0}</TableCell>
                                    <TableCell className={`text-center font-black border-l border-slate-100/50 ${s.metrics.sgReferralsQuotedBySelf > 0 ? 'text-[#113fa4] bg-blue-50/30' : 'text-slate-400'}`}>{s.metrics.sgReferralsQuotedBySelf || 0}</TableCell>
                                    <TableCell className="text-center font-black text-slate-900 border-l border-slate-100/50 bg-slate-50/20">{s.metrics.sgReferralsQuotedByOthers || 0}</TableCell>
                                </TableRow>
                            ))}
                            <TableRow className="bg-[#113fa4] text-white font-black hover:bg-[#113fa4]">
                                <TableCell className="py-4 rounded-bl-2xl">REFERRAL TOTALS</TableCell>
                                <TableCell className="text-center border-l border-white/10">{totals.sgReferralHHs}</TableCell>
                                <TableCell className="text-center border-l border-white/10">{totals.sgReferralsQuotedBySelf}</TableCell>
                                <TableCell className="text-center bg-[#0d2f7a] rounded-br-2xl border-l border-white/10">{totals.sgReferralsQuotedByOthers}</TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </Card>

                {/* Outbound Table */}
                <Card className="rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <Table>
                        <TableHeader className="bg-slate-50">
                            <TableRow className="hover:bg-transparent border-slate-200">
                                <TableHead className="font-black text-slate-900 text-[10px] uppercase tracking-wider py-4">Employee</TableHead>
                                <TableHead className="font-black text-slate-900 text-center text-[10px] uppercase tracking-wider border-l border-slate-200/50">Outbound</TableHead>
                                <TableHead className="font-black text-slate-900 text-center text-[10px] uppercase tracking-wider border-l border-slate-200/50">Others</TableHead>
                                <TableHead className="font-black text-slate-900 text-center text-[10px] uppercase tracking-wider border-l border-slate-200/50">Self</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {currentStats.map(s => (
                                <TableRow key={s.rep.id} className="border-slate-100 hover:bg-transparent transition-colors">
                                    <TableCell className="font-bold text-slate-700 py-3">{s.rep.name}</TableCell>
                                    <TableCell className={`text-center font-black border-l border-slate-100/50 ${s.metrics.sgOutboundQuotedHHs > 0 ? 'text-[#113fa4] bg-blue-50/30' : 'text-slate-400'}`}>{s.metrics.sgOutboundQuotedHHs || 0}</TableCell>
                                    <TableCell className={`text-center font-black border-l border-slate-100/50 ${s.metrics.sgOutboundNewProspectQuotedByOthers > 0 ? 'text-[#113fa4] bg-blue-50/30' : 'text-slate-400'}`}>{s.metrics.sgOutboundNewProspectQuotedByOthers || 0}</TableCell>
                                    <TableCell className="text-center font-black text-slate-900 border-l border-slate-100/50 bg-slate-50/20">{s.metrics.sgOutboundGrossSellsBySelf || 0}</TableCell>
                                </TableRow>
                            ))}
                            <TableRow className="bg-[#113fa4] text-white font-black hover:bg-[#113fa4]">
                                <TableCell className="py-4 rounded-bl-2xl">OUTBOUND TOTALS</TableCell>
                                <TableCell className="text-center border-l border-white/10">{totals.sgOutboundQuotedHHs}</TableCell>
                                <TableCell className="text-center border-l border-white/10">{totals.sgOutboundNewProspectQuotedByOthers}</TableCell>
                                <TableCell className="text-center bg-[#0d2f7a] rounded-br-2xl border-l border-white/10">{totals.sgOutboundGrossSellsBySelf}</TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </Card>
            </div>
        </Card>
    );
}
