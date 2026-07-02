import { useState, useMemo, useRef } from "react";
import { useParams, Navigate, useNavigate } from "react-router-dom";
import { RepDetail } from "@/components/RepDetail";
import { generateWeekData } from "@/lib/mock-data";
import { calculateKPIs, calculateScore, diagnose, getAlertLevel } from "@/lib/engine";
import type { RepPerformance } from "@/lib/types";
import { useAppStore } from "@/lib/useAppStore";
import { Button } from "@/components/ui/button";
import { LogOut, Lock, LayoutDashboard, ClipboardList, Settings, Upload, FileUp, Home, ArrowLeft } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DailyInputForm } from "@/components/DailyInputForm";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ClientActivityLogForm } from "@/components/ClientActivityLogForm";
import { toast } from "sonner";

export default function RepDashboard() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const logout = useAppStore((state) => state.logout);
  const user = useAppStore((state) => state.user);
  const reps = useAppStore((state) => state.reps);
  const accountabilityLog = useAppStore((state) => state.accountabilityLog);

  const setCustomPassword = useAppStore((state) => state.setCustomPassword);
  const [newPassword, setNewPassword] = useState("");

  const uploadReportRef = useRef<HTMLInputElement>(null);

  const perfData = useMemo<RepPerformance | null>(() => {
    const rep = reps.find((r) => r.id === id);
    if (!rep) return null;

    const weekMetrics = generateWeekData(rep);
    const mockToday = weekMetrics[weekMetrics.length - 1];

    const todayDate = new Date().toISOString().split("T")[0];
    const storeLog = accountabilityLog[rep.id] || [];
    const storeToday = storeLog.find((e) => e.date === todayDate);
    const today = storeToday ? { ...mockToday, ...storeToday } : mockToday;

    weekMetrics[weekMetrics.length - 1] = today;

    const kpis = calculateKPIs(today);
    const score = calculateScore(today, rep.role);
    const diagnoses = diagnose(today, rep.role);
    const weekScores = weekMetrics.map((m) => calculateScore(m, rep.role).total);
    const alertLevel = getAlertLevel(weekScores);
    return { rep, today, weekMetrics, kpis, score, diagnoses, alertLevel, coachingNotes: [] };
  }, [id, reps, accountabilityLog]);

  // Secure: rep can only see their own dashboard
  if (user?.id !== id) {
    return <Navigate to={`/rep/${user?.id}`} replace />;
  }

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleReportUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      toast.success(`Report "${file.name}" uploaded successfully!`);
      // Reset input so the same file can be re-uploaded
      e.target.value = "";
    }
  };

  if (!perfData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="bg-card border border-border shadow-md rounded-xl p-8 text-center max-w-md w-full">
          <h2 className="text-2xl font-bold mb-2">Rep Not Found</h2>
          <p className="text-muted-foreground mb-6">We couldn't find your performance data. Please return to the login page.</p>
          <Button onClick={handleLogout} className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold">
            Back to Login
          </Button>
        </div>
      </div>
    );
  }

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
      
      {/* Header */}
      <div className="flex justify-between items-center mb-8 bg-card p-4 rounded-xl border border-border shadow-sm">
        <div className="flex items-center gap-3">
          {/* Back & Home navigation */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            title="Go back"
            className="rounded-full hover:bg-muted shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/")}
            title="Home"
            className="rounded-full hover:bg-muted shrink-0"
          >
            <Home className="w-4 h-4" />
          </Button>
          <h1 className="text-xl font-bold hidden sm:block">Personal Portal</h1>
        </div>

        {/* Action buttons */}
        <div className="flex gap-2 items-center flex-wrap justify-end">
          {/* Upload Report button */}
          <Button
            variant="outline"
            className="border-border hover:bg-muted bg-card gap-2"
            onClick={() => uploadReportRef.current?.click()}
          >
            <FileUp className="w-4 h-4" />
            <span className="hidden sm:inline">Upload Report</span>
          </Button>
          <input
            type="file"
            ref={uploadReportRef}
            className="hidden"
            accept=".pdf,.xlsx,.xls,.csv,.doc,.docx"
            onChange={handleReportUpload}
          />

          {/* Log Activity */}
          <ClientActivityLogForm repId={id!} />

          {/* Logout */}
          <Button variant="outline" onClick={handleLogout} className="border-border hover:bg-muted bg-card">
            <LogOut className="w-4 h-4 mr-2" /> Logout
          </Button>
        </div>
      </div>

      <Tabs defaultValue="dashboard" className="space-y-6">
        <TabsList className="bg-muted">
          <TabsTrigger value="dashboard" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <LayoutDashboard className="w-4 h-4 mr-2" />
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="input" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <ClipboardList className="w-4 h-4 mr-2" />
            Log Numbers
          </TabsTrigger>
          <TabsTrigger value="settings" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100 fill-mode-both">
          <RepDetail perf={perfData} onBack={handleLogout} />
        </TabsContent>

        <TabsContent value="input" className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100 fill-mode-both">
          <div className="bg-card border border-border shadow-sm rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Log Your Daily Numbers</h2>
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => uploadReportRef.current?.click()}
              >
                <Upload className="w-4 h-4" /> Upload Report
              </Button>
            </div>
            <DailyInputForm
              reps={reps.filter(r => r.id === id)}
              onSubmit={() => {
                toast.success("Metrics logged successfully!");
              }}
            />
          </div>
        </TabsContent>

        <TabsContent value="settings" className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100 fill-mode-both">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-card border border-border shadow-sm rounded-xl p-6">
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
                <Button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90">
                  Update Password
                </Button>
              </form>
            </div>

            <div className="bg-card border border-border shadow-sm rounded-xl p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Upload className="w-5 h-5 text-primary" /> Upload Report
              </h2>
              <p className="text-sm text-muted-foreground mb-4">Upload your performance reports or supporting files. Accepted formats: PDF, Excel, CSV, Word.</p>
              <Button
                variant="outline"
                className="w-full gap-2 h-24 border-dashed border-2 hover:bg-muted/50 flex-col"
                onClick={() => uploadReportRef.current?.click()}
              >
                <FileUp className="w-8 h-8 text-primary" />
                <span className="text-sm font-medium">Click to select a file</span>
              </Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
