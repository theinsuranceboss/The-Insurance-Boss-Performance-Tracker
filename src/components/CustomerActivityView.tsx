import { useState, useMemo, useRef } from "react";
import { useAppStore } from "@/lib/useAppStore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, Quote, TrendingUp, Plus, Trash2, Search, Download, RotateCcw, RefreshCw, CheckSquare, Upload } from "lucide-react";
import { toast } from "sonner";
import type { SalesCustomerEntry, LineOfBusiness, LeadSource } from "@/lib/types";
import { ClientActivityLogForm } from "./ClientActivityLogForm";
import { ContactsList } from "./ContactsList";

interface CustomerActivityViewProps {
  repId: string;
  role: "sales" | "service" | "telemarketer";
}

const STATUS_CONFIG = {
  quoted:    { label: "Quoted",    color: "#f59e0b", bg: "bg-yellow-500/15 text-yellow-700 border-yellow-400/40" },
  bound:     { label: "Bound",     color: "#22c55e", bg: "bg-green-500/15 text-green-700 border-green-400/40" },
  follow_up: { label: "Follow Up", color: "#3b82f6", bg: "bg-blue-500/15 text-blue-700 border-blue-400/40"   },
  lost:      { label: "Lost",      color: "#ef4444", bg: "bg-red-500/15 text-red-700 border-red-400/40"     },
} as const;

