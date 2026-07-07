import { useState, useMemo } from "react";
import { useAppStore } from "@/lib/useAppStore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Users, Filter, Edit3, Check, X, Plus, ChevronDown, ChevronUp, BarChart2, Calendar,
  Save, RefreshCw
} from "lucide-react";
import type { DailyMetrics, Rep } from "@/lib/types";

// ─── Field definitions for each role ────────────────────────────────────────
const SALES_FIELDS: { key: keyof DailyMetrics; label: string; group: string }[] = [
  { key: "ricochetCalls",       label: "Ricochet Calls",        group: "Call Metrics" },
  { key: "ringCentralCalls",    label: "RingCentral Calls",     group: "Call Metrics" },
  { key: "dials",               label: "Total Calls",           group: "Call Metrics" },
  { key: "talkTimeMinutes",     label: "Total Talk Time",       group: "Call Metrics" },
  { key: "ricochetTalkTime",    label: "Ricochet Talk Time (m)", group: "Call Metrics" },
  { key: "ringCentralTalkTime", label: "RingCentral Talk Time (m)", group: "Call Metrics" },
  { key: "contacts",            label: "Contacts",              group: "Call Metrics" },
  { key: "telemarketerTransfers", label: "TM Transfers",        group: "Call Metrics" },
  { key: "inboundTransfer",     label: "Inbound Transfers",    group: "Call Metrics" },
  { key: "allstatePoliciesBound", label: "Items Sold",          group: "Production" },
  { key: "allstateLobQuoted",   label: "Lines Quoted",          group: "Production" },
  { key: "ivantageLinesQuoted", label: "Ivantage Quoted",       group: "Production" },
  { key: "ivantageSold",        label: "Ivantage Sold",         group: "Production" },
  { key: "premium",             label: "Total Premium ($)",     group: "Production" },
  { key: "lifeReferrals",       label: "Life Referrals",        group: "Production" },
  { key: "googleReviews",       label: "Google Reviews",        group: "Production" },
  { key: "clientReferrals",     label: "Client Referrals",      group: "Production" },
  { key: "linesPerHousehold",   label: "Lines / HH",            group: "Production" },
];

const SERVICE_FIELDS: { key: keyof DailyMetrics; label: string; group: string }[] = [
  { key: "ricochetCalls",     label: "Ricochet Calls",        group: "Call Metrics" },
  { key: "ringCentralCalls",  label: "RingCentral Calls",     group: "Call Metrics" },
  { key: "inboundCalls",      label: "Inbound Calls",         group: "Call Metrics" },
  { key: "outboundCalls",     label: "Outbound Calls",        group: "Call Metrics" },
  { key: "ricochetTalkTime",  label: "Ricochet Talk Time (m)", group: "Call Metrics" },
  { key: "ringCentralTalkTime", label: "RingCentral Talk Time (m)", group: "Call Metrics" },
  { key: "contacts",          label: "Contacts Logged",       group: "Call Metrics" },
  { key: "telemarketerTransfers", label: "TM Transfers",      group: "Call Metrics" },
  { key: "allstateItemsSold", label: "Items Sold",            group: "Production" },
  { key: "allstatePoliciesBound", label: "Policies Bound",   group: "Production" },
  { key: "quotedHouseholds",  label: "Quoted HHs",            group: "Production" },
  { key: "cancelRewritePolicies", label: "Cancel Rewrites",   group: "Production" },
  { key: "premium",           label: "Total Premium ($)",     group: "Production" },
  { key: "policyReviews",     label: "Policy Reviews",        group: "Service & Outreach" },
  { key: "customerSaves",     label: "Customer Saves",        group: "Service & Outreach" },
  { key: "renewalReviews",    label: "Renewal Reviews",       group: "Service & Outreach" },
  { key: "proactiveReferrals", label: "Proactive Referrals",  group: "Service & Outreach" },
  { key: "emailsResolved",    label: "Emails Resolved",       group: "Service & Outreach" },
  { key: "googleReviews",     label: "Google Reviews",        group: "Service & Outreach" },
  { key: "lifeReferrals",     label: "Life Referrals",        group: "Service & Outreach" },
  { key: "neglectedTodos",    label: "Neglected Todos",       group: "Service & Outreach" },
  { key: "sgTotalQuotedHHs",  label: "SG Total Quoted HHs",  group: "Service & Outreach" },
  { key: "clientReferrals",   label: "Client Referrals",      group: "Service & Outreach" },
];

