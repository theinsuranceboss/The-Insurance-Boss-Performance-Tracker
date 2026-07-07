import { useState, useMemo, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Leaderboard } from "@/components/Leaderboard";
import { TeamAnalytics } from "@/components/TeamAnalytics";
import { RepDetail } from "@/components/RepDetail";
import { DailyInputForm } from "@/components/DailyInputForm";
import { generateWeekData, generateReps } from "@/lib/mock-data";
import { calculateKPIs, calculateScore, diagnose, getAlertLevel } from "@/lib/engine";
import type { RepPerformance, RepRole, DailyMetrics } from "@/lib/types";
import { Activity, BarChart3, ClipboardList, LogOut, Upload, BookOpenCheck, ArrowLeft, Home, Users, FileText, GraduationCap, CalendarDays, Calendar as CalendarIcon, Clock, ChevronDown, UserIcon, Info, Settings, Trash2, Sparkles, ChevronLeft, ChevronRight } from "lucide-react";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, isWithinInterval, parseISO, addDays, subDays } from "date-fns";
import { aggregateMetrics } from "@/lib/engine";
import { Button } from "@/components/ui/button";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useAppStore } from "@/lib/useAppStore";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { CreateRepDialog } from "@/components/CreateRepDialog";
import { AccountabilityManager } from "@/components/AccountabilityManager";
import { AdminSettings } from "@/components/AdminTools";
import { AgentMetrics } from "@/components/AgentMetrics";
import { BenchmarkSettings } from "@/components/BenchmarkSettings";
import { RecycleBin } from "@/components/RecycleBin";
import { TrainingSchedule } from "@/components/TrainingSchedule";
import { AdminTrainingDashboard } from "@/components/AdminTrainingDashboard";
import { LogCustomerMenuAdmin } from "@/components/LogCustomerMenuAdmin";
import { TeamMembers } from "@/components/TeamMembers";
import { Documents } from "@/components/Documents";
import { TrainingDocumentsAdmin } from "@/components/TrainingDocumentsAdmin";
import { TrainingLibrary } from "@/components/TrainingLibrary";
import { ServiceOppsDashboard } from "@/components/ServiceOppsDashboard";
import { AgentManagement } from "@/components/AgentManagement";
import { ChatbotWidget } from "@/components/ChatbotWidget";
import { DashboardBreakdown } from "@/components/DashboardBreakdown";
import { CustomMetricsManager } from "@/components/CustomMetricsManager";
import { LeaderboardConfig } from "@/components/LeaderboardConfig";
import { CurrentMetricsManager } from "@/components/CurrentMetricsManager";

