import { useState } from "react";
import { useAppStore } from "@/lib/useAppStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Trash2, ShieldCheck, Target, Activity, Zap, RotateCcw, LayoutDashboard } from "lucide-react";
import { toast } from "sonner";
import { CustomMetric } from "@/lib/types";
import { cn } from "@/lib/utils";

export function CustomMetricsManager() {
  const customMetrics = useAppStore(state => state.customMetrics) || [];
  const addCustomMetric = useAppStore(state => state.addCustomMetric);
  const removeCustomMetric = useAppStore(state => state.removeCustomMetric);
  const restoreCustomMetric = useAppStore(state => state.restoreCustomMetric);
  const updateCustomMetric = useAppStore(state => state.updateCustomMetric);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    target: "",
    role: "sales" as "sales" | "service" | "probation",
    categories: [] as ("activity" | "conversion" | "production")[],
    dashboardSection: "main",
    visibility: ["daily", "weekly", "monthly"] as ("daily" | "weekly" | "monthly")[]
  });

  const baseMetricOptions = [
    { name: "Items Sold", description: "Production items." },
    { name: "Policies Bound", description: "Number of policies bound." },
    { name: "Lines Quoted", description: "Total LOB count." },
    { name: "Total Premium ($)", description: "New business premium." },
    { name: "Quoted Households", description: "Households quoted today." },
    { name: "Cancel Rewrite Policies", description: "Rewrites processed." },
    { name: "Total Calls", description: "All calls made today." },
    { name: "Talk Time", description: "Total minutes of talk time." },
    { name: "Quotes", description: "Total quotes delivered today." },
    { name: "Transfers", description: "Transfers received or made." },
    { name: "Policy Reviews", description: "Full reviews completed." },
    { name: "Customer Saves", description: "Saves processed." },
    { name: "Renewal Reviews", description: "Renewal follow-ups." },
    { name: "Pivots", description: "Referral success guide." },
    { name: "Onboarding", description: "Onboarding calls/tasks." },
    { name: "Emails Resolved", description: "Inbox management." },
    { name: "Google Reviews", description: "Five star reviews obtained." },
    { name: "Life Referrals", description: "L&R leads passed." },
    { name: "Client Referrals", description: "Count of client referrals." },
    { name: "Contacts Logged", description: "Matches eAgent interactions." },
    { name: "Inbound Calls", description: "Handling incoming." },
    { name: "Outbound Calls", description: "Manual outreach." },
    { name: "Inbound Transfer", description: "Inbound transfers received." }
  ];

  const categoriesOptions = [
    { id: "activity", label: "Activity" },
    { id: "conversion", label: "Conversion" },
    { id: "production", label: "Production" }
  ];

  const dashboardSections = {
    sales: [
      { id: "main", label: "Top Dashboard" },
      { id: "secondary", label: "Sales Performance Metrics" },
      { id: "custom", label: "Custom Square Section" }
    ],
    service: [
      { id: "main", label: "Top Dashboard" },
      { id: "secondary", label: "Service Performance Metrics" },
      { id: "outreach", label: "Service & Outreach" },
      { id: "custom", label: "Custom Square Section" }
    ],
    probation: [
      { id: "main", label: "Top Dashboard" },
      { id: "secondary", label: "Training Performance Metrics" },
      { id: "custom", label: "Custom Square Section" }
    ]
  };

  const visibilityOptions = [
    { id: "daily", label: "Daily" },
    { id: "weekly", label: "Weekly" },
    { id: "monthly", label: "Monthly" }
  ];

  const handleCategoryToggle = (catId: "activity" | "conversion" | "production") => {
    setFormData(prev => ({
      ...prev,
      categories: prev.categories.includes(catId)
        ? prev.categories.filter(c => c !== catId)
        : [...prev.categories, catId]
    }));
  };

  const handleVisibilityToggle = (visId: "daily" | "weekly" | "monthly") => {
    setFormData(prev => ({
      ...prev,
      visibility: prev.visibility.includes(visId)
        ? prev.visibility.filter(v => v !== visId)
        : [...prev.visibility, visId]
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.target || formData.categories.length === 0) {
      toast.error("Please fill in all required fields and select at least one category.");
      return;
    }

    const sanitizedName = formData.name.toLowerCase().replace(/[^a-z0-9]/g, "_");
    
    const newMetric: CustomMetric = {
      id: crypto.randomUUID(),
      name: sanitizedName,
      description: formData.description || `Custom ${formData.name} metric`,
      target: parseFloat(formData.target),
      role: formData.role,
      categories: formData.categories,
      dashboardSection: formData.dashboardSection,
      visibility: formData.visibility
    };

    addCustomMetric(newMetric);
    setFormData({ 
      name: "", 
      description: "", 
      target: "", 
      role: "sales", 
      categories: [], 
      dashboardSection: "main",
      visibility: ["daily", "weekly", "monthly"]
    });
    toast.success(`Metric "${formData.name}" added successfully!`);
  };

  const activeMetrics = customMetrics.filter(m => !m.isDeleted);
  const deletedMetrics = customMetrics.filter(m => m.isDeleted);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-black tracking-tight flex items-center gap-3">
          <Plus className="w-8 h-8 text-primary" /> Manage Metrics
        </h2>
        <p className="text-muted-foreground">
          Define custom KPIs, assign them to dashboard sections, and categorize them for scoring.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Form */}
        <Card className="lg:col-span-4 border-border shadow-md h-fit sticky top-8">
          <CardHeader className="bg-primary/5 border-b">
            <CardTitle className="text-lg">Add New Metric</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label>Load from Existing Metric (Optional)</Label>
                <Select onValueChange={(val) => {
                  const opt = baseMetricOptions.find(o => o.name === val);
                  if (opt) {
                    setFormData(prev => ({ ...prev, name: opt.name, description: opt.description }));
                  }
                }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a base metric to copy..." />
                  </SelectTrigger>
                  <SelectContent>
                    {baseMetricOptions.map(opt => (
                      <SelectItem key={opt.name} value={opt.name}>{opt.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Metric Name</Label>
                <Input
                  id="name"
                  placeholder="e.g. Shoes Sold"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  placeholder="e.g. Total pairs of shoes sold"
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="target">Daily Target</Label>
                <Input
                  id="target"
                  type="number"
                  placeholder="e.g. 5"
                  value={formData.target}
                  onChange={e => setFormData({ ...formData, target: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Agent Type</Label>
                  <Select value={formData.role} onValueChange={v => setFormData({ ...formData, role: v as any, dashboardSection: "main" })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sales">Sales</SelectItem>
                      <SelectItem value="service">CX-Pro</SelectItem>
                      <SelectItem value="probation">Training Agents</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Dashboard Section</Label>
                  <Select value={formData.dashboardSection} onValueChange={v => setFormData({ ...formData, dashboardSection: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {dashboardSections[formData.role].map(s => (
                        <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-3">
                <Label>Categories (Score Impact)</Label>
                <div className="grid grid-cols-3 gap-2 bg-muted/30 p-3 rounded-lg border border-border">
                  {categoriesOptions.map(cat => (
                    <div key={cat.id} className="flex items-center space-x-2">
                      <Checkbox 
                        id={cat.id} 
                        checked={formData.categories.includes(cat.id as any)}
                        onCheckedChange={() => handleCategoryToggle(cat.id as any)}
                      />
                      <label htmlFor={cat.id} className="text-[10px] font-bold uppercase cursor-pointer">
                        {cat.label}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <Label>Visibility (Dashboards)</Label>
                <div className="grid grid-cols-3 gap-2 bg-muted/30 p-3 rounded-lg border border-border">
                  {visibilityOptions.map(vis => (
                    <div key={vis.id} className="flex items-center space-x-2">
                      <Checkbox 
                        id={vis.id} 
                        checked={formData.visibility.includes(vis.id as any)}
                        onCheckedChange={() => handleVisibilityToggle(vis.id as any)}
                      />
                      <label htmlFor={vis.id} className="text-[10px] font-bold uppercase cursor-pointer">
                        {vis.label}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <Button type="submit" className="w-full bg-primary hover:bg-primary/90 font-bold">
                <Plus className="w-4 h-4 mr-2" /> Create Metric
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* List of Existing Custom Metrics */}
        <div className="lg:col-span-8 space-y-8">
          {/* Active Metrics */}
          <Card className="border-border shadow-sm overflow-hidden">
            <CardHeader className="bg-muted/50 border-b py-4">
              <CardTitle className="text-lg flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <LayoutDashboard className="w-5 h-5 text-primary" />
                  <span>Current Active Custom Metrics</span>
                </div>
                <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full">{activeMetrics.length} total</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {activeMetrics.length === 0 ? (
                <div className="p-12 text-center">
                  <Target className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                  <p className="text-muted-foreground">No active custom metrics.</p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {activeMetrics.map((metric) => (
                    <div key={metric.id} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
                      <div className="flex items-start gap-4">
                        <div className="p-2 rounded-lg mt-1 bg-primary/10 text-primary">
                           <Activity className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-sm capitalize">{(metric.name || "").replace(/_/g, " ")}</h4>
                            <span className={cn(
                              "text-[10px] uppercase font-black px-1.5 py-0.5 rounded",
                              metric.role === "sales" ? "bg-blue-100 text-blue-700" : metric.role === "service" ? "bg-purple-100 text-purple-700" : "bg-orange-100 text-orange-700"
                            )}>
                              {metric.role === "probation" ? "Training" : metric.role}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-1">{metric.description}</p>
                          
                          <div className="flex flex-wrap items-center gap-4 mt-3 pt-3 border-t border-dashed">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] font-bold text-muted-foreground uppercase">Target:</span>
                              <Input 
                                type="number" 
                                className="h-8 text-[11px] w-16 font-mono font-bold bg-background text-center p-1"
                                value={metric.target || 0} 
                                onChange={(e) => {
                                  const val = parseFloat(e.target.value);
                                  updateCustomMetric(metric.id, { target: isNaN(val) ? 0 : val });
                                }}
                              />
                            </div>

                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] font-bold text-muted-foreground uppercase">Role:</span>
                              <Select 
                                value={metric.role} 
                                onValueChange={(val) => {
                                  const updates: Partial<CustomMetric> = { role: val as "sales" | "service" | "probation" };
                                  if (val !== "service" && metric.dashboardSection === "outreach") {
                                    updates.dashboardSection = "main";
                                  }
                                  updateCustomMetric(metric.id, updates);
                                  toast.success(`Role for ${metric.name} updated to ${val === "sales" ? "Sales" : val === "service" ? "CX-Pro" : "Training"}!`);
                                }}
                              >
                                <SelectTrigger className="h-8 text-[11px] w-[90px] font-bold">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="sales">Sales</SelectItem>
                                  <SelectItem value="service">CX-Pro</SelectItem>
                                  <SelectItem value="probation">Training</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] font-bold text-muted-foreground uppercase">Section:</span>
                              <Select 
                                value={metric.dashboardSection || "main"} 
                                onValueChange={(val) => {
                                  updateCustomMetric(metric.id, { dashboardSection: val });
                                  toast.success(`${metric.name} moved!`);
                                }}
                              >
                                <SelectTrigger className="h-8 text-[11px] w-[150px] font-bold">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="main">Top Dashboard</SelectItem>
                                  <SelectItem value="secondary">
                                    {metric.role === "sales" ? "Sales Performance Metrics" : metric.role === "service" ? "Service Performance Metrics" : "Training Performance Metrics"}
                                  </SelectItem>
                                  {metric.role === "service" && <SelectItem value="outreach">Service & Outreach</SelectItem>}
                                  <SelectItem value="custom">Custom Square Section</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] font-bold text-muted-foreground uppercase">Show in:</span>
                              <div className="flex gap-1">
                                {["daily", "weekly", "monthly"].map((v) => {
                                  const currentVisibility = metric.visibility || ["daily", "weekly", "monthly"];
                                  const handleVisibilityToggle = (vis: "daily" | "weekly" | "monthly") => {
                                    const newVisibility = currentVisibility.includes(vis)
                                      ? currentVisibility.filter(vv => vv !== vis)
                                      : [...currentVisibility, vis];
                                    updateCustomMetric(metric.id, { visibility: newVisibility });
                                  };
                                  return (
                                    <Button
                                      key={v}
                                      variant={currentVisibility.includes(v as any) ? "default" : "outline"}
                                      size="sm"
                                      onClick={() => handleVisibilityToggle(v as any)}
                                      className="h-6 px-2 text-[9px] font-black uppercase"
                                    >
                                      {v.charAt(0)}
                                    </Button>
                                  );
                                })}
                              </div>
                            </div>

                            <div className="flex gap-1 items-center">
                              <span className="text-[10px] font-bold text-muted-foreground uppercase mr-1">Categories:</span>
                              {metric.categories.map(cat => (
                                <span key={cat} className="text-[9px] font-black px-1.5 py-0.5 rounded bg-green-100 text-green-700 capitalize">
                                  {cat}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => {
                          removeCustomMetric(metric.id);
                          toast.success("Metric moved to recycle bin.");
                        }}
                        className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Deleted Metrics */}
          {deletedMetrics.length > 0 && (
            <Card className="border-border shadow-sm overflow-hidden opacity-80">
              <CardHeader className="bg-rose-50/50 border-b py-3">
                <CardTitle className="text-sm font-bold flex items-center gap-2 text-rose-700">
                  <RotateCcw className="w-4 h-4" /> Deleted Metrics (Recycle Bin)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-border">
                  {deletedMetrics.map((metric) => (
                    <div key={metric.id} className="p-3 flex items-center justify-between bg-rose-50/20">
                      <div>
                        <h4 className="font-bold text-xs capitalize text-muted-foreground">{(metric.name || "").replace(/_/g, " ")}</h4>
                        <p className="text-[10px] text-muted-foreground">{metric.role} • {metric.categories.join(", ")}</p>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => {
                          restoreCustomMetric(metric.id);
                          toast.success("Metric restored!");
                        }}
                        className="h-8 text-xs gap-1.5 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                      >
                        <RotateCcw className="w-3 h-3" /> Restore
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
