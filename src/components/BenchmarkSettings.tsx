import { useState } from "react";
import { useAppStore } from "@/lib/useAppStore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Target, Save, RotateCcw, Clock, Phone, Users, ShieldCheck, Mail, FileText, HeartHandshake } from "lucide-react";
import { DEFAULT_BENCHMARKS } from "@/lib/engine";
import type { GlobalBenchmarks } from "@/lib/types";

export function BenchmarkSettings() {
  const benchmarks = useAppStore((state) => state.benchmarks);
  const updateBenchmarks = useAppStore((state) => state.updateBenchmarks);
  const customMetrics = useAppStore((state) => state.customMetrics) || [];
  const updateCustomMetric = useAppStore((state) => state.updateCustomMetric);
  
  const [draft, setDraft] = useState<GlobalBenchmarks>(JSON.parse(JSON.stringify(benchmarks)));

  const handleSave = () => {
    updateBenchmarks(draft);
    toast.success("Global performance targets updated successfully!");
  };

  const handleReset = () => {
    setDraft(JSON.parse(JSON.stringify(DEFAULT_BENCHMARKS)));
    toast.info("Targets reset to defaults. Click save to apply.");
  };

  const updateVal = (role: keyof GlobalBenchmarks, field: string, val: string) => {
    const numVal = parseFloat(val) || 0;
    setDraft(prev => ({
      ...prev,
      [role]: {
        ...prev[role],
        [field]: numVal
      }
    }));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black flex items-center gap-2">
            <Target className="w-6 h-6 text-primary" />
            Global Performance Targets
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Define the benchmark targets for each role. These values affect scoring, status indicators, and hero colors across the entire application.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleReset} className="gap-2">
            <RotateCcw className="w-4 h-4" /> Reset Defaults
          </Button>
          <Button onClick={handleSave} className="gap-2 bg-[#113fa4] hover:bg-[#0d3182]">
            <Save className="w-4 h-4" /> Save All Changes
          </Button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Sales Benchmarks */}
        <Card className="border-border shadow-md">
          <CardHeader className="bg-primary/5 border-b">
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-primary" /> Sales Team Targets
            </CardTitle>
            <CardDescription>Daily goals for sales agents</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Items</Label>
                <div className="relative">
                  <ShieldCheck className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    type="number" 
                    className="pl-9" 
                    value={draft.sales.binds} 
                    onChange={(e) => updateVal('sales', 'binds', e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Quotes</Label>
                <div className="relative">
                  <FileText className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    type="number" 
                    className="pl-9" 
                    value={draft.sales.quotes} 
                    onChange={(e) => updateVal('sales', 'quotes', e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Talk Time (Min)</Label>
                <div className="relative">
                  <Clock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    type="number" 
                    className="pl-9" 
                    value={draft.sales.talkTime} 
                    onChange={(e) => updateVal('sales', 'talkTime', e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Daily Dials</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    type="number" 
                    className="pl-9" 
                    value={draft.sales.dials} 
                    onChange={(e) => updateVal('sales', 'dials', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Custom Metrics for Sales */}
            {customMetrics.filter(m => m.role === 'sales' && !m.isDeleted).length > 0 && (
              <div className="pt-6 border-t mt-6 space-y-4">
                <h4 className="text-xs font-black uppercase tracking-widest text-primary/60">Custom Sales Targets</h4>
                <div className="grid grid-cols-2 gap-4">
                  {customMetrics.filter(m => m.role === 'sales' && !m.isDeleted).map(cm => (
                    <div key={cm.id} className="space-y-2">
                      <Label className="text-[10px] font-bold uppercase text-muted-foreground">{cm.name.replace(/_/g, ' ')}</Label>
                      <Input 
                        type="number" 
                        value={cm.target} 
                        onChange={(e) => updateCustomMetric(cm.id, { target: parseFloat(e.target.value) || 0 })}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* CX-Pro Benchmarks */}
        <Card className="border-border shadow-md">
          <CardHeader className="bg-rose-50/50 border-b">
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <HeartHandshake className="w-5 h-5 text-rose-500" /> CX-Pro Team Targets
            </CardTitle>
            <CardDescription>Daily goals for CX-Pro agents</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Daily Calls</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    type="number" 
                    className="pl-9" 
                    value={draft.service.dials} 
                    onChange={(e) => updateVal('service', 'dials', e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Talk Time (Min)</Label>
                <div className="relative">
                  <Clock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    type="number" 
                    className="pl-9" 
                    value={draft.service.talkTime} 
                    onChange={(e) => updateVal('service', 'talkTime', e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Pivots</Label>
                <div className="relative">
                  <HeartHandshake className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    type="number" 
                    className="pl-9" 
                    value={draft.service.referrals} 
                    onChange={(e) => updateVal('service', 'referrals', e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Email / Texts</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    type="number" 
                    className="pl-9" 
                    value={draft.service.emailsResolved} 
                    onChange={(e) => updateVal('service', 'emailsResolved', e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Policy Reviews</Label>
                <div className="relative">
                  <FileText className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    type="number" 
                    className="pl-9" 
                    value={draft.service.policyReviews} 
                    onChange={(e) => updateVal('service', 'policyReviews', e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Daily Premium ($)</Label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-muted-foreground font-bold">$</span>
                  <Input 
                    type="number" 
                    className="pl-9" 
                    value={draft.service.premium} 
                    onChange={(e) => updateVal('service', 'premium', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Custom Metrics for Service */}
            {customMetrics.filter(m => m.role === 'service' && !m.isDeleted).length > 0 && (
              <div className="pt-6 border-t mt-6 space-y-4">
                <h4 className="text-xs font-black uppercase tracking-widest text-rose-500/60">Custom CX-Pro Targets</h4>
                <div className="grid grid-cols-2 gap-4">
                  {customMetrics.filter(m => m.role === 'service' && !m.isDeleted).map(cm => (
                    <div key={cm.id} className="space-y-2">
                      <Label className="text-[10px] font-bold uppercase text-muted-foreground">{cm.name.replace(/_/g, ' ')}</Label>
                      <Input 
                        type="number" 
                        value={cm.target} 
                        onChange={(e) => updateCustomMetric(cm.id, { target: parseFloat(e.target.value) || 0 })}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-amber-100 bg-amber-50/30">
        <CardContent className="p-4">
          <p className="text-xs text-amber-800 flex items-center gap-2">
            <span className="font-bold uppercase tracking-tight bg-amber-200 px-1.5 py-0.5 rounded text-[10px]">Note</span>
            Changing these values will recalculate scores and status tiers for all agents across all historical and current data.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
