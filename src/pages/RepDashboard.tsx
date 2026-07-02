import { useState, useMemo, useRef } from "react";
import { useParams, Navigate, useNavigate } from "react-router-dom";
import { RepDetail } from "@/components/RepDetail";
import { generateWeekData } from "@/lib/mock-data";
import { calculateKPIs, calculateScore, diagnose, getAlertLevel } from "@/lib/engine";
import type { RepPerformance, DailyMetrics } from "@/lib/types";
import { useAppStore } from "@/lib/useAppStore";
import { aggregateMetrics } from "@/lib/engine";
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, isWithinInterval, parseISO } from "date-fns";
import { Button } from "@/components/ui/button";
import { LogOut, Lock, LayoutDashboard, ClipboardList, Settings, Upload, FileUp, Home, ArrowLeft, BookOpen, FolderOpen, Users, GraduationCap, UserIcon, Activity } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DailyInputForm } from "@/components/DailyInputForm";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ClientActivityLogForm } from "@/components/ClientActivityLogForm";
import { TrainingSchedule } from "@/components/TrainingSchedule";
import { Onboarding } from "@/components/Onboarding";
import { Documents } from "@/components/Documents";
import { CustomerActivityView } from "@/components/CustomerActivityView";
import { TrainingLibrary } from "@/components/TrainingLibrary";
import { TrainingProgressCard } from "@/components/TrainingProgressCard";
import { RoleplayTraining } from "@/components/RoleplayTraining";
import { RecycleBin } from "@/components/RecycleBin";
import { toast } from "sonner";
import { AvatarPicker } from "@/components/AvatarPicker";
import { ChatbotWidget } from "@/components/ChatbotWidget";
import { Sparkles } from "lucide-react";

