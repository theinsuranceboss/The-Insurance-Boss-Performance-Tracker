import { useAppStore } from "@/lib/useAppStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, RotateCcw, ShieldCheck, Phone, Clock, Mail, FileText, Target, Heart, Star, Users, AlertCircle, RefreshCw, DollarSign, LayoutDashboard } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function CurrentMetricsManager() {
  const customMetrics = useAppStore(state => state.customMetrics) || [];
  const removeCustomMetric = useAppStore(state => state.removeCustomMetric);
  const restoreCustomMetric = useAppStore(state => state.restoreCustomMetric);
  const disabledBaseMetrics = useAppStore(state => state.disabledBaseMetrics) || [];
  const toggleBaseMetric = useAppStore(state => state.toggleBaseMetric);
  const baseMetricsSections = useAppStore(state => state.baseMetricsSections);
  const setBaseMetricSection = useAppStore(state => state.setBaseMetricSection);
  const updateCustomMetric = useAppStore(state => state.updateCustomMetric);
  const baseMetricsVisibility = useAppStore(state => state.baseMetricsVisibility);
  const setBaseMetricVisibility = useAppStore(state => state.setBaseMetricVisibility);

  const baseMetrics = [
    // Sales Metrics
    { id: "dials", name: "Total Calls", role: "sales", icon: <Phone className="w-4 h-4" /> },
    { id: "talkTimeMinutes", name: "Total Talk Time", role: "sales", icon: <Clock className="w-4 h-4" /> },
    { id: "contacts", name: "Contacts", role: "sales", icon: <Users className="w-4 h-4" /> },
    { id: "premium", name: "Premium", role: "sales", icon: <DollarSign className="w-4 h-4" /> },
    { id: "allstateItemsSold", name: "Items Sold", role: "sales", icon: <ShieldCheck className="w-4 h-4" /> },
    { id: "ivantageLinesQuoted", name: "Ivantage Quoted", role: "sales", icon: <FileText className="w-4 h-4" /> },
    { id: "ivantageSold", name: "Ivantage Sold", role: "sales", icon: <ShieldCheck className="w-4 h-4" /> },
    { id: "lifeReferrals", name: "Life Referrals", role: "sales", icon: <Heart className="w-4 h-4" /> },
    { id: "googleReviews", name: "Google Review", role: "sales", icon: <Star className="w-4 h-4" /> },
    { id: "clientReferralReceived", name: "Client Referral", role: "sales", icon: <Users className="w-4 h-4" /> },
    { id: "endorsements", name: "Endorsements", role: "sales", icon: <Target className="w-4 h-4" /> },
    { id: "retention", name: "Retention", role: "sales", icon: <Target className="w-4 h-4" /> },
    { id: "crossSells", name: "Cross Sells", role: "sales", icon: <Target className="w-4 h-4" /> },
    { id: "appointments", name: "Appointments", role: "sales", icon: <Target className="w-4 h-4" /> },
    { id: "shows", name: "Shows", role: "sales", icon: <Target className="w-4 h-4" /> },
    { id: "itemsPerPolicy", name: "Items Per Policy", role: "sales", icon: <Target className="w-4 h-4" /> },
    { id: "saves", name: "Saves", role: "sales", icon: <Target className="w-4 h-4" /> },
    { id: "transfers", name: "Transfers", role: "sales", icon: <Target className="w-4 h-4" /> },

    // Service Metrics
    { id: "dials", name: "Total Calls", role: "service", icon: <Phone className="w-4 h-4" /> },
    { id: "inboundCalls", name: "Inbound Calls", role: "service", icon: <Phone className="w-4 h-4" /> },
    { id: "outboundCalls", name: "Outbound Calls", role: "service", icon: <Phone className="w-4 h-4" /> },
    { id: "emailsResolved", name: "Emails Resolved", role: "service", icon: <Mail className="w-4 h-4" /> },
    { id: "talkTimeMinutes", name: "Talk Time", role: "service", icon: <Clock className="w-4 h-4" /> },
    { id: "policyReviews", name: "Policy Reviews", role: "service", icon: <FileText className="w-4 h-4" /> },
    { id: "allstateItemsSold", name: "Items Sold", role: "service", icon: <ShieldCheck className="w-4 h-4" /> },
    { id: "sgTotalQuotedHHs", name: "SG Total Quoted HHs", role: "service", icon: <Target className="w-4 h-4" /> },
    { id: "customerSaves", name: "Customers Saved", role: "service", icon: <RefreshCw className="w-4 h-4" /> },
    { id: "cancelRewritePolicies", name: "Cancel Rewrite Policies", role: "service", icon: <RefreshCw className="w-4 h-4" /> },
    { id: "googleReviews", name: "Google Reviews", role: "service", icon: <Star className="w-4 h-4" /> },
    { id: "lifeReferrals", name: "Life Referrals", role: "service", icon: <Heart className="w-4 h-4" /> },
    { id: "allstateQuotedHHs", name: "Quoted HHs", role: "service", icon: <Users className="w-4 h-4" /> },
    { id: "clientReferrals", name: "Client Referral", role: "service", icon: <Users className="w-4 h-4" /> },
    { id: "neglectedTodos", name: "Neglected eAgent To-Dos", role: "service", icon: <AlertCircle className="w-4 h-4" /> },
    { id: "proactiveReferrals", name: "Proactive Referrals", role: "service", icon: <Target className="w-4 h-4" /> },
    { id: "renewalReviews", name: "Renewal Reviews", role: "service", icon: <RefreshCw className="w-4 h-4" /> },
    { id: "workingTime", name: "Working Time", role: "service", icon: <Clock className="w-4 h-4" /> },
    { id: "successDay", name: "Success Day", role: "service", icon: <Target className="w-4 h-4" /> },

    // Training Metrics
    { id: "dials", name: "Total Calls", role: "probation", icon: <Phone className="w-4 h-4" /> },
    { id: "talkTimeMinutes", name: "Talk Time", role: "probation", icon: <Clock className="w-4 h-4" /> },
    { id: "quotes", name: "Quotes", role: "probation", icon: <FileText className="w-4 h-4" /> },
    { id: "telemarketerTransfers", name: "Transfers", role: "probation", icon: <Target className="w-4 h-4" /> },
  ];

  const activeCustom = customMetrics.filter(m => !m.isDeleted);
  const deletedCustom = customMetrics.filter(m => m.isDeleted);

  const renderMetricRow = (metric: any, isCustom: boolean) => {
    const isDeleted = isCustom ? metric.isDeleted : disabledBaseMetrics.includes(`${metric.role}-${metric.id}`);
    const key = isCustom ? metric.id : `${metric.role}-${metric.id}`;
    const currentSection = isCustom 
      ? (metric.dashboardSection || "main") 
      : (baseMetricsSections[key] || "main");
    const currentVisibility = isCustom
      ? (metric.visibility || ["daily", "weekly", "monthly"])
      : (baseMetricsVisibility[key] || ["daily", "weekly", "monthly"]);

    const sectionLabels = metric.role === "sales" 
      ? { main: "Top Dashboard", secondary: "Sales Performance Metrics", custom: "Custom Square Section" }
      : metric.role === "probation"
        ? { main: "Top Dashboard", secondary: "Training Performance Metrics", custom: "Custom Square Section" }
        : { main: "Top Dashboard", secondary: "Service Performance Metrics", outreach: "Service & Outreach", custom: "Custom Square Section" };

    const handleVisibilityToggle = (vis: "daily" | "weekly" | "monthly") => {
      const newVisibility = currentVisibility.includes(vis)
        ? currentVisibility.filter(v => v !== vis)
        : [...currentVisibility, vis];
      
      if (isCustom) updateCustomMetric(metric.id, { visibility: newVisibility });
      else setBaseMetricVisibility(key, newVisibility);
    };

    return (
      <div key={key} className={cn(
        "p-4 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-muted/30 transition-colors gap-4",
        isDeleted && "bg-rose-50/20 opacity-70"
      )}>
        <div className="flex items-start gap-4">
          <div className={cn(
            "p-2 rounded-lg mt-1",
            isDeleted ? "bg-rose-100 text-rose-600" : "bg-primary/10 text-primary"
          )}>
             {metric.icon || <Target className="w-4 h-4" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-bold text-sm capitalize">{metric.name.replace(/_/g, " ")}</h4>
              <span className={cn(
                "text-[10px] uppercase font-black px-1.5 py-0.5 rounded",
                metric.role === "sales" ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"
              )}>
                {metric.role}
              </span>
              {isCustom && (
                <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded uppercase font-black">Custom</span>
              )}
            </div>
            <p className="text-xs text-muted-foreground line-clamp-1">
              {isCustom ? metric.description : "Standard system metric"}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {!isDeleted && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                {isCustom ? (
                  <>
                    <div className="flex items-center gap-1.5 mr-2">
                      <span className="text-[10px] font-bold text-muted-foreground uppercase">Target:</span>
                      <span className="text-xs font-mono font-bold bg-background px-2 py-1 border rounded">{metric.target || 0}</span>
                    </div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">Section:</span>
                    <span className="text-xs font-bold bg-muted px-2 py-0.5 rounded capitalize">
                      {sectionLabels[currentSection as keyof typeof sectionLabels] || currentSection}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">Section:</span>
                    <Select 
                      value={currentSection} 
                      onValueChange={(val) => {
                        setBaseMetricSection(key, val);
                        toast.success(`${metric.name} moved!`);
                      }}
                    >
                      <SelectTrigger className="h-8 text-[11px] w-[160px] font-bold">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="main">Top Dashboard</SelectItem>
                        <SelectItem value="secondary">
                          {metric.role === "sales" ? "Sales Performance Metrics" : "Service Performance Metrics"}
                        </SelectItem>
                        {metric.role === "service" && <SelectItem value="outreach">Service & Outreach</SelectItem>}
                        <SelectItem value="custom">Custom Square Section</SelectItem>
                      </SelectContent>
                    </Select>
                  </>
                )}
              </div>
              <div className="flex items-center gap-2 justify-end">
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Show in:</span>
                {isCustom ? (
                  <div className="flex gap-1">
                    {currentVisibility.map((v: string) => (
                      <span key={v} className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border">
                        {v.charAt(0)}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="flex gap-1">
                    {["daily", "weekly", "monthly"].map((v) => (
                      <Button
                        key={v}
                        variant={currentVisibility.includes(v as any) ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleVisibilityToggle(v as any)}
                        className="h-6 px-2 text-[9px] font-black uppercase"
                      >
                        {v.charAt(0)}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {isDeleted ? (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => {
                if (isCustom) restoreCustomMetric(metric.id);
                else toggleBaseMetric(`${metric.role}-${metric.id}`);
                toast.success("Metric restored!");
              }}
              className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 h-8 gap-1.5"
            >
              <RotateCcw className="w-3 h-3" /> Restore
            </Button>
          ) : (
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => {
                if (isCustom) removeCustomMetric(metric.id);
                else toggleBaseMetric(`${metric.role}-${metric.id}`);
                toast.success("Metric hidden from dashboard.");
              }}
              className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-8 w-8"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-black tracking-tight flex items-center gap-3">
          <LayoutDashboard className="w-8 h-8 text-primary" /> Current Active Metrics
        </h2>
        <p className="text-muted-foreground">
          View and manage all active custom and base metrics currently shown on Sales and Service dashboards.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Sales Dashboard Metrics */}
        <Card className="border-border shadow-sm overflow-hidden">
          <CardHeader className="bg-blue-50/50 border-b py-4">
            <CardTitle className="text-lg flex items-center gap-2 text-blue-800">
              <Users className="w-5 h-5" /> Sales Dashboard
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {baseMetrics.filter(m => m.role === "sales").map(m => renderMetricRow(m, false))}
              {activeCustom.filter(m => m.role === "sales").map(m => renderMetricRow(m, true))}
            </div>
          </CardContent>
        </Card>

        {/* Service Dashboard Metrics */}
        <Card className="border-border shadow-sm overflow-hidden">
          <CardHeader className="bg-purple-50/50 border-b py-4">
            <CardTitle className="text-lg flex items-center gap-2 text-purple-800">
              <ShieldCheck className="w-5 h-5" /> Service Dashboard
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {baseMetrics.filter(m => m.role === "service").map(m => renderMetricRow(m, false))}
              {activeCustom.filter(m => m.role === "service").map(m => renderMetricRow(m, true))}
            </div>
          </CardContent>
        </Card>

        {/* Training Dashboard Metrics */}
        <Card className="border-border shadow-sm overflow-hidden">
          <CardHeader className="bg-emerald-50/50 border-b py-4">
            <CardTitle className="text-lg flex items-center gap-2 text-emerald-800">
              <Target className="w-5 h-5" /> Training Dashboard
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {baseMetrics.filter(m => m.role === "probation").map(m => renderMetricRow(m, false))}
              {activeCustom.filter(m => m.role === "probation").map(m => renderMetricRow(m, true))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recycle Bin / Hidden Metrics */}
      {(deletedCustom.length > 0 || disabledBaseMetrics.length > 0) && (
        <Card className="border-border shadow-sm overflow-hidden border-rose-100">
          <CardHeader className="bg-rose-50/50 border-b py-4">
            <CardTitle className="text-lg flex items-center gap-2 text-rose-800">
              <Trash2 className="w-5 h-5" /> Recycle Bin (Hidden Metrics)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {baseMetrics.filter(m => disabledBaseMetrics.includes(`${m.role}-${m.id}`)).map(m => renderMetricRow(m, false))}
              {deletedCustom.map(m => renderMetricRow(m, true))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