function getFields(role: string) {
  return role === "sales" ? SALES_FIELDS : SERVICE_FIELDS;
}

// ─── Single Metric Entry Editor ───────────────────────────────────────────────
function MetricEntryCard({ entry, rep, onSave }: { entry: DailyMetrics; rep: Rep; onSave: (updated: DailyMetrics) => void }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<DailyMetrics>({ ...entry });
  const [expanded, setExpanded] = useState(false);

  const fields = getFields(rep.role);
  const groups = [...new Set(fields.map(f => f.group))];

  const handleSave = () => {
    onSave(draft);
    setEditing(false);
    toast.success(`Metrics updated for ${rep.name} on ${entry.date}`);
  };

  const handleCancel = () => {
    setDraft({ ...entry });
    setEditing(false);
  };

  const totalDials = (draft.ricochetCalls || 0) + (draft.ringCentralCalls || 0);

  return (
    <Card className={`border transition-all duration-200 ${editing ? "border-primary ring-1 ring-primary/30 bg-primary/5" : "border-border hover:border-primary/30"}`}>
      <CardHeader className="px-5 py-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <span className="font-bold text-sm">{entry.date}</span>
            <Badge variant="outline" className="text-[10px]">
              {totalDials} dials
            </Badge>
            <Badge variant="outline" className="text-[10px]">
              ${(entry.premium || 0).toLocaleString()} premium
            </Badge>
            {entry.submittedAt && (
              <span className="text-[10px] text-muted-foreground">
                Submitted {new Date(entry.submittedAt).toLocaleString()}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {editing ? (
              <>
                <Button size="sm" variant="outline" onClick={handleCancel} className="gap-1 h-8">
                  <X className="w-3 h-3" /> Cancel
                </Button>
                <Button size="sm" onClick={handleSave} className="gap-1 h-8 bg-green-600 hover:bg-green-700">
                  <Save className="w-3 h-3" /> Save Changes
                </Button>
              </>
            ) : (
              <Button size="sm" variant="outline" onClick={() => { setEditing(true); setExpanded(true); }} className="gap-1 h-8">
                <Edit3 className="w-3 h-3" /> Edit
              </Button>
            )}
            <Button size="sm" variant="ghost" onClick={() => setExpanded(e => !e)} className="gap-1 h-8">
              {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </Button>
          </div>
        </div>
      </CardHeader>

      {expanded && (
        <CardContent className="px-5 pb-5 pt-0">
          {groups.map(group => (
            <div key={group} className="mb-5">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-3 border-b pb-1">{group}</h4>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {fields.filter(f => f.group === group).map(f => (
                  <div key={String(f.key)} className="space-y-1">
                    <Label className="text-[10px] font-semibold text-muted-foreground">{f.label}</Label>
                    {editing ? (
                      <Input
                        type="number"
                        min="0"
                        step={f.key === "premium" || f.key === "linesPerHousehold" ? "0.01" : "1"}
                        className="h-8 font-mono text-sm bg-background"
                        value={(draft as any)[f.key] ?? 0}
                        onChange={e => {
                          const v = parseFloat(e.target.value);
                          setDraft(prev => ({ ...prev, [f.key]: isNaN(v) ? 0 : v }));
                        }}
                      />
                    ) : (
                      <p className="font-mono text-sm font-bold text-foreground h-8 flex items-center">
                        {f.key === "premium" ? `$${((entry as any)[f.key] || 0).toLocaleString()}` : ((entry as any)[f.key] ?? 0)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Notes / text fields */}
          {(entry.daysHighlights || entry.comments || editing) && (
            <div className="mt-2 space-y-2">
              <Label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Day's Highlights / Comments</Label>
              {editing ? (
                <div className="grid md:grid-cols-2 gap-2">
                  <Input
                    placeholder="Day's Highlights"
                    value={draft.daysHighlights || ""}
                    onChange={e => setDraft(p => ({ ...p, daysHighlights: e.target.value }))}
                  />
                  <Input
                    placeholder="Comments"
                    value={(draft as any).comments || ""}
                    onChange={e => setDraft(p => ({ ...p, comments: e.target.value } as any))}
                  />
                </div>
              ) : (
                <p className="text-sm text-muted-foreground italic">
                  {entry.daysHighlights || (entry as any).comments || "—"}
                </p>
              )}
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
}

// ─── Add New Entry Panel ──────────────────────────────────────────────────────
function AddEntryPanel({ rep, onAdd, onClose }: { rep: Rep; onAdd: (m: DailyMetrics) => void; onClose: () => void }) {
  const today = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(today);
  const fields = getFields(rep.role);
  const [vals, setVals] = useState<Partial<DailyMetrics>>({});

  const handleSubmit = () => {
    const metrics: DailyMetrics = {
      id: `${rep.id}-${date}-admin-${Date.now()}`,
      repId: rep.id,
      date,
      checkpoint: "eod",
      dials: (vals.ricochetCalls || 0) + (vals.ringCentralCalls || 0),
      contacts: vals.contacts || 0,
      talkTimeMinutes: (vals.ricochetTalkTime || 0) + (vals.ringCentralTalkTime || 0),
      leads: 0, quotes: vals.allstateLobQuoted || 0,
      binds: vals.allstatePoliciesBound || 0,
      premium: vals.premium || 0,
      endorsements: 0, retention: 0, crossSells: 0,
      appointments: 0, shows: 0, itemsPerPolicy: 0, saves: 0, transfers: 0,
      submittedAt: new Date().toISOString(),
      ...vals,
    };
    onAdd(metrics);
    toast.success(`Metrics entry added for ${rep.name} on ${date}`);
    onClose();
  };

  const groups = [...new Set(fields.map(f => f.group))];

  return (
    <Card className="border-primary ring-1 ring-primary/30 bg-primary/5 animate-in slide-in-from-top-4 duration-300">
      <CardHeader className="px-5 py-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2 text-primary">
            <Plus className="w-4 h-4" /> Add New Metrics Entry for {rep.name}
          </CardTitle>
          <Button size="sm" variant="ghost" onClick={onClose}><X className="w-4 h-4" /></Button>
        </div>
      </CardHeader>
      <CardContent className="px-5 pb-5 space-y-5">
        <div className="space-y-1 max-w-[200px]">
          <Label className="text-xs font-semibold">Date</Label>
          <Input type="date" value={date} onChange={e => setDate(e.target.value)} className="bg-background" />
        </div>

        {groups.map(group => (
          <div key={group}>
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-3 border-b pb-1">{group}</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {fields.filter(f => f.group === group).map(f => (
                <div key={String(f.key)} className="space-y-1">
                  <Label className="text-[10px] font-semibold text-muted-foreground">{f.label}</Label>
                  <Input
                    type="number"
                    min="0"
                    step={f.key === "premium" || f.key === "linesPerHousehold" ? "0.01" : "1"}
                    className="h-8 font-mono text-sm bg-background"
                    placeholder="0"
                    value={(vals as any)[f.key] ?? ""}
                    onChange={e => {
                      const v = parseFloat(e.target.value);
                      setVals(prev => ({ ...prev, [f.key]: isNaN(v) ? 0 : v }));
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} className="bg-primary font-bold gap-2">
            <Check className="w-4 h-4" /> Save Entry
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export function AgentMetrics() {
  const reps = useAppStore(s => s.reps);
  const accountabilityLog = useAppStore(s => s.accountabilityLog);
  const upsertAccountability = useAppStore(s => s.upsertAccountability);

  // Derive unique teams/groups
  const teams = useMemo(() => {
    const t = new Set(reps.map(r => r.team).filter(Boolean));
    return ["all", ...Array.from(t)];
  }, [reps]);

  const [groupFilter, setGroupFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState<"all" | "sales" | "service">("all");
  const [agentFilter, setAgentFilter] = useState("all");
  const [showAddPanel, setShowAddPanel] = useState(false);

  const filteredReps = useMemo(() =>
    reps.filter(r =>
      (groupFilter === "all" || r.team === groupFilter) &&
      (roleFilter === "all" || r.role === roleFilter)
    ),
    [reps, groupFilter, roleFilter]
  );

  const selectedRep = agentFilter !== "all" ? reps.find(r => r.id === agentFilter) : null;

  const repEntries = useMemo(() => {
    if (!selectedRep) return [];
    return [...(accountabilityLog[selectedRep.id] || [])].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }, [selectedRep, accountabilityLog]);

  const handleSave = (updated: DailyMetrics) => {
    upsertAccountability(updated);
  };

  const handleAdd = (metrics: DailyMetrics) => {
    upsertAccountability(metrics);
  };

  // Summary stats for the selected agent
  const totalPremium = repEntries.reduce((s, e) => s + (e.premium || 0), 0);
  const totalBinds = repEntries.reduce((s, e) => s + (e.allstatePoliciesBound || e.binds || 0), 0);
  const totalDials = repEntries.reduce((s, e) =>
    s + (e.ricochetCalls || 0) + (e.ringCentralCalls || 0), 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black flex items-center gap-2">
            <BarChart2 className="w-6 h-6 text-primary" />
            Agent Metrics
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            View, edit, and add performance metrics for any agent.
          </p>
        </div>
        {selectedRep && (
          <Button onClick={() => { setShowAddPanel(p => !p); }} className="gap-2 font-bold">
            <Plus className="w-4 h-4" />
            {showAddPanel ? "Cancel" : "Add Entry"}
          </Button>
        )}
      </div>

      {/* Filters */}
      <Card className="border-border shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-3 items-end">
            <div className="space-y-1">
              <Label className="text-xs font-semibold flex items-center gap-1">
                <Filter className="w-3 h-3" /> Group / Team
              </Label>
              <Select value={groupFilter} onValueChange={v => { setGroupFilter(v); setAgentFilter("all"); }}>
                <SelectTrigger className="w-44 h-9 bg-background">
                  <SelectValue placeholder="All Groups" />
                </SelectTrigger>
                <SelectContent>
                  {teams.map(t => (
                    <SelectItem key={t} value={t}>
                      {t === "all" ? "All Groups" : t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold">Role</Label>
              <Select value={roleFilter} onValueChange={v => { setRoleFilter(v as any); setAgentFilter("all"); }}>
                <SelectTrigger className="w-32 h-9 bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="sales">Sales</SelectItem>
                  <SelectItem value="service">CX-Pro</SelectItem>
                  <SelectItem value="probation">Training</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold flex items-center gap-1">
                <Users className="w-3 h-3" /> Agent
              </Label>
              <Select value={agentFilter} onValueChange={v => { setAgentFilter(v); setShowAddPanel(false); }}>
                <SelectTrigger className="w-48 h-9 bg-background">
                  <SelectValue placeholder="Select Agent" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">— Select an Agent —</SelectItem>
                  {filteredReps.map(r => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.name}
                      <span className="ml-1 text-[10px] text-muted-foreground capitalize">({r.role})</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {agentFilter !== "all" && (
              <Button variant="outline" size="sm" className="h-9 gap-1 mt-5" onClick={() => setAgentFilter("all")}>
                <X className="w-3 h-3" /> Clear
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Agent summary header */}
      {selectedRep && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Agent", value: selectedRep.name },
            { label: "Role", value: selectedRep.role.charAt(0).toUpperCase() + selectedRep.role.slice(1) },
            { label: "Total Dials (All-time)", value: totalDials.toLocaleString() },
            { label: "Total Premium (All-time)", value: `$${totalPremium.toLocaleString()}` },
          ].map(s => (
            <Card key={s.label} className="bg-muted/30 border-none shadow-none">
              <CardContent className="pt-4 pb-3">
                <p className="text-[10px] font-bold uppercase text-muted-foreground">{s.label}</p>
                <p className="text-xl font-black mt-0.5">{s.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Entry Panel */}
      {showAddPanel && selectedRep && (
        <AddEntryPanel
          rep={selectedRep}
          onAdd={handleAdd}
          onClose={() => setShowAddPanel(false)}
        />
      )}

      {/* Entries list */}
      {!selectedRep ? (
        <Card className="border-dashed border-2 border-border">
          <CardContent className="py-16 text-center">
            <Users className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
            <p className="text-lg font-bold text-muted-foreground">Select an Agent</p>
            <p className="text-sm text-muted-foreground/70 mt-1">
              Use the filters above to pick a group and agent to view their metrics.
            </p>
          </CardContent>
        </Card>
      ) : repEntries.length === 0 ? (
        <Card className="border-dashed border-2 border-border">
          <CardContent className="py-16 text-center">
            <BarChart2 className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
            <p className="text-lg font-bold text-muted-foreground">No Metrics Yet</p>
            <p className="text-sm text-muted-foreground/70 mt-1">
              {selectedRep.name} has no recorded entries. Click "Add Entry" to create one.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground font-semibold">
              {repEntries.length} entries for <span className="text-foreground">{selectedRep.name}</span>
            </p>
            <Badge variant="outline" className="text-xs">
              Most recent first
            </Badge>
          </div>
          {repEntries.map(entry => (
            <MetricEntryCard
              key={entry.id}
              entry={entry}
              rep={selectedRep}
              onSave={handleSave}
            />
          ))}
        </div>
      )}
    </div>
  );
}
