import { useState } from "react";
import { useAppStore } from "@/lib/useAppStore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { LayoutGrid, Save, Users } from "lucide-react";

export function LeaderboardConfig() {
  const leaderboardVisibility = useAppStore((state) => state.leaderboardVisibility) || {
    sales: ['binds', 'quotes', 'talkTime', 'dials'],
    service: ['talkTime', 'dials', 'emailsResolved', 'referrals'],
    probation: []
  };
  const updateLeaderboardVisibility = useAppStore((state) => state.updateLeaderboardVisibility);

  const [draft, setDraft] = useState(JSON.parse(JSON.stringify(leaderboardVisibility)));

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

  const salesOptions = [
    { id: "dials", label: "Dials" },
    { id: "talkTime", label: "Talk Time" },
    { id: "contacts", label: "Contacts" },
    { id: "quotes", label: "Quotes" },
    { id: "binds", label: "Items" },
    { id: "premium", label: "Premium ($)" }
  ];

  const serviceOptions = [
    { id: "dials", label: "Total Calls" },
    { id: "talkTime", label: "Talk Time" },
    { id: "referrals", label: "Pivots" },
    { id: "emailsResolved", label: "Emails/Texts" },
    { id: "policyReviews", label: "Policy Reviews" },
    { id: "premium", label: "Premium ($)" }
  ];

  const probationOptions = [
    { id: "dials", label: "Dials / Calls" },
    { id: "talkTime", label: "Talk Time" },
    { id: "contacts", label: "Contacts" },
    { id: "quotes", label: "Quotes" },
    { id: "binds", label: "Items" },
    { id: "referrals", label: "Pivots" },
    { id: "emailsResolved", label: "Emails/Texts" },
    { id: "policyReviews", label: "Policy Reviews" },
    { id: "premium", label: "Premium ($)" },
    { id: "transfers", label: "Transfers" }
  ];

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
        {/* Sales Config */}
        <Card className="border border-border shadow-sm">
          <CardHeader className="bg-primary/5 border-b py-4">
            <CardTitle className="text-base font-bold flex items-center gap-2 text-primary">
              <Users className="w-4 h-4 text-primary" /> Sales Agents Columns
            </CardTitle>
            <CardDescription>Select columns for Sales leaderboard</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="space-y-3">
              {salesOptions.map((opt) => (
                <div key={opt.id} className="flex items-center space-x-3 py-1">
                  <Checkbox
                    id={`sales-${opt.id}`}
                    checked={(draft.sales || []).includes(opt.id)}
                    onCheckedChange={() => handleToggle("sales", opt.id)}
                  />
                  <label
                    htmlFor={`sales-${opt.id}`}
                    className="text-sm font-semibold text-foreground cursor-pointer select-none"
                  >
                    {opt.label}
                  </label>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* CX-Pro Config */}
        <Card className="border border-border shadow-sm">
          <CardHeader className="bg-emerald-50/50 border-b py-4">
            <CardTitle className="text-base font-bold flex items-center gap-2 text-emerald-600">
              <Users className="w-4 h-4 text-emerald-500" /> CX-Pro Agents Columns
            </CardTitle>
            <CardDescription>Select columns for CX-Pro leaderboard</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="space-y-3">
              {serviceOptions.map((opt) => (
                <div key={opt.id} className="flex items-center space-x-3 py-1">
                  <Checkbox
                    id={`service-${opt.id}`}
                    checked={(draft.service || []).includes(opt.id)}
                    onCheckedChange={() => handleToggle("service", opt.id)}
                  />
                  <label
                    htmlFor={`service-${opt.id}`}
                    className="text-sm font-semibold text-foreground cursor-pointer select-none"
                  >
                    {opt.label}
                  </label>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Training Config */}
        <Card className="border border-border shadow-sm">
          <CardHeader className="bg-indigo-50/50 border-b py-4">
            <CardTitle className="text-base font-bold flex items-center gap-2 text-indigo-600">
              <Users className="w-4 h-4 text-indigo-500" /> Training Agents Columns
            </CardTitle>
            <CardDescription>Select columns for Training leaderboard</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="space-y-3">
              {probationOptions.map((opt) => (
                <div key={opt.id} className="flex items-center space-x-3 py-1">
                  <Checkbox
                    id={`probation-${opt.id}`}
                    checked={(draft.probation || []).includes(opt.id)}
                    onCheckedChange={() => handleToggle("probation", opt.id)}
                  />
                  <label
                    htmlFor={`probation-${opt.id}`}
                    className="text-sm font-semibold text-foreground cursor-pointer select-none"
                  >
                    {opt.label}
                  </label>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