export default function Index() {
  const navigate = useNavigate();
  const reps = useAppStore((state) => state.reps);
  const logout = useAppStore((state) => state.logout);
  const mainAppLogo = useAppStore((state) => state.mainAppLogo);
  const setMainAppLogo = useAppStore((state) => state.setMainAppLogo);
  const accountabilityLog = useAppStore((state) => state.accountabilityLog);
  const clearedRepMetrics = useAppStore((state) => state.clearedRepMetrics);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const addRep = useAppStore(state => state.addRep);
  const benchmarks = useAppStore(state => state.benchmarks);
  const customMetrics = useAppStore(state => state.customMetrics);
  const user = useAppStore(state => state.user);
  const admins = useAppStore(state => state.admins);
  const adminAvatar = useAppStore(state => state.adminAvatar);

  // Seed any brand-new default reps added to mock-data that don't yet exist in persisted state.
  // Runs once on mount only — reps are now persisted, so we never overwrite manual deletions/additions.
  useEffect(() => {
    const defaultReps = generateReps();
    const state = useAppStore.getState();
    const existingIds = new Set(state.reps.map(r => r.id));
    const recycledIds = new Set((state.recycledData || []).map(d => d.repId));

    defaultReps.forEach(defRep => {
      if (!existingIds.has(defRep.id) && !recycledIds.has(defRep.id)) {
        addRep(defRep);
      }
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // intentionally runs once on mount

  const [viewMode, setViewMode] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split("T")[0]);
  
  // Fully reactive to accountabilityLog — re-derives whenever metrics are cleared/restored
  const perfData = useMemo<RepPerformance[]>(() => {
    return reps.map(rep => {
      const isCleared = (clearedRepMetrics || {})[rep.id];
      const storeLog = (accountabilityLog || {})[rep.id] || [];
      
      const inRangeMetrics = storeLog.filter(e => {
        if (viewMode === 'daily') return e.date === selectedDate;
        const d = parseISO(e.date);
        const base = parseISO(selectedDate);
        const range = viewMode === 'weekly'
          ? { start: startOfWeek(base), end: endOfWeek(base) }
          : { start: startOfMonth(base), end: endOfMonth(base) };
        return isWithinInterval(d, range);
      });

      const zeroedBase: DailyMetrics = {
        id: `${rep.id}-${selectedDate}`, repId: rep.id, date: selectedDate,
        dials: 0, contacts: 0, talkTimeMinutes: 0, leads: 0, quotes: 0, binds: 0, premium: 0,
        endorsements: 0, retention: 0, crossSells: 0, appointments: 0, shows: 0,
        itemsPerPolicy: 0, allstateItemsSold: 0, allstatePoliciesBound: 0,
        quotedHouseholds: 0, allstateLobQuoted: 0, serviceTime: "0-30",
        customerSaves: 0, proactiveReferrals: 0, googleReviews: 0, lifeReferrals: 0,
        renewalReviews: 0, inboundCalls: 0, outboundCalls: 0,
        emailsResolved: 0, cancelRewritePolicies: 0, ivantageSold: 0,
        saves: 0, transfers: 0,
        daysHighlights: "", notesForLeadership: "", checkpoint: "eod"
      };

      let activeMetrics: DailyMetrics;
      if (isCleared) {
        activeMetrics = { ...zeroedBase };
      } else if (inRangeMetrics.length > 0) {
        if (viewMode === 'daily') {
          activeMetrics = { ...zeroedBase, ...inRangeMetrics[0] };
        } else {
          activeMetrics = aggregateMetrics(inRangeMetrics, customMetrics);
          activeMetrics.date = selectedDate;
        }
      } else {
        activeMetrics = zeroedBase;
      }

      const weekMetrics = generateWeekData(rep);
      weekMetrics.push(activeMetrics);

      const kpis = calculateKPIs(activeMetrics);
      const multiplier = (() => {
        if (viewMode === 'daily') return 1;
        let dateObj;
        try {
          dateObj = parseISO(selectedDate);
        } catch {
          dateObj = new Date();
        }
        const dayOfWeek = dateObj.getDay();
        if (viewMode === 'weekly') {
          if (dayOfWeek === 0 || dayOfWeek === 6) return 5;
          return dayOfWeek;
        }
        
        // monthly
        const year = dateObj.getFullYear();
        const month = dateObj.getMonth();
        const dayOfMonth = dateObj.getDate();
        let count = 0;
        for (let d = 1; d <= dayOfMonth; d++) {
          const tempDate = new Date(year, month, d);
          const tempDayOfWeek = tempDate.getDay();
          if (tempDayOfWeek !== 0 && tempDayOfWeek !== 6) {
            count++;
          }
        }
        return count;
      })();
      const score = calculateScore(activeMetrics, rep.role, benchmarks, multiplier, customMetrics);
      const diagnoses = diagnose(activeMetrics, rep.role, benchmarks);
      const weekScores = weekMetrics.map(m => calculateScore(m, rep.role, benchmarks, 1, customMetrics).total);
      const alertLevel = getAlertLevel(weekScores);
      
      return { rep, today: activeMetrics, weekMetrics, kpis, score, diagnoses, alertLevel, coachingNotes: [] };
    });
  }, [reps, accountabilityLog, clearedRepMetrics, selectedDate, viewMode]);

  const [selectedRepId, setSelectedRepId] = useState<string | null>(null);
  const [roleFilter, setRoleFilter] = useState<'all' | 'sales' | 'service' | 'probation'>('all');
  const [agentFilter, setAgentFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'score' | 'premium' | 'binds'>('score');

  // Reset agent filter when role changes to ensure validity
  useEffect(() => {
    setAgentFilter('all');
  }, [roleFilter]);

  const filtered = useMemo(
    () => perfData.filter((p) => roleFilter === "all" || p.rep.role === roleFilter),
    [perfData, roleFilter]
  );

  const selectedPerf = perfData.find((p) => p.rep.id === selectedRepId);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setMainAppLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  if (selectedPerf) {
    return (
      <div className="min-h-screen p-4 md:p-8 max-w-6xl mx-auto text-foreground animate-in fade-in zoom-in-95 duration-300">
        <RepDetail
          perf={selectedPerf}
          allPerfData={perfData}
          onBack={() => setSelectedRepId(null)}
          selectedDashboardDate={selectedDate}
          onDateChange={setSelectedDate}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onUpdateToday={(metrics) => {
            useAppStore.getState().upsertAccountability(metrics);
            toast.success("Metrics updated!");
          }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-7xl mx-auto text-foreground">
      {/* Header */}
      <header className="mb-8 flex justify-between items-start animate-in fade-in slide-in-from-top-4 duration-500">
        <div className="flex items-center gap-4">
          <div className="relative group w-16 h-16 bg-card rounded-xl border border-border flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
            {mainAppLogo ? (
              <img src={mainAppLogo} alt="App Logo" className="w-full h-full object-contain p-1" />
            ) : (
              <Activity className="w-8 h-8 text-primary" />
            )}
            <div
              className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity"
              onClick={() => logoInputRef.current?.click()}
            >
              <Upload className="w-5 h-5 text-white" />
            </div>
            <input
              type="file"
              ref={logoInputRef}
              className="hidden"
              accept="image/*"
              onChange={handleLogoUpload}
            />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight">
              <span className="text-primary">Dwyer Insurance Group</span>{" "}
              <span className="text-foreground">Performance Tracker</span>
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Control behavior. Eliminate excuses. Drive elite performance.
            </p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-2">
          {user?.role === 'admin' && (() => {
            const currentAdmin = admins.find(a => a.id === user.id);
            return (
              <div className="flex items-center gap-2 mr-4 bg-muted px-3 py-1.5 rounded-full border border-border shadow-sm">
                <div className="w-8 h-8 rounded-full bg-primary/20 overflow-hidden flex items-center justify-center border border-primary/30">
                   {adminAvatar ? <img src={adminAvatar} className="w-full h-full object-cover" /> : <UserIcon className="w-4 h-4 text-primary" />}
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-bold leading-none">{currentAdmin?.name || user.name}</span>
                  <span className="text-[10px] text-muted-foreground uppercase mt-0.5">Administrator</span>
                </div>
              </div>
            )
          })()}
          <Button variant="ghost" size="icon" onClick={() => navigate("/admin")} title="Go back" className="rounded-full hover:bg-muted">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => navigate("/login")} title="Home" className="rounded-full hover:bg-muted">
            <Home className="w-4 h-4" />
          </Button>
          <Button variant="outline" onClick={handleLogout} className="border-border hover:bg-muted bg-card">
            <LogOut className="w-4 h-4 mr-2" /> Logout
          </Button>
          <CreateRepDialog />
        </div>
      </header>

      <Tabs defaultValue="performance" className="space-y-6">
        <TabsList className="bg-muted w-full justify-start p-1 h-auto flex-wrap">
          <TabsTrigger value="performance" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-6 py-2">
            <Activity className="w-5 h-5 mr-2" />
            Performance
          </TabsTrigger>
          <TabsTrigger value="training-hub" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-6 py-2">
            <GraduationCap className="w-5 h-5 mr-2" />
            Training Hub
          </TabsTrigger>
          {user?.role === 'admin' && (
            <TabsTrigger value="admin-tools" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-6 py-2">
              <Settings className="w-5 h-5 mr-2" />
              Admin Tools
            </TabsTrigger>
          )}
          <TabsTrigger value="chatbot" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-6 py-2">
            <Sparkles className="w-5 h-5 mr-2" />
            DIG Assistant
          </TabsTrigger>
          <TabsTrigger value="breakdown" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-6 py-2">
            <Info className="w-5 h-5 mr-2" />
            Dashboards Breakdown
          </TabsTrigger>
        </TabsList>

        <TabsContent value="performance" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Tabs defaultValue="sales-leaderboard" className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <TabsList className="bg-card border border-border">
                <TabsTrigger value="sales-leaderboard">Agents Performance Leaderboard</TabsTrigger>
                <TabsTrigger value="analytics">Team Analytics</TabsTrigger>
                <TabsTrigger value="accountability">Accountability</TabsTrigger>
                <TabsTrigger value="sg-opps">SG Opportunities</TabsTrigger>
                <TabsTrigger value="input">Metrics Input</TabsTrigger>
                <TabsTrigger value="team">Team Members</TabsTrigger>
              </TabsList>

              <div className="flex flex-wrap gap-2 ml-auto items-center">
                <Select value={viewMode} onValueChange={(v) => setViewMode(v as any)}>
                  <SelectTrigger className="w-32 h-10 font-semibold bg-primary text-primary-foreground border-none">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>

                <div className="flex items-center gap-2 bg-white border border-border p-1 rounded-xl shadow-sm">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-primary"
                    onClick={() => {
                      const prev = subDays(parseISO(selectedDate), 1);
                      setSelectedDate(prev.toISOString().split('T')[0]);
                    }}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className={cn(
                          "h-8 px-4 flex items-center gap-2 text-sm font-bold hover:bg-muted/50 rounded-lg min-w-[140px] justify-center",
                          !selectedDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="h-4 w-4 text-primary" />
                        {(() => {
                          try {
                            return selectedDate ? format(parseISO(selectedDate), "MM/dd/yyyy") : "Date";
                          } catch (e) {
                            return "Invalid Date";
                          }
                        })()}
                        <CalendarDays className="h-4 w-4 text-muted-foreground ml-1" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="end">
                      <CalendarComponent
                        mode="single"
                        selected={selectedDate ? (() => { try { return parseISO(selectedDate); } catch { return undefined; } })() : undefined}
                        onSelect={(date) => {
                          if (date) {
                            setSelectedDate(date.toISOString().split('T')[0]);
                          }
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>

                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-primary"
                    onClick={() => {
                      const next = addDays(parseISO(selectedDate), 1);
                      setSelectedDate(next.toISOString().split('T')[0]);
                    }}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
                
                <Select value={roleFilter} onValueChange={(v) => setRoleFilter(v as typeof roleFilter)}>
                  <SelectTrigger className="w-32 h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Roles</SelectItem>
                    <SelectItem value="sales">Sales</SelectItem>
                    <SelectItem value="service">CX-Pro</SelectItem>
                    <SelectItem value="probation">Training</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={agentFilter} onValueChange={setAgentFilter}>
                  <SelectTrigger className="w-40 h-10">
                    <SelectValue placeholder="All Agents" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Agents</SelectItem>
                    {reps
                      .filter(r => roleFilter === 'all' || r.role === roleFilter)
                      .map(r => (
                        <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                      ))
                    }
                  </SelectContent>
                </Select>

                <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
                  <SelectTrigger className="w-32 h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="score">By Score</SelectItem>
                    <SelectItem value="premium">By Premium</SelectItem>
                    <SelectItem value="binds">By Binds</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>


            <TabsContent value="sales-leaderboard">
              <div
                className="cursor-pointer animate-in fade-in duration-500"
                onClick={(e) => {
                  const row = (e.target as HTMLElement).closest("[data-rep-id]");
                  if (row) setSelectedRepId(row.getAttribute("data-rep-id")!);
                }}
              >
                <Leaderboard 
                  data={perfData} 
                  sortBy={sortBy} 
                  viewMode={viewMode}
                  categorized={true}
                />
              </div>
            </TabsContent>

            <TabsContent value="analytics">
              <TeamAnalytics data={perfData.filter(p => 
                (roleFilter === 'all' || p.rep.role === roleFilter) &&
                (agentFilter === 'all' || p.rep.id === agentFilter)
              )} />
            </TabsContent>

            <TabsContent value="accountability">
              <AccountabilityManager reps={reps} />
            </TabsContent>
            
            <TabsContent value="sg-opps" className="animate-in fade-in slide-in-from-bottom-2 duration-500">
              <ServiceOppsDashboard 
                date={selectedDate} 
                agentId={agentFilter}
                viewMode={viewMode}
              />
            </TabsContent>

            <TabsContent value="input">
              <div className="bg-card border border-border shadow-sm rounded-xl p-6">
                <h2 className="text-xl font-bold mb-6">Metrics Input</h2>
                <DailyInputForm
                  reps={reps}
                  submittedReps={perfData.filter(p => p.today.date === new Date().toISOString().split("T")[0]).map(p => p.rep.id)}
                  onUpdate={(metrics) => {
                    useAppStore.getState().upsertAccountability(metrics);
                  }}
                  onSubmit={(metrics) => {
                    useAppStore.getState().upsertAccountability(metrics);
                    toast.success("Metrics logged successfully!");
                  }}
                />
              </div>
            </TabsContent>

            <TabsContent value="team">
              <TeamMembers />
            </TabsContent>
          </Tabs>
        </TabsContent>

        <TabsContent value="training-hub" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="bg-card border border-border">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="library">Training Modules</TabsTrigger>
              <TabsTrigger value="docs">Common Training Data</TabsTrigger>
              <TabsTrigger value="training-docs">Training Data Assets</TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <AdminTrainingDashboard />
            </TabsContent>

            <TabsContent value="library">
              <TrainingLibrary />
            </TabsContent>

            <TabsContent value="docs">
              <Documents isAdmin={true} />
            </TabsContent>

            <TabsContent value="training-docs">
              <TrainingDocumentsAdmin />
            </TabsContent>
          </Tabs>
        </TabsContent>
        <TabsContent value="admin-tools" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList className="bg-card border border-border flex flex-wrap h-auto p-1">
              <TabsTrigger value="profile">Admin Profile</TabsTrigger>
              <TabsTrigger value="agents">Agents</TabsTrigger>
              <TabsTrigger value="agents-metrics">Agents Metrics</TabsTrigger>
              <TabsTrigger value="targets">KPIs</TabsTrigger>

              <TabsTrigger value="new-metrics">New Metrics</TabsTrigger>
              <TabsTrigger value="current-metrics">Current Active Custom Metrics</TabsTrigger>
              <TabsTrigger value="recycle">Recycle Bin</TabsTrigger>
              <TabsTrigger value="log-menu">Log Customer Menu</TabsTrigger>
              <TabsTrigger value="leaderboard-config">Leaderboard Metrics</TabsTrigger>
            </TabsList>

            <TabsContent value="profile">
              <AdminSettings />
            </TabsContent>

            <TabsContent value="agents" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <AgentManagement />
            </TabsContent>

            <TabsContent value="agents-metrics" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <AgentMetrics />
            </TabsContent>

            <TabsContent value="targets" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <BenchmarkSettings />
            </TabsContent>


            <TabsContent value="new-metrics" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <CustomMetricsManager />
            </TabsContent>

            <TabsContent value="current-metrics" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <CurrentMetricsManager />
            </TabsContent>

            <TabsContent value="recycle">
              <RecycleBin />
            </TabsContent>

            <TabsContent value="log-menu">
              <LogCustomerMenuAdmin />
            </TabsContent>
            
            <TabsContent value="leaderboard-config" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <LeaderboardConfig />
            </TabsContent>
          </Tabs>
        </TabsContent>

        <TabsContent value="chatbot" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden" style={{ minHeight: '600px', display: 'flex', flexDirection: 'column' }}>
            <ChatbotWidget inlineMode />
          </div>
        </TabsContent>

        <TabsContent value="breakdown" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <DashboardBreakdown />
        </TabsContent>
      </Tabs>
    </div>
  );
}
