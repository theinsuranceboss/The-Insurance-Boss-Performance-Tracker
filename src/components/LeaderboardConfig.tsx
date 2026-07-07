import { useState } from "react";
import { useAppStore } from "@/lib/useAppStore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { LayoutGrid, Save, Users } from "lucide-react";
import { getFields, ALL_FIELDS } from "@/components/AgentMetrics";

export function LeaderboardConfig() {
  const savedVisibility = useAppStore((state) => state.leaderboardVisibility);
  const fallbackVisibility = {
    sales: ['allstatePoliciesBound', 'allstateLobQuoted', 'talkTimeMinutes', 'dials'],
    service: ['talkTimeMinutes', 'dials', 'emailsResolved', 'pivots', 'onboarding'],
    probation: ['talkTimeMinutes', 'dials', 'quotes', 'telemarketerTransfers']
  };
  const leaderboardVisibility = { ...fallbackVisibility, ...(savedVisibility || {}) };
  const updateLeaderboardVisibility = useAppStore((state) => state.updateLeaderboardVisibility);
  const disabledBaseMetrics = useAppStore((state) => state.disabledBaseMetrics) || [];
  const customMetrics = useAppStore((state) => state.customMetrics) || [];
  
  const [draft, setDraft] = useState(() => {
    return JSON.parse(JSON.stringify(leaderboardVisibility));
  });

  const handleToggle = (category: string, col: string) => {
    setDraft((prev: any) => {
      const current = prev[category] || [];
      const updated = current.includes(col)
        ? current.filter((c: string) => c !== col)
        : [...current, col];
      return {
        ...prev,
        [category]: updated
      };
    });
  };

  const handleSave = () => {
    Object.keys(draft).forEach((category) => {
      updateLeaderboardVisibility(category, draft[category]);
    });
    toast.success("Leaderboard column visibility updated successfully!");
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black flex items-center gap-2">
            <LayoutGrid className="w-6 h-6 text-primary" />
            Leaderboard Display Settings
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Choose which metrics and columns are displayed for each team category on the main leaderboard.
          </p>
        </div>
        <Button onClick={handleSave} className="gap-2 bg-[#113fa4] hover:bg-[#0d3182]">
          <Save className="w-4 h-4" /> Save Visibility Settings
        </Button>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {[
          { role: "sales", title: "Sales Agents", color: "primary", icon: Users, bg: "primary/5" },
          { role: "service", title: "CX-Pro Agents", color: "emerald-600", icon: Users, bg: "emerald-50/50" },
          { role: "probation", title: "Training Agents", color: "indigo-600", icon: Users, bg: "indigo-50/50" }
        ].map(group => {
          try {
            // Build options based on active metrics for this role
            const safeDisabled = Array.isArray(disabledBaseMetrics) ? disabledBaseMetrics : [];
            const isBaseDisabled = (id: string) => safeDisabled.includes(`${group.role}-${id}`);
            const rawFields = getFields(group.role as any) || [];
            const nativeFields = rawFields.filter(f => f && f.key && !isBaseDisabled(String(f.key)));
            
            const safeCustom = Array.isArray(customMetrics) ? customMetrics : [];
            const roleCustomMetrics = safeCustom.filter(c => c && c.role === group.role && !c.isDeleted).map(c => ({ key: c.name, label: c.name }));
            
            const options = [...nativeFields, ...roleCustomMetrics];
            const Icon = group.icon;

            return (
              <Card key={group.role} className="border border-border shadow-sm">
                <CardHeader className={`${group.bg} border-b py-4`}>
                  <CardTitle className={`text-base font-bold flex items-center gap-2 text-${group.color}`}>
                    <Icon className={`w-4 h-4 text-${group.color.split('-')[0]}-500`} /> {group.title} Columns
                  </CardTitle>
                  <CardDescription>Select columns for {group.title} leaderboard</CardDescription>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div className="space-y-3">
                    {options.length === 0 && <p className="text-xs text-muted-foreground">No active metrics found.</p>}
                    {options.map((opt) => (
                      <div key={opt.key as string} className="flex items-center space-x-3 py-1">
                        <Checkbox
                          id={`${group.role}-${opt.key as string}`}
                          checked={((draft && draft[group.role]) || []).includes(opt.key as string)}
                          onCheckedChange={() => handleToggle(group.role, opt.key as string)}
                        />
                        <label
                          htmlFor={`${group.role}-${opt.key as string}`}
                          className="text-sm font-semibold text-foreground cursor-pointer select-none"
                        >
                          {opt.label || String(opt.key)}
                        </label>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          } catch (err) {
            console.error("Error rendering group:", group.role, err);
            return <div key={group.role} className="text-red-500 text-xs">Error loading {group.role}</div>;
          }
        })}
      </div>
    </div>
  );
}