function exportToXLS(entries: SalesCustomerEntry[]) {
  const headers = ["Client Name","Email","Phone","Date","Status","Lead Source","Referred By","Lines of Business","Notes"];
  const rows = entries.map(e => [
    e.clientName,
    e.email ?? "",
    e.phone ?? "",
    e.date,
    STATUS_CONFIG[e.status]?.label ?? e.status,
    e.leadSource,
    e.referredBy ?? "",
    e.linesOfBusiness.join(", "),
    e.notes ?? ""
  ]);

  // Build CSV (Excel opens it fine)
  const csv = [headers, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `contacts-${new Date().toISOString().split("T")[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  toast.success("Contacts exported to CSV (opens in Excel)");
}

// Mini Donut Chart (pure SVG, no deps)
function StatusDonut({ data }: { data: { label: string; value: number; color: string }[] }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (total === 0) return null;

  const radius = 60;
  const cx = 80, cy = 80;
  const circ = 2 * Math.PI * radius;

  let cumulative = 0;
  const slices = data.map(d => {
    const pct = d.value / total;
    const dash = pct * circ;
    const gap = circ - dash;
    const offset = circ - cumulative * circ;
    cumulative += pct;
    return { ...d, dash, gap, offset };
  });

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        <svg width="160" height="160" viewBox="0 0 160 160">
          {slices.map((s, i) => (
            <circle
              key={i}
              cx={cx} cy={cy} r={radius}
              fill="none"
              stroke={s.color}
              strokeWidth="22"
              strokeDasharray={`${s.dash} ${s.gap}`}
              strokeDashoffset={s.offset}
              style={{ transform: "rotate(-90deg)", transformOrigin: "80px 80px", transition: "stroke-dasharray 0.5s" }}
            />
          ))}
          <text x={cx} y={cy - 8} textAnchor="middle" className="text-2xl font-black" fontSize="24" fontWeight="900" fill="currentColor">{total}</text>
          <text x={cx} y={cy + 12} textAnchor="middle" fontSize="10" fill="#94a3b8">contacts</text>
        </svg>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        {data.filter(d => d.value > 0).map((d, i) => (
          <div key={i} className="flex items-center gap-1.5 text-xs font-semibold">
            <span className="w-3 h-3 rounded-full inline-block shrink-0" style={{ background: d.color }} />
            <span>{d.label}</span>
            <span className="text-muted-foreground">({d.value})</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CustomerActivityView({ repId, role }: CustomerActivityViewProps) {
  const allClientActivityLogs = useAppStore((s) => s.clientActivityLogs) || {};
  const updateClientActivityLog = useAppStore((s) => s.updateClientActivityLog);
  const recycledData = useAppStore((s) => s.recycledData) || [];
  const restoreRepData = useAppStore((s) => s.restoreRepData);
  const reps = useAppStore((s) => s.reps);
  const importCustomers = useAppStore((s) => s.importCustomers);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter clientActivityLogs by the agent's repId
  const repEntries = useMemo(() => {
    const logs = allClientActivityLogs[repId] || [];
    return logs.map(e => ({
      id: e.id,
      repId: e.repId,
      clientName: e.clientName,
      email: e.email,
      phone: e.phone,
      priorCarrier: e.priorCarrier,
      status: e.currentStatus || "quoted",
      statusUpdatedAt: e.statusUpdatedAt,
      date: e.date,
      leadSource: e.leadSource,
      dispositionType: e.dispositionType,
      linesOfBusiness: e.linesOfBusiness,
      timestamp: e.timestamp,
    }));
  }, [allClientActivityLogs, repId]);

  // Recycle bin entries — filtered by repId
  const repBinEntries = useMemo(() =>
    recycledData
      .filter(r => r.repId === repId && (r.clientActivityLogs?.length || r.deletedSalesEntries?.length || r.deletedServiceEntries?.length))
      .flatMap(r => {
        const logs: any[] = [];
        if (r.clientActivityLogs?.length) {
          r.clientActivityLogs.forEach(e => {
            if (e.repId === repId) {
              logs.push({ ...e, status: e.currentStatus || "quoted", recycleId: r.id });
            }
          });
        }
        if (r.deletedSalesEntries?.length) {
          r.deletedSalesEntries.forEach(e => {
            if (e.repId === repId) {
              logs.push({ ...e, recycleId: r.id });
            }
          });
        }
        if (r.deletedServiceEntries?.length) {
          r.deletedServiceEntries.forEach(e => {
            if (e.repId === repId) {
              logs.push({ ...e, recycleId: r.id });
            }
          });
        }
        return logs;
      }),
    [recycledData, repId]
  );

  const [showBin, setShowBin] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  const handleImportCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string;
        if (!text) return;

        // Parse CSV line by line respecting quoted fields
        const lines = text.split(/\r?\n/).filter(line => line.trim().length > 0);
        if (lines.length < 2) {
          toast.error("CSV file is empty or missing data rows.");
          return;
        }

        const parseCsvLine = (line: string): string[] => {
          const result: string[] = [];
          let cur = '';
          let inQuotes = false;
          for (let i = 0; i < line.length; i++) {
            const ch = line[i];
            if (ch === '"') {
              if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; }
              else inQuotes = !inQuotes;
            } else if (ch === ',' && !inQuotes) {
              result.push(cur.trim()); cur = '';
            } else {
              cur += ch;
            }
          }
          result.push(cur.trim());
          return result;
        };

        const headers = parseCsvLine(lines[0]);
        const getColIdx = (name: string) => headers.findIndex(h => h.toLowerCase() === name.toLowerCase());
        
        const clientNameIdx = getColIdx("Client Name");
        const emailIdx = getColIdx("Email");
        const phoneIdx = getColIdx("Phone");
        const dateIdx = getColIdx("Date");
        const statusIdx = getColIdx("Status");
        const leadSourceIdx = getColIdx("Lead Source");
        const referredByIdx = getColIdx("Referred By");
        const lobsIdx = getColIdx("Lines of Business");
        const notesIdx = getColIdx("Notes");

        if (clientNameIdx === -1) {
          toast.error("Invalid CSV format. Could not find 'Client Name' column.");
          return;
        }

        const importedLogs: import("@/lib/types").ClientActivityLog[] = [];

        const reverseStatusMap: Record<string, string> = {
          "quoted": "quoted",
          "bound": "bound",
          "follow up": "follow_up",
          "follow_up": "follow_up",
          "lost": "lost"
        };

        for (let i = 1; i < lines.length; i++) {
          const cols = parseCsvLine(lines[i]);
          if (cols.length < headers.length) continue;

          const clientName = cols[clientNameIdx];
          if (!clientName) continue;

          const email = emailIdx !== -1 ? cols[emailIdx] : "";
          const phone = phoneIdx !== -1 ? cols[phoneIdx] : "";
          const date = dateIdx !== -1 && cols[dateIdx] ? cols[dateIdx] : new Date().toISOString().split("T")[0];
          
          const rawStatus = statusIdx !== -1 ? cols[statusIdx] : "quoted";
          const status = reverseStatusMap[rawStatus.toLowerCase()] || "quoted";
          
          const leadSource = leadSourceIdx !== -1 ? cols[leadSourceIdx] : "";
          const referredBy = referredByIdx !== -1 ? cols[referredByIdx] : "";
          
          const rawLobs = lobsIdx !== -1 ? cols[lobsIdx] : "";
          const linesOfBusiness = rawLobs ? rawLobs.split(",").map(s => s.trim()).filter(Boolean) : [];
          
          const notes = notesIdx !== -1 ? cols[notesIdx] : "";

          // Create standard ClientActivityLog object
          const id = `cal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}-imported-${i}`;
          
          const logEntry: import("@/lib/types").ClientActivityLog = {
            id,
            repId,
            date,
            clientName,
            leadSource,
            dispositionType: "Presented Outcome",
            presentedOutcomeStatus: status === "bound" ? "Sold - FCC" : "Quoted Status",
            linesOfBusiness,
            phone,
            email,
            timestamp: new Date().toISOString(),
            currentStatus: status,
            statusUpdatedAt: date
          };

          importedLogs.push(logEntry);
        }

        if (importedLogs.length === 0) {
          toast.error("No valid customer records found to import.");
          return;
        }

        await toast.promise(
          importCustomers(repId, importedLogs),
          {
            loading: `Importing ${importedLogs.length} customers to cloud database...`,
            success: `${importedLogs.length} customers imported successfully!`,
            error: (err) => `Failed to import: ${err.message || "Unknown error"}`
          }
        );
      } catch (err) {
        console.error("Error parsing CSV:", err);
        toast.error("Error reading CSV file. Check format.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  // Chart data
  const chartData = (["quoted","bound","follow_up","lost"] as const).map(s => ({
    label: STATUS_CONFIG[s].label,
    value: repEntries.filter(e => e.status === s).length,
    color: STATUS_CONFIG[s].color,
  }));

  // Filtered list
  const filtered = useMemo(() =>
    repEntries
      .filter(e => filterStatus === "all" || e.status === filterStatus)
      .filter(e => !searchTerm || e.clientName.toLowerCase().includes(searchTerm.toLowerCase())),
    [repEntries, filterStatus, searchTerm]
  );

  const toggleSelect = (id: string) =>
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const deleteSelected = () => {
    selected.forEach(logId => {
      const entry = repEntries.find(e => e.id === logId);
      if (entry) {
        useAppStore.getState().removeClientActivityLog(entry.repId, entry.id);
      }
    });
    toast.success(`${selected.length} contact(s) moved to Recycle Bin`);
    setSelected([]);
  };

  const selectAll = () => setSelected(filtered.map(e => e.id));
  const clearSelection = () => setSelected([]);

  return (
    <Card className="w-full border-border shadow-md overflow-hidden bg-card">
      {/* Header */}
      <CardHeader className="bg-muted/50 border-b border-border">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <Users className="w-6 h-6 text-primary" />
              {role === "sales" ? "Customers Activity Prospect" : "Customer Activity"}
            </CardTitle>
            <CardDescription>
              {role === "sales" ? "Manage and track your sales leads and quotes." : "Track customer service interactions."}
            </CardDescription>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {(role === "sales" || role === "service") && repEntries.length > 0 && (
              <Button variant="outline" size="sm" onClick={() => exportToXLS(repEntries)} className="gap-2">
                <Download className="w-4 h-4" /> Export XLS
              </Button>
            )}
            {(role === "sales" || role === "service") && (
              <>
                <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} className="gap-2 bg-primary/5 border-primary/20 hover:bg-primary/10 text-primary">
                  <Upload className="w-4 h-4" /> Import Customers
                </Button>
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept=".csv"
                  onChange={handleImportCSV}
                />
              </>
            )}
            {repBinEntries.length > 0 && (
              <Button variant="outline" size="sm" onClick={() => setShowBin(!showBin)} className="gap-2">
                <RotateCcw className="w-4 h-4" />
                Recycle Bin ({repBinEntries.length})
              </Button>
            )}
            {/* Removed internal Log Customer button */}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-6">

        {/* Recycle Bin Panel */}
        {showBin && (
          <Card className="border-orange-300 bg-orange-50/50 dark:bg-orange-950/20 animate-in slide-in-from-top-4 duration-300">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2 text-orange-700">
                <RotateCcw className="w-4 h-4" /> Recycle Bin — Deleted Contacts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 pb-4">
              {repBinEntries.length === 0 ? (
                <p className="text-sm text-muted-foreground italic">No deleted contacts.</p>
              ) : (
                <>
                  <div className="flex gap-2 mb-2">
                    <Button size="sm" variant="outline" className="gap-2 text-green-700 border-green-400"
                      onClick={() => { repBinEntries.forEach(e => restoreRepData((e as any).recycleId)); toast.success("All contacts restored!"); setShowBin(false); }}>
                      <RefreshCw className="w-3 h-3" /> Restore All
                    </Button>
                    <Button size="sm" variant="outline" className="gap-2 text-red-700 border-red-400"
                      onClick={() => { useAppStore.getState().clearRecycleBin(); toast.success("Recycle bin emptied."); setShowBin(false); }}>
                      <Trash2 className="w-3 h-3" /> Clear Bin
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {repBinEntries.map((e, i) => (
                      <div key={i} className="flex items-center justify-between bg-white dark:bg-black/20 border border-border rounded-lg px-4 py-2">
                        <div>
                          <p className="font-semibold text-sm">{e.clientName}</p>
                          <p className="text-xs text-muted-foreground">{e.date} — {STATUS_CONFIG[e.status]?.label ?? e.status}</p>
                        </div>
                        <Button size="sm" variant="ghost" className="text-green-700 gap-1"
                          onClick={() => { restoreRepData((e as any).recycleId); toast.success(`${e.clientName} restored`); }}>
                          <RefreshCw className="w-3 h-3" /> Restore
                        </Button>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        )}

        {/* Removed legacy Add Form block */}

        {role === "sales" || role === "service" || role === "telemarketer" ? (
          <>
            {/* Summary + Chart row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Summary KPIs */}
              <div className="grid grid-cols-2 gap-3">
                <SummaryCard icon={<Quote className="text-blue-500" />} label="Total Contacts" value={repEntries.length} />
                <SummaryCard icon={<TrendingUp className="text-green-500" />} label="Bound" value={repEntries.filter(e => e.status === "bound").length} />
                <SummaryCard icon={<Users className="text-yellow-500" />} label="Quoted" value={repEntries.filter(e => e.status === "quoted").length} />
                <SummaryCard icon={<Users className="text-purple-500" />} label="Avg LOB" value={(repEntries.reduce((s, e) => s + (e.linesOfBusiness?.length || 0), 0) / (repEntries.length || 1)).toFixed(1)} />
              </div>

              {/* Status Donut Chart */}
              <Card className="bg-muted/20 border-none shadow-none flex items-center justify-center p-4">
                {repEntries.length === 0 ? (
                  <div className="text-center text-muted-foreground text-sm py-6">
                    <Users className="w-10 h-10 mx-auto mb-2 opacity-20" />
                    No data yet
                  </div>
                ) : (
                  <div className="w-full">
                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3 text-center">Status Breakdown</p>
                    <StatusDonut data={chartData} />
                  </div>
                )}
              </Card>
            </div>

            {/* Filter + Search + Bulk Actions */}
            <div className="flex flex-wrap gap-3 items-center">
              <div className="relative flex-1 min-w-[180px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input className="pl-9" placeholder="Search by name..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
              </div>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-36"><SelectValue placeholder="All Statuses" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="quoted">Quoted</SelectItem>
                  <SelectItem value="bound">Bound</SelectItem>
                  <SelectItem value="follow_up">Follow Up</SelectItem>
                  <SelectItem value="lost">Lost</SelectItem>
                </SelectContent>
              </Select>
              {selected.length > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">{selected.length} selected</span>
                  <Button size="sm" variant="destructive" onClick={deleteSelected} className="gap-1">
                    <Trash2 className="w-3 h-3" /> Delete Selected
                  </Button>
                  <Button size="sm" variant="ghost" onClick={clearSelection}>Clear</Button>
                </div>
              )}
              {filtered.length > 0 && selected.length === 0 && (
                <Button size="sm" variant="outline" onClick={selectAll} className="gap-1">
                  <CheckSquare className="w-3 h-3" /> Select All
                </Button>
              )}
            </div>

            {/* Contact List */}
            <div className="space-y-2 mt-4">
              {filtered.length === 0 ? (
                <div className="text-center py-12 bg-muted/20 rounded-xl border border-dashed border-border">
                  <p className="text-muted-foreground">
                    {repEntries.length === 0 ? "No prospect activity logged yet." : "No contacts match your filter."}
                  </p>
                </div>
              ) : (
                <ContactsList 
                  contacts={filtered}
                  hideHeader
                  onDelete={(id) => {
                    const entry = filtered.find(e => e.id === id);
                    if (entry) {
                      useAppStore.getState().removeClientActivityLog(entry.repId, id);
                      toast.success(`Moved to Recycle Bin`);
                    }
                  }}
                  onDateChange={(id, date) => {
                    const entry = filtered.find(e => e.id === id);
                    if (entry) updateClientActivityLog(entry.repId, id, { date });
                  }}
                  onStatusDateChange={(id, statusUpdatedAt) => {
                    const entry = filtered.find(e => e.id === id);
                    if (entry) updateClientActivityLog(entry.repId, id, { statusUpdatedAt });
                  }}
                  onStatusChange={(id, status) => {
                    const entry = filtered.find(e => e.id === id);
                    if (entry) updateClientActivityLog(entry.repId, id, { currentStatus: status, statusUpdatedAt: new Date().toISOString().split("T")[0] });
                  }}
                  showAddButton={false}
                />
              )}
            </div>
          </>
        ) : (
          <div className="text-center py-20">
            <Users className="w-16 h-16 mx-auto text-muted-foreground/20 mb-4" />
            <h3 className="text-xl font-bold text-muted-foreground">Service Activity View</h3>
            <p className="text-muted-foreground">Service customer tracking is handled via the accountability logs.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function SummaryCard({ icon, label, value }: { icon: any; label: string; value: any }) {
  return (
    <Card className="bg-muted/30 border-none shadow-none">
      <CardContent className="pt-4 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-background rounded-lg">{icon}</div>
          <div>
            <p className="text-[10px] font-bold uppercase text-muted-foreground">{label}</p>
            <p className="text-xl font-black">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