export default function RepDashboard() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const logout = useAppStore((state) => state.logout);
  const user = useAppStore((state) => state.user);
  const reps = useAppStore((state) => state.reps);
  const accountabilityLog = useAppStore((state) => state.accountabilityLog);
  const customMetrics = useAppStore((state) => state.customMetrics) || [];

  const setCustomPassword = useAppStore((state) => state.setCustomPassword);
  const repPhotos = useAppStore((state) => state.repPhotos);
  const setRepPhoto = useAppStore((state) => state.setRepPhoto);
  const removeRepPhoto = useAppStore((state) => state.removeRepPhoto);
  const currentAvatar = id ? repPhotos[id] : null;
  const benchmarks = useAppStore(state => state.benchmarks);
  const [newPassword, setNewPassword] = useState("");
  const [viewMode, setViewMode] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [selectedTeammateId, setSelectedTeammateId] = useState<string | null>(null);

  const uploadReportRef = useRef<HTMLInputElement>(null);

  const allPerfData = useMemo(() => {
    return reps.map(rep => {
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
        id: `${rep.id}-${selectedDate}`,
        repId: rep.id,
        date: selectedDate,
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
      if (inRangeMetrics.length > 0) {
        if (viewMode === 'daily') {
          activeMetrics = { ...zeroedBase, ...inRangeMetrics[0] };
        } else {
          activeMetrics = aggregateMetrics(inRangeMetrics, customMetrics);
          activeMetrics.date = selectedDate;
        }
      } else {
        activeMetrics = zeroedBase;
      }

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
      return { rep, today: activeMetrics, kpis, score, weekMetrics: [], diagnoses: [], alertLevel: 'normal', coachingNotes: [] };
    });
  }, [reps, accountabilityLog, selectedDate, viewMode, customMetrics, benchmarks]);

  const myPerfData = useMemo<RepPerformance | null>(() => {
    const p = allPerfData.find((p) => String(p.rep.id) === String(id));
    if (!p) return null;
    
    const rep = p.rep;
    const weekMetrics = generateWeekData(rep);
    weekMetrics.push(p.today);
    const weekScores = weekMetrics.map((m) => calculateScore(m, rep.role, benchmarks, 1, customMetrics).total);
    const alertLevel = getAlertLevel(weekScores);
    const diagnoses = diagnose(p.today, rep.role, benchmarks);
    
    return { ...p, weekMetrics, diagnoses, alertLevel };
  }, [id, allPerfData, customMetrics, benchmarks]);

  const teammatePerfData = useMemo<RepPerformance | null>(() => {
    if (!selectedTeammateId) return null;
    const p = allPerfData.find((p) => String(p.rep.id) === String(selectedTeammateId));
    if (!p) return null;
    
    const rep = p.rep;
    const weekMetrics = generateWeekData(rep);
    weekMetrics.push(p.today);
    const weekScores = weekMetrics.map((m) => calculateScore(m, rep.role, benchmarks, 1, customMetrics).total);
    const alertLevel = getAlertLevel(weekScores);
    const diagnoses = diagnose(p.today, rep.role, benchmarks);
    
    return { ...p, weekMetrics, diagnoses, alertLevel };
  }, [selectedTeammateId, allPerfData, customMetrics, benchmarks]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const isFetching = useAppStore((state) => state.isFetching);

  // Secure: rep can only see their own dashboard
  // Secure: rep can only see their own dashboard, unless admin
  if (user?.role !== 'admin' && user?.id !== id) {
    return <Navigate to={`/rep/${user?.id}`} replace />;
  }

  if (!myPerfData) {
    if (isFetching) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
          <Activity className="w-10 h-10 text-primary animate-spin mb-4" />
          <p className="text-muted-foreground animate-pulse">Syncing with cloud...</p>
        </div>
      );
    }

    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="bg-card border border-border shadow-md rounded-xl p-8 text-center max-w-md w-full">
          <h2 className="text-2xl font-bold mb-2">Account Not Found</h2>
          <p className="text-muted-foreground mb-6">We couldn't find your performance data. Please return to the login page.</p>
          <Button onClick={handleLogout} className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold">
            Back to Login
          </Button>
        </div>
      </div>
    );
  }

  const rep = myPerfData.rep;

  const handleReportUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      toast.success(`Report "${file.name}" uploaded successfully!`);
      e.target.value = "";
    }
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 4) {
      toast.error("Password must be at least 4 characters.");
      return;
    }
    setCustomPassword(id!, newPassword);
    setNewPassword("");
    toast.success("Password updated successfully!");
  };

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-6xl mx-auto text-foreground animate-in fade-in slide-in-from-bottom-4 duration-500">

      {/* Persistent Header showing LOGGED IN USER */}
      <div className="flex justify-between items-center mb-8 bg-card p-4 rounded-xl border border-border shadow-sm ring-1 ring-black/5">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/")}
            title="Go to Landing Page"
            className="rounded-full hover:bg-muted shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <Button
            size="icon"
            onClick={() => { setSelectedTeammateId(null); navigate("/rep/" + id); }}
            title="My Personal Dashboard"
            className="rounded-full shrink-0 bg-primary/10 text-primary hover:bg-primary/20"
          >
            <Home className="w-4 h-4" />
          </Button>
          <div className="flex items-center gap-3 border-l pl-3">
            <div className="w-10 h-10 rounded-full border-2 border-primary/20 overflow-hidden bg-muted flex items-center justify-center shrink-0 shadow-inner">
              {repPhotos[id!] ? (
                <img src={repPhotos[id!]} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                <UserIcon className="w-6 h-6 text-muted-foreground" />
              )}
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-black text-muted-foreground uppercase tracking-widest leading-none mb-1">Logged In Agent</span>
              <h1 className="text-lg font-black text-foreground leading-tight">{myPerfData.rep.name}</h1>
            </div>
          </div>
        </div>

        <div className="flex gap-2 items-center">
          <ClientActivityLogForm repId={id!} />
          <Button variant="outline" onClick={handleLogout} className="border-border hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 bg-card transition-all font-bold">
            <LogOut className="w-4 h-4 mr-2" /> Logout
          </Button>
        </div>
      </div>

      <Tabs defaultValue="performance" className="space-y-6">
        <TabsList className="bg-muted w-full justify-start p-1 h-auto flex-wrap">
          <TabsTrigger value="performance" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-6 py-2">
            <LayoutDashboard className="w-5 h-5 mr-2" />
            Performance
          </TabsTrigger>
          <TabsTrigger value="training-hub" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-6 py-2">
            <GraduationCap className="w-5 h-5 mr-2" />
            Training Hub
          </TabsTrigger>
          <TabsTrigger value="settings" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-6 py-2">
            <Settings className="w-5 h-5 mr-2" />
            Settings
          </TabsTrigger>
          <TabsTrigger value="dig-assistant" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-6 py-2">
            <Sparkles className="w-5 h-5 mr-2" />
            DIG Assistant
          </TabsTrigger>
        </TabsList>

        <TabsContent value="performance" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Tabs defaultValue="dashboard" value={selectedTeammateId ? "teammate" : undefined} onValueChange={(v) => { if (v !== "teammate") setSelectedTeammateId(null); }} className="space-y-6">
            <TabsList className="bg-card border border-border p-1 h-auto flex-wrap">
              <TabsTrigger value="dashboard" className="px-6 py-2">My Dashboard</TabsTrigger>
              <TabsTrigger value="input" className="px-6 py-2">Metrics Input</TabsTrigger>
              <TabsTrigger value="activity" className="px-6 py-2">All My Customers</TabsTrigger>
              {selectedTeammateId && teammatePerfData && (
                <TabsTrigger value="teammate" className="px-6 py-2 bg-accent/50 text-accent-foreground font-black">
                  <UserIcon className="w-4 h-4 mr-2" />
                  Viewing: {teammatePerfData.rep.name}
                </TabsTrigger>
              )}
            </TabsList>

            <TabsContent value="dashboard">
              <RepDetail
                perf={myPerfData}
                allPerfData={allPerfData as RepPerformance[]}
                onBack={handleLogout}
                onSelectTeammate={setSelectedTeammateId}
                selectedDashboardDate={selectedDate}
                onDateChange={setSelectedDate}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                onUpdateToday={(newMetrics) => {
                  useAppStore.getState().upsertAccountability(newMetrics);
                  toast.success("Metrics updated!");
                }}
              />
            </TabsContent>

            {selectedTeammateId && teammatePerfData && (
              <TabsContent value="teammate">
                <RepDetail
                  perf={teammatePerfData}
                  allPerfData={allPerfData as RepPerformance[]}
                  onBack={() => setSelectedTeammateId(null)}
                  onSelectTeammate={setSelectedTeammateId}
                  selectedDashboardDate={selectedDate}
                  onDateChange={setSelectedDate}
                  viewMode={viewMode}
                  onViewModeChange={setViewMode}
                  onUpdateToday={(newMetrics) => {
                    useAppStore.getState().upsertAccountability(newMetrics);
                    toast.success(`Updated metrics for ${teammatePerfData.rep.name}`);
                  }}
                />
              </TabsContent>
            )}

            <TabsContent value="input">
              <div className="bg-card border border-border shadow-sm rounded-xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold">Metrics Input</h2>
                </div>
                <DailyInputForm
                  reps={reps.filter(r => r.id === id)}
                  onUpdate={(metrics) => {
                    useAppStore.getState().upsertAccountability(metrics);
                  }}
                  onSubmit={(metrics) => {
                    useAppStore.getState().upsertAccountability(metrics);
                    toast.success("Metrics saved successfully!");
                  }}
                />
              </div>
            </TabsContent>

            <TabsContent value="activity">
              {myPerfData && (
                <CustomerActivityView repId={id!} role={myPerfData.rep.role as "sales" | "service"} />
              )}
            </TabsContent>
          </Tabs>
        </TabsContent>

        <TabsContent value="training-hub" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="mb-6">
            <TrainingProgressCard repId={id!} />
          </div>
          <Tabs defaultValue="schedule" className="space-y-6">
            <TabsList className="bg-card border border-border">
              <TabsTrigger value="schedule">Training Map</TabsTrigger>
              <TabsTrigger value="onboarding">Onboarding</TabsTrigger>
              <TabsTrigger value="library">Training Modules</TabsTrigger>
              <TabsTrigger value="documents">Training Data</TabsTrigger>
              <TabsTrigger value="roleplay">Call Roleplay</TabsTrigger>
            </TabsList>

            <TabsContent value="schedule">
              <TrainingSchedule repId={id!} />
            </TabsContent>

            <TabsContent value="onboarding">
              <Onboarding repId={id!} />
            </TabsContent>

            <TabsContent value="library">
              <TrainingLibrary />
            </TabsContent>

            <TabsContent value="documents">
              <Documents isAdmin={false} />
            </TabsContent>

            <TabsContent value="roleplay">
              <RoleplayTraining />
            </TabsContent>
          </Tabs>
        </TabsContent>

        <TabsContent value="settings" className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100 fill-mode-both">
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">

              {/* Profile Picture */}
              <div className="bg-card border border-border shadow-sm rounded-xl p-6">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <UserIcon className="w-5 h-5 text-primary" /> Profile Picture
                </h2>
                <AvatarPicker
                  currentAvatar={currentAvatar}
                  onSelect={(src) => { setRepPhoto(id!, src); toast.success("Avatar updated!"); }}
                  onRemove={() => { removeRepPhoto(id!); toast.success("Profile picture removed."); }}
                  onUpload={(dataUrl) => { setRepPhoto(id!, dataUrl); toast.success("Profile picture updated!"); }}
                  size="lg"
                />
              </div>

              {/* Password */}
              <div className="bg-card border border-border shadow-sm rounded-xl p-6 h-fit">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <Lock className="w-5 h-5 text-primary" /> Change Password
                </h2>
                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="newPassword">New Password</Label>
                    <Input
                      id="newPassword"
                      type="password"
                      placeholder="Enter new password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="bg-background border-border focus-visible:ring-primary"
                    />
                  </div>
                  <Button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold">
                    Update Password
                  </Button>
                </form>
              </div>
            </div>

            <div className="bg-card border border-border shadow-sm rounded-xl p-6">
              <RecycleBin />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="dig-assistant" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden" style={{ minHeight: '600px', display: 'flex', flexDirection: 'column' }}>
            <ChatbotWidget inlineMode />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
