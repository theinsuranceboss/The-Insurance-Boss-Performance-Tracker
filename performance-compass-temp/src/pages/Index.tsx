import { useState, useMemo, useRef } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Leaderboard } from "@/components/Leaderboard";
import { TeamAnalytics } from "@/components/TeamAnalytics";
import { RepDetail } from "@/components/RepDetail";
import { DailyInputForm } from "@/components/DailyInputForm";
import { generateWeekData } from "@/lib/mock-data";
import { calculateKPIs, calculateScore, diagnose, getAlertLevel } from "@/lib/engine";
import type { RepPerformance, RepRole } from "@/lib/types";
import { Activity, BarChart3, ClipboardList, LogOut, Upload, BookOpenCheck, ArrowLeft, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/useAppStore";
import { useNavigate } from "react-router-dom";
import { CreateRepDialog } from "@/components/CreateRepDialog";
import { AccountabilityManager } from "@/components/AccountabilityManager";
import { AdminSettings, RecycleBin } from "@/components/AdminTools";
import { Settings, Trash2 } from "lucide-react";

export default function Index() {
  const navigate = useNavigate();
  const reps = useAppStore((state) => state.reps);
  const logout = useAppStore((state) => state.logout);
  const mainAppLogo = useAppStore((state) => state.mainAppLogo);
  const setMainAppLogo = useAppStore((state) => state.setMainAppLogo);
  const accountabilityLog = useAppStore((state) => state.accountabilityLog);
  const clearedRepMetrics = useAppStore((state) => state.clearedRepMetrics);
  const logoInputRef = useRef<HTMLInputElement>(null);

  // Fully reactive to accountabilityLog — re-derives whenever metrics are cleared/restored
  const perfData = useMemo<RepPerformance[]>(() => {
    const todayDate = new Date().toISOString().split("T")[0];
    return reps.map(rep => {
      const weekMetrics = generateWeekData(rep);
      const isCleared = clearedRepMetrics[rep.id];

      let today;
      if (isCleared) {
        // Show zeros for cleared reps
        today = { ...weekMetrics[weekMetrics.length - 1], dials: 0, contacts: 0, talkTimeMinutes: 0, quotes: 0, binds: 0, premium: 0, endorsements: 0, retention: 0, crossSells: 0, appointments: 0, shows: 0, itemsPerPolicy: 0, allstateItemsSold: 0, allstatePoliciesBound: 0, quotedHouseholds: 0 };
      } else {
        const storeLog = accountabilityLog[rep.id] || [];
        const storeToday = storeLog.find(e => e.date === todayDate);
        today = storeToday ? { ...weekMetrics[weekMetrics.length - 1], ...storeToday } : weekMetrics[weekMetrics.length - 1];
      }

      weekMetrics[weekMetrics.length - 1] = today;

      const kpis = calculateKPIs(today);
      const score = calculateScore(today, rep.role);
      const diagnoses = diagnose(today, rep.role);
      const weekScores = weekMetrics.map(m => calculateScore(m, rep.role).total);
      const alertLevel = getAlertLevel(weekScores);
      return { rep, today, weekMetrics, kpis, score, diagnoses, alertLevel, coachingNotes: [] };
    });
  }, [reps, accountabilityLog, clearedRepMetrics]);

  const [selectedRepId, setSelectedRepId] = useState<string | null>(null);
  const [roleFilter, setRoleFilter] = useState<"all" | RepRole>("all");
  const [sortBy, setSortBy] = useState<"score" | "premium" | "binds">("score");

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
          onBack={() => setSelectedRepId(null)}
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
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)} title="Go back" className="rounded-full hover:bg-muted">
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => navigate("/")} title="Home" className="rounded-full hover:bg-muted">
              <Home className="w-4 h-4" />
            </Button>
          <Button variant="outline" onClick={handleLogout} className="border-border hover:bg-muted bg-card">
            <LogOut className="w-4 h-4 mr-2" /> Logout
          </Button>
          <CreateRepDialog />
        </div>
      </header>

      <Tabs defaultValue="leaderboard" className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100 fill-mode-both">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <TabsList>
            <TabsTrigger value="leaderboard" className="gap-1.5">
              <Activity className="w-4 h-4" /> Leaderboard
            </TabsTrigger>
            <TabsTrigger value="analytics" className="gap-1.5">
              <BarChart3 className="w-4 h-4" /> Team Analytics
            </TabsTrigger>
            <TabsTrigger value="accountability" className="gap-1.5">
              <BookOpenCheck className="w-4 h-4" /> Accountability
            </TabsTrigger>
            <TabsTrigger value="input" className="gap-1.5">
              <ClipboardList className="w-4 h-4" /> Log Numbers
            </TabsTrigger>
            <TabsTrigger value="settings" className="gap-1.5">
              <Settings className="w-4 h-4" /> Settings
            </TabsTrigger>
            <TabsTrigger value="recycle" className="gap-1.5">
              <Trash2 className="w-4 h-4" /> Recycle Bin
            </TabsTrigger>
          </TabsList>

          <div className="flex gap-2 ml-auto">
            <Select value={roleFilter} onValueChange={(v) => setRoleFilter(v as typeof roleFilter)}>
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="sales">Sales</SelectItem>
                <SelectItem value="service">Service</SelectItem>
                <SelectItem value="telemarketer">Telemarketer</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
              <SelectTrigger className="w-32">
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

        <TabsContent value="leaderboard">
          <div
            className="cursor-pointer animate-in fade-in duration-500"
            onClick={(e) => {
              const row = (e.target as HTMLElement).closest("[data-rep-id]");
              if (row) setSelectedRepId(row.getAttribute("data-rep-id")!);
            }}
          >
            <Leaderboard data={filtered} sortBy={sortBy} />
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="animate-in fade-in duration-500">
          <TeamAnalytics data={filtered} />
        </TabsContent>

        <TabsContent value="accountability" className="animate-in fade-in duration-500">
          <AccountabilityManager reps={reps} />
        </TabsContent>

        <TabsContent value="input">
          <DailyInputForm
            reps={reps}
            submittedReps={perfData.filter(p => p.today.date === new Date().toISOString().split("T")[0]).map(p => p.rep.id)}
            onSubmit={(_metrics) => {
              // perfData is reactive via useMemo — store handles the rest
            }}
          />
        </TabsContent>

        <TabsContent value="settings" className="animate-in fade-in duration-500">
          <AdminSettings />
        </TabsContent>

        <TabsContent value="recycle" className="animate-in fade-in duration-500">
          <RecycleBin />
        </TabsContent>
      </Tabs>
    </div>
  );
}
