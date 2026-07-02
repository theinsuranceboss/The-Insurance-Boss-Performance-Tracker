import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { KPICard } from "./KPICard";
import { DiagnosisPanel } from "./DiagnosisPanel";
import { WeeklyChart } from "./WeeklyChart";
import { ContactsList } from "./ContactsList";
import type { RepPerformance, Contact, DailyMetrics } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Upload, UserIcon, Phone, DollarSign, Target, Clock, Users, FileText, TrendingUp, ShieldCheck, Activity, Trash2, Star, HeartHandshake, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/useAppStore";
import { useRef, useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { generateContacts } from "@/lib/mock-data";
import { calculateMultiPath, calculateLiveMetrics } from "@/lib/engine";

interface RepDetailProps {
  perf: RepPerformance;
  onBack: () => void;
  onUpdateToday?: (metrics: DailyMetrics) => void;
}

export function RepDetail({ perf, onBack }: RepDetailProps) {
  const { rep, today, kpis, score, diagnoses, alertLevel } = perf;

  const user = useAppStore((state) => state.user);
  const repPhotos = useAppStore((state) => state.repPhotos);
  const setRepPhoto = useAppStore((state) => state.setRepPhoto);
  const clearRepMetrics = useAppStore((state) => state.clearRepMetrics);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const clientActivityLogsMap = useAppStore(state => state.clientActivityLogs);
  const clientActivityLogs = clientActivityLogsMap[rep.id] || [];
  const recentLogs = clientActivityLogs.slice(0, 5);

  const [contacts, setContacts] = useState<Contact[]>([]);
  useEffect(() => {
    setContacts(generateContacts(rep.id, 15));
  }, [rep.id]);

  const canEditPhoto = user?.role === "admin" || user?.id === rep.id;
  const avatarUrl = repPhotos[rep.id];

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setRepPhoto(rep.id, reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const getStatus = (val: number, goal: number): "elite" | "warning" | "danger" | "neutral" => {
    if (!goal) return "neutral";
    const percent = val / goal;
    if (percent >= 1) return "elite";
    if (percent >= 0.8) return "warning";
    return "danger";
  };

  // Multi-path achievement scoring (drives hero card color)
  const multiPath = calculateMultiPath(today);
  const liveMetrics = calculateLiveMetrics(today, clientActivityLogs);

  const heroBg =
    multiPath.heroColor === "green" ? "bg-green-600" :
    multiPath.heroColor === "yellow" ? "bg-yellow-500" :
    "bg-rose-600";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="relative group rounded-full overflow-hidden w-16 h-16 bg-card border border-border shadow-sm flex items-center justify-center shrink-0">
          {avatarUrl ? (
            <img src={avatarUrl} alt={rep.name} className="w-full h-full object-cover" />
          ) : (
            <UserIcon className="w-8 h-8 text-muted-foreground" />
          )}
          {canEditPhoto && (
            <div
              className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-5 h-5 text-white" />
            </div>
          )}
          <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handlePhotoUpload} />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold">{rep.name}</h2>
            {alertLevel !== "none" && (
              <Badge variant="destructive" className="animate-pulse-yellow px-2 py-0.5">
                {alertLevel.toUpperCase()}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground capitalize">{rep.role} Rep • Team {rep.team}</p>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="bg-muted">
          <TabsTrigger value="overview" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Overview</TabsTrigger>
          <TabsTrigger value="service" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Service</TabsTrigger>
          <TabsTrigger value="contacts" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">All Contacts</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">

          {/* Row 1: Performance Hero Section */}
          <div className="flex flex-col md:flex-row gap-6">
            <Card className={`md:w-1/3 ${heroBg} text-white shadow-lg flex flex-col justify-center relative overflow-hidden border-none transition-colors duration-500`}>
              <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-2xl -mr-14 -mt-14" />
              <div className="absolute bottom-0 left-0 w-28 h-28 bg-black/10 rounded-full blur-2xl -ml-10 -mb-10" />
              <CardContent className="p-6 md:p-8 flex items-start justify-center flex-col h-full relative z-10 w-full min-h-[220px]">
                <p className="text-white/90 text-sm font-semibold mb-1 tracking-wide uppercase">Elite Score</p>
                <div className="text-[6rem] leading-[0.85] font-black tracking-tighter mb-4">{score.total.toFixed(1)}</div>
                <Badge className="bg-white/20 text-white hover:bg-white/30 font-bold px-3 py-1 border border-white/30 shadow-sm text-xs tracking-wider backdrop-blur-sm">
                  {score.tier.toUpperCase()}
                </Badge>
              </CardContent>
            </Card>

            <div className="md:w-2/3 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {rep.role !== "telemarketer" ? (
                <>
                  <KPICard label="Dials" value={today.dials} target={100} status={getStatus(today.dials, 100)} variant="top" icon={<Phone className="w-5 h-5"/>} />
                  <KPICard label="Premium" value={`$${today.premium.toLocaleString()}`} target="$5,000" status={getStatus(today.premium, 2500)} variant="top" icon={<DollarSign className="w-5 h-5"/>} />
                  <KPICard label="Policies Bound" value={today.binds} target={2} status={getStatus(today.binds, 2)} variant="top" icon={<Target className="w-5 h-5"/>} />
                </>
              ) : (
                <>
                  <KPICard label="Dials" value={today.dials} target={100} status={getStatus(today.dials, 100)} variant="top" icon={<Phone className="w-5 h-5"/>} />
                  <KPICard label="Appointments" value={today.appointments} target={7} status={getStatus(today.appointments, 7)} variant="top" icon={<Target className="w-5 h-5"/>} />
                  <KPICard label="Shows" value={today.shows} target={4} status={getStatus(today.shows, 4)} variant="top" icon={<Users className="w-5 h-5"/>} />
                </>
              )}
            </div>
          </div>

          {/* Live Metrics Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Bundle Rate */}
            <Card className="border-border shadow-sm">
              <CardContent className="p-4">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Bundle Rate</p>
                <div className={`text-3xl font-black ${liveMetrics.bundleRate >= 60 ? 'text-green-600' : liveMetrics.bundleRate >= 40 ? 'text-yellow-600' : 'text-[#113fa4]'}`}>
                  {liveMetrics.bundleRate}%
                </div>
                <p className="text-[10px] text-muted-foreground mt-1">HHs with &gt;1 LOB</p>
              </CardContent>
            </Card>
            {/* Close Rate */}
            <Card className="border-border shadow-sm">
              <CardContent className="p-4">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Close Rate</p>
                <div className={`text-3xl font-black ${liveMetrics.closeRate >= 40 ? 'text-green-600' : liveMetrics.closeRate >= 25 ? 'text-yellow-600' : 'text-[#113fa4]'}`}>
                  {liveMetrics.closeRate}%
                </div>
                <p className="text-[10px] text-muted-foreground mt-1">Binds / Quotes</p>
              </CardContent>
            </Card>
            {/* Activity Progress */}
            <Card className="border-border shadow-sm col-span-2 lg:col-span-1">
              <CardContent className="p-4">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Activity Progress</p>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Dials {today.dials}/150</span>
                    <span className={`font-bold ${today.dials >= 150 ? 'text-green-600' : 'text-[#113fa4]'}`}>{Math.round((today.dials/150)*100)}%</span>
                  </div>
                  <Progress value={Math.min((today.dials/150)*100, 100)} className="h-2" />
                  <div className="flex justify-between text-xs mt-1">
                    <span className="text-muted-foreground">Talk {today.talkTimeMinutes}m/210</span>
                    <span className={`font-bold ${today.talkTimeMinutes >= 210 ? 'text-green-600' : 'text-[#113fa4]'}`}>{Math.round((today.talkTimeMinutes/210)*100)}%</span>
                  </div>
                  <Progress value={Math.min((today.talkTimeMinutes/210)*100, 100)} className="h-2" />
                </div>
              </CardContent>
            </Card>
            {/* Lines / HH */}
            <Card className="border-border shadow-sm">
              <CardContent className="p-4">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Lines / HH</p>
                <div className={`text-3xl font-black ${liveMetrics.linesPerHousehold >= 2 ? 'text-green-600' : liveMetrics.linesPerHousehold >= 1.5 ? 'text-yellow-600' : 'text-[#113fa4]'}`}>
                  {liveMetrics.linesPerHousehold || '—'}
                </div>
                <p className="text-[10px] text-muted-foreground mt-1">LOBs per Household</p>
              </CardContent>
            </Card>
          </div>

          {/* Row 2: Insights Grid */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-primary" /> Score Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-4">
                  {[
                    { label: "Activity (30%)", value: score.activity, color: "bg-[#113fa4] text-[#113fa4]" },
                    { label: "Conversion (30%)", value: score.conversion, color: "bg-[#48bee5] text-[#48bee5]" },
                    { label: "Production (40%)", value: score.production, color: "bg-[#113fa4] text-[#113fa4]" },
                  ].map((s) => (
                    <div key={s.label}>
                      <div className="flex justify-between items-end mb-1">
                        <p className="text-xs text-muted-foreground">{s.label}</p>
                        <span className={`font-mono text-xs font-bold ${s.color.split(" ")[1]}`}>{s.value.toFixed(1)}</span>
                      </div>
                      <div className="flex-1 h-3 rounded-full bg-secondary overflow-hidden">
                        <div
                          className={`h-full ${s.color.split(" ")[0]}`}
                          style={{ width: `${Math.min(s.value, 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <Activity className="w-4 h-4 text-primary" /> Performance Diagnosis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <DiagnosisPanel diagnoses={diagnoses} />
              </CardContent>
            </Card>
          </div>

          {/* Row 3: Key Metrics */}
          <Card className="border-border shadow-sm">
            <CardHeader className="pb-3 bg-muted/20">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-bold tracking-tight text-foreground">Key Metrics</CardTitle>
                {user?.role === "admin" && (
                  <Button
                    variant="destructive"
                    size="sm"
                    className="h-7 text-xs gap-1.5 opacity-80 hover:opacity-100"
                    onClick={() => {
                      const confirmed = window.confirm(
                        `Clear all daily metric data for ${rep.name}? This will move their logged numbers to the Recycle Bin. Client activity logs will be kept.`
                      );
                      if (confirmed) {
                        clearRepMetrics(rep.id);
                        // Use dynamic import to avoid circular dep
                        import("sonner").then(({ toast }) =>
                          toast.success(`Key Metrics data for ${rep.name} cleared and sent to Recycle Bin.`)
                        );
                      }
                    }}
                  >
                    <Trash2 className="w-3 h-3" /> Clear Metrics
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-4 sm:p-6 bg-muted/5">
              <div className="grid grid-cols-2 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                <KPICard label="Talk Time" value={today.talkTimeMinutes} suffix="m" target="180m" status={getStatus(today.talkTimeMinutes, 180)} icon={<Clock />} />
                <KPICard label="Contacts" value={today.contacts || 0} target={30} status={getStatus(today.contacts || 0, 30)} icon={<Users />} />
                {rep.role !== "telemarketer" && (
                  <>
                    <KPICard label="Quotes" value={today.quotes} target={5} status={getStatus(today.quotes, 5)} icon={<FileText />} />
                    <KPICard label="Items Sold" value={today.allstateItemsSold || 0} target={10} status={getStatus(today.allstateItemsSold || 0, 10)} icon={<TrendingUp />} />
                    <KPICard label="Close Rate" value={((today.binds / (today.quotes || 1)) * 100).toFixed(1)} suffix="%" target="40%" status={getStatus((today.binds / (today.quotes || 1)), 0.4)} icon={<Target />} />
                    <KPICard label="Items/Policy" value={((today.allstateItemsSold || 0) / (today.binds || 1)).toFixed(1)} target="2.0" status={getStatus(((today.allstateItemsSold || 0) / (today.binds || 1)), 2.0)} icon={<ShieldCheck />} />
                  </>
                )}
                {rep.role === "telemarketer" && (
                  <>
                     <KPICard label="Show Rate" value={kpis.showRate.toFixed(1)} suffix="%" target="60%" status={getStatus(kpis.showRate, 60)} icon={<Target />} />
                  </>
                )}
                {rep.role === "service" && (
                  <>
                    <KPICard label="Endorsements" value={today.endorsements} target={15} icon={<FileText />} />
                    <KPICard label="Retention" value={today.retention} suffix="%" target="93%" status={getStatus(today.retention, 93)} icon={<ShieldCheck />} />
                    <KPICard label="Cross-Sells" value={today.crossSells} target={5} status={getStatus(today.crossSells, 5)} icon={<TrendingUp />} />
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Daily Accountability - Viewing Mode only */}
          <Card className="border-primary/10 shadow-sm">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                Daily Accountability Highlights
              </CardTitle>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-5">
              <div>
                <p className="text-[10px] font-bold uppercase text-muted-foreground mb-1">Day's Highlights & Service Time</p>
                <div className={`text-sm border-l-2 border-green-500/50 pl-3 py-0.5 whitespace-pre-wrap`}>
                  {today.serviceTime && (
                    <Badge variant="outline" className="mb-2 block w-fit">Service Time: {today.serviceTime} mins</Badge>
                  )}
                  {today.daysHighlights
                    ? <em className="text-foreground not-italic">{today.daysHighlights}</em>
                    : <span className="text-muted-foreground italic text-xs">No highlights submitted.</span>
                  }
                </div>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-muted-foreground mb-1">Notes for Leadership</p>
                <div className={`text-sm border-l-2 border-primary/50 pl-3 py-0.5 whitespace-pre-wrap`}>
                  {today.notesForLeadership
                    ? <em className="text-foreground not-italic">{today.notesForLeadership}</em>
                    : <span className="text-muted-foreground italic text-xs">No notes for leadership submitted.</span>
                  }
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Client Activity Table */}
          <Card className="border-border shadow-sm">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                Recent Client Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recentLogs.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow className="border-border/50">
                      <TableHead>Client Name</TableHead>
                      <TableHead>Lead Source</TableHead>
                      <TableHead>Auto Limits</TableHead>
                      <TableHead>Outcome</TableHead>
                      <TableHead>Lines of Business</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentLogs.map((log) => (
                      <TableRow key={log.id} className="border-border/50">
                        <TableCell className="font-medium text-primary">{log.clientName}</TableCell>
                        <TableCell className="text-xs">{log.leadSource || <span className="text-muted-foreground">—</span>}</TableCell>
                        <TableCell>
                          {log.linesOfBusiness.includes("Auto") && log.autoLimits
                            ? <Badge variant="outline" className="text-xs">{log.autoLimits}</Badge>
                            : <span className="text-muted-foreground">—</span>}
                        </TableCell>
                        <TableCell>
                          {log.dispositionType === "Presented Outcome" 
                            ? <Badge variant="outline" className={`${log.presentedOutcomeStatus?.includes("Sold") ? "bg-green-500/10 text-green-500 border-green-500/20" : ""}`}>{log.presentedOutcomeStatus}</Badge>
                            : <span className="text-muted-foreground">{log.dispositionType}</span>}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {log.linesOfBusiness.length > 0 
                              ? log.linesOfBusiness.map(lob => <Badge key={lob} variant="secondary" className="text-xs bg-muted/50 hover:bg-muted">{lob}</Badge>)
                              : <span className="text-muted-foreground">-</span> }
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center text-sm text-muted-foreground py-6 italic border rounded-lg border-dashed">
                  No recent activity logged. Use "Log Activity" to start tracking.
                </div>
              )}
            </CardContent>
          </Card>



          {/* Weekly Trends & Contacts */}
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <WeeklyChart weekData={perf.weekMetrics} role={rep.role} />
            </div>
            <div>
              <ContactsList contacts={contacts.slice(0, 3)} />
            </div>
          </div>
        </TabsContent>

        {/* SERVICE TAB */}
        <TabsContent value="service" className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Service Score Hero */}
          <div className="grid md:grid-cols-3 gap-6">
            <Card className={`${multiPath.pathC.hit ? 'bg-green-600' : multiPath.pathC.score >= 50 ? 'bg-yellow-500' : 'bg-rose-600'} text-white border-none shadow-lg`}>
              <CardContent className="p-6 flex flex-col justify-center items-center text-center h-full min-h-[160px]">
                <p className="text-white/80 text-xs font-bold uppercase tracking-wider mb-1">Service Score (Path C)</p>
                <div className="text-6xl font-black mb-2">{multiPath.pathC.score}</div>
                <Badge className="bg-white/20 text-white border-white/30 font-bold">{multiPath.pathC.label}</Badge>
              </CardContent>
            </Card>
            <Card className={`border-l-4 ${multiPath.pathA.hit ? 'border-l-green-500' : 'border-l-rose-500'} shadow-sm`}>
              <CardContent className="p-5">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">Path A — Production</p>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Items Sold</span>
                    <span className={`font-bold ${multiPath.pathA.items >= 2 ? 'text-green-600' : 'text-rose-600'}`}>{multiPath.pathA.items} / 2</span>
                  </div>
                  <Progress value={Math.min((multiPath.pathA.items/2)*100, 100)} className="h-2" />
                  <div className="flex justify-between text-sm mt-2">
                    <span>Lines Quoted</span>
                    <span className={`font-bold ${multiPath.pathA.linesQuoted >= 8 ? 'text-green-600' : 'text-[#113fa4]'}`}>{multiPath.pathA.linesQuoted} / 8</span>
                  </div>
                  <Progress value={Math.min((multiPath.pathA.linesQuoted/8)*100, 100)} className="h-2" />
                </div>
                <Badge className={`mt-3 ${multiPath.pathA.hit ? 'bg-green-100 text-green-800' : 'bg-muted text-muted-foreground'}`}>
                  {multiPath.pathA.hit ? '✓ Path A Met' : `${multiPath.pathA.progress}% to goal`}
                </Badge>
              </CardContent>
            </Card>
            <Card className={`border-l-4 ${multiPath.pathB.hit ? 'border-l-green-500' : 'border-l-rose-500'} shadow-sm`}>
              <CardContent className="p-5">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">Path B — Activity</p>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Dials</span>
                    <span className={`font-bold ${multiPath.pathB.dials >= 150 ? 'text-green-600' : 'text-rose-600'}`}>{multiPath.pathB.dials} / 150</span>
                  </div>
                  <Progress value={Math.min((multiPath.pathB.dials/150)*100, 100)} className="h-2" />
                  <div className="flex justify-between text-sm mt-2">
                    <span>Talk Time</span>
                    <span className={`font-bold ${multiPath.pathB.talkTimeMinutes >= 210 ? 'text-green-600' : 'text-[#113fa4]'}`}>{multiPath.pathB.talkTimeMinutes}m / 210m</span>
                  </div>
                  <Progress value={Math.min((multiPath.pathB.talkTimeMinutes/210)*100, 100)} className="h-2" />
                </div>
                <Badge className={`mt-3 ${multiPath.pathB.hit ? 'bg-green-100 text-green-800' : 'bg-muted text-muted-foreground'}`}>
                  {multiPath.pathB.hit ? '✓ Path B Met' : `${multiPath.pathB.progress}% to goal`}
                </Badge>
              </CardContent>
            </Card>
          </div>

          {/* Service KPI Cards */}
          <Card className="border-border shadow-sm">
            <CardHeader className="pb-3 bg-muted/20">
              <CardTitle className="text-sm font-bold">Service Metrics (Path C Components)</CardTitle>
            </CardHeader>
            <CardContent className="p-4 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-3 rounded-lg bg-muted/30 text-center">
                <HeartHandshake className="w-5 h-5 mx-auto mb-1 text-[#113fa4]" />
                <p className="text-xs text-muted-foreground font-semibold">Proactive Referrals</p>
                <p className={`text-2xl font-black mt-1 ${(today.proactiveReferrals ?? 0) >= 3 ? 'text-green-600' : 'text-[#113fa4]'}`}>{today.proactiveReferrals ?? 0}<span className="text-xs text-muted-foreground font-normal">/3</span></p>
              </div>
              <div className="p-3 rounded-lg bg-muted/30 text-center">
                <ShieldCheck className="w-5 h-5 mx-auto mb-1 text-[#113fa4]" />
                <p className="text-xs text-muted-foreground font-semibold">Customer Saves</p>
                <p className={`text-2xl font-black mt-1 ${(today.customerSaves ?? 0) >= 5 ? 'text-green-600' : 'text-[#113fa4]'}`}>{today.customerSaves ?? 0}<span className="text-xs text-muted-foreground font-normal">/5</span></p>
              </div>
              <div className="p-3 rounded-lg bg-muted/30 text-center">
                <FileText className="w-5 h-5 mx-auto mb-1 text-[#113fa4]" />
                <p className="text-xs text-muted-foreground font-semibold">Policy Reviews</p>
                <p className={`text-2xl font-black mt-1 ${(today.policyReviews ?? 0) >= 3 ? 'text-green-600' : 'text-[#113fa4]'}`}>{today.policyReviews ?? 0}<span className="text-xs text-muted-foreground font-normal">/3</span></p>
              </div>
              <div className="p-3 rounded-lg bg-muted/30 text-center">
                <RefreshCw className="w-5 h-5 mx-auto mb-1 text-[#113fa4]" />
                <p className="text-xs text-muted-foreground font-semibold">Renewal Reviews</p>
                <p className={`text-2xl font-black mt-1 ${(today.renewalReviews ?? 0) >= 2 ? 'text-green-600' : 'text-[#113fa4]'}`}>{today.renewalReviews ?? 0}<span className="text-xs text-muted-foreground font-normal">/2</span></p>
              </div>
            </CardContent>
          </Card>

          {/* Incentive Badges */}
          <Card className="border-border shadow-sm">
            <CardHeader className="pb-2 bg-muted/20">
              <CardTitle className="text-sm font-bold">Incentive Achievements</CardTitle>
            </CardHeader>
            <CardContent className="p-4 flex flex-wrap gap-3">
              <div className={`flex items-center gap-2 px-3 py-2 rounded-full border text-sm font-semibold ${
                today.googleReviewObtained ? 'bg-yellow-50 border-yellow-400 text-yellow-800' : 'bg-muted/30 border-border text-muted-foreground'
              }`}>
                <Star className="w-4 h-4" /> Google Review
                {today.googleReviewObtained ? <span className="text-green-600 text-xs">✓</span> : <span className="text-muted-foreground text-xs">—</span>}
              </div>
              <div className={`flex items-center gap-2 px-3 py-2 rounded-full border text-sm font-semibold ${
                today.clientReferralReceived ? 'bg-blue-50 border-blue-400 text-blue-800' : 'bg-muted/30 border-border text-muted-foreground'
              }`}>
                <Users className="w-4 h-4" /> Client Referral
                {today.clientReferralReceived ? <span className="text-green-600 text-xs">✓</span> : <span className="text-muted-foreground text-xs">—</span>}
              </div>
              <div className={`flex items-center gap-2 px-3 py-2 rounded-full border text-sm font-semibold ${
                today.lifeRetirementReferralMade ? 'bg-purple-50 border-purple-400 text-purple-800' : 'bg-muted/30 border-border text-muted-foreground'
              }`}>
                <RefreshCw className="w-4 h-4" /> L&amp;R Referral
                {today.lifeRetirementReferralMade ? <span className="text-green-600 text-xs">✓</span> : <span className="text-muted-foreground text-xs">—</span>}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="contacts" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Card className="bg-card border-border shadow-sm">
            <CardContent className="pt-6">
              <ContactsList contacts={contacts} hideHeader />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
