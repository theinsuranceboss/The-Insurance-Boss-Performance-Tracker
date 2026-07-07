import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { KPICard } from "./KPICard";
import { ClearMetricsModal } from "./ClearMetricsModal";
import { DiagnosisPanel } from "./DiagnosisPanel";
import { WeeklyChart } from "./WeeklyChart";
import { ContactsList } from "./ContactsList";
import type { RepPerformance, DailyMetrics } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Upload, UserIcon, Phone, DollarSign, Target, Clock, Users, FileText, TrendingUp, ShieldCheck, Activity, Trash2, Star, HeartHandshake, RefreshCw, Mail, Heart, ArrowRight, Download, Trophy, AlertCircle, Search, PhoneCall } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useAppStore } from "@/lib/useAppStore";
import { useRef, useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { generateContacts } from "@/lib/mock-data";
import { calculateMultiPath, calculateLiveMetrics, aggregateMetrics, isDayGreen, getGreenMetricsCount, checkIncentiveStatus } from "@/lib/engine";
import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format, parseISO, addDays, subDays } from "date-fns";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Calendar } from "lucide-react";
import { Leaderboard } from "./Leaderboard";

interface RepDetailProps {
  perf: RepPerformance;
  onBack: () => void;
  onUpdateToday?: (metrics: DailyMetrics) => void;
  selectedDashboardDate?: string;
  onDateChange?: (date: string) => void;
  viewMode?: 'daily' | 'weekly' | 'monthly';
  onViewModeChange?: (mode: 'daily' | 'weekly' | 'monthly') => void;
  allPerfData?: RepPerformance[];
  onSelectTeammate?: (id: string) => void;
}

export function RepDetail({ 
  perf, 
  onBack, 
  onUpdateToday, 
  viewMode: externalViewMode, 
  onViewModeChange: setExternalViewMode,
  selectedDashboardDate,
  onDateChange,
  allPerfData,
  onSelectTeammate
}: RepDetailProps) {
  const user = useAppStore((state) => state.user);
  const repPhotos = useAppStore((state) => state.repPhotos);
  const setRepPhoto = useAppStore((state) => state.setRepPhoto);
  const clearRepMetrics = useAppStore((state) => state.clearRepMetrics);
  const benchmarks = useAppStore((state) => state.benchmarks);
  const customMetrics = useAppStore((state) => state.customMetrics) || [];
  const disabledBaseMetrics = useAppStore((state) => state.disabledBaseMetrics) || [];
  const baseMetricsSections = useAppStore((state) => state.baseMetricsSections);
  const baseMetricsVisibility = useAppStore((state) => state.baseMetricsVisibility);
  const [clearModalOpen, setClearModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const restoreFileRef = useRef<HTMLInputElement>(null);
  const importCustomersInputRef = useRef<HTMLInputElement>(null);

  const importCustomers = useAppStore(s => s.importCustomers);
  const clientActivityLogsMap = useAppStore(state => state.clientActivityLogs) || {};
  const addSalesEntry = useAppStore(s => s.addSalesCustomerEntry);
  const removeSalesEntry = useAppStore(s => s.removeSalesCustomerEntry);
  const updateClientActivityLog = useAppStore(state => state.updateClientActivityLog);
  const removeClientActivityLog = useAppStore(state => state.removeClientActivityLog);
  const reps = useAppStore(state => state.reps);
  const allSalesEntries = useAppStore(s => s.salesCustomerEntries) || [];

  // Destructure with defaults to avoid "cannot destructure property of undefined"
  const { 
    rep = { id: "", name: "", role: "sales", team: "" } as any, 
    today = {} as any, 
    kpis = {} as any, 
    score = { total: 0, tier: "none" } as any, 
    diagnoses = [], 
    alertLevel = "none",
    weekMetrics = []
  } = perf || {};

  const effectiveRole = rep.role === "probation" ? (rep.team && rep.team.toLowerCase().includes("sales") ? "sales" : "service") : rep.role;
  const displayRole = rep.role === "service" ? "CX-Pro" : rep.role === "sales" ? "Sales" : rep.role === "probation" ? "Training" : rep.role;
  const repAccountability = useAppStore(state => state.accountabilityLog[rep.id]) || [];

  const clientActivityLogs = (clientActivityLogsMap || {})[rep.id] || [];
  const recentLogs = clientActivityLogs.slice(0, 5);

  const [refSearch, setRefSearch] = useState("");
  const [refByAgent, setRefByAgent] = useState("all");
  const [refDate, setRefDate] = useState("");
  // Removed auto-seeding mock logic that was causing deleted items to reappear.
  const [seeded, setSeeded] = useState(true);

  const [dateOverrides, setDateOverrides] = useState<Record<string, string>>({});
  const [removedIds, setRemovedIds] = useState<Set<string>>(new Set());

  const handleDeleteContact = (id: string) => {
    setRemovedIds(prev => new Set([...prev, id]));
    removeSalesEntry(id);
  };

  const handleDateChange = (id: string, newDate: string) => {
    setDateOverrides(prev => ({ ...prev, [id]: newDate }));
  };

  const handleStatusChange = (id: string, newStatus: string) => {
    useAppStore.getState().updateSalesCustomerEntry(id, { status: newStatus as any });
  };

  const [contactFilterStatus, setContactFilterStatus] = useState("all");

  const customerEntries = useMemo(() =>
    allSalesEntries
      .filter(e => e.repId === rep.id && !removedIds.has(e.id))
      .map(e => ({
        id: e.id,
        repId: e.repId,
        clientName: e.clientName,
        email: e.email,
        phone: e.phone,
        priorCarrier: e.priorCarrier,
        status: e.status === "bound" ? "Bound" : e.status === "quoted" ? "Quoted" : e.status === "follow_up" ? "Follow Up" : "Lost",
        premium: e.premium || 0,
        date: dateOverrides[e.id] ?? e.date,
        leadSource: e.leadSource,
        linesOfBusiness: e.linesOfBusiness || [],
        notes: e.notes,
      })),
    [allSalesEntries, rep.id, removedIds, dateOverrides]
  );

  const displayContacts = useMemo(() => {
    if (contactFilterStatus === "all") return customerEntries;
    return customerEntries.filter(c => {
      const lowerStatus = c.status.toLowerCase();
      const filterLower = contactFilterStatus.toLowerCase();
      return lowerStatus === filterLower || lowerStatus.replace(" ", "_") === filterLower;
    });
  }, [customerEntries, contactFilterStatus]);

  const avatarUrl = (repPhotos || {})[rep.id];

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setRepPhoto(rep.id, reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleExportMetrics = () => {
    const repAccountability = useAppStore.getState().accountabilityLog[rep.id] || [];
    const repActivityLogs = (useAppStore.getState().clientActivityLogs || {})[rep.id] || [];
    const repSalesEntries = useAppStore.getState().salesCustomerEntries.filter(e => e.repId === rep.id);

    const snapshot = {
      version: 2,
      exportedAt: new Date().toISOString(),
      repId: rep.id,
      repName: rep.name,
      accountabilityLog: repAccountability,
      clientActivityLogs: repActivityLogs,
      salesCustomerEntries: repSalesEntries,
    };

    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${rep.name.replace(/\s+/g, '_')}_metrics_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Metrics backup exported for ${rep.name}`);
  };

  const handleRestoreMetrics = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isCsv = file.name.toLowerCase().endsWith('.csv');
    const reader = new FileReader();

    reader.onloadend = () => {
      try {
        const text = reader.result as string;
        const store = useAppStore.getState();

        if (!isCsv) {
          // ── JSON restore (new format) ──
          const snapshot = JSON.parse(text);
          if (snapshot.accountabilityLog?.length > 0) {
            snapshot.accountabilityLog.forEach((entry: any) => store.upsertAccountability(entry));
          }
          if (snapshot.clientActivityLogs?.length > 0) {
            snapshot.clientActivityLogs.forEach((log: any) => {
              const exists = (store.clientActivityLogs[rep.id] || []).find((l: any) => l.id === log.id);
              if (!exists) store.addClientActivityLog(log);
            });
          }
          if (snapshot.salesCustomerEntries?.length > 0) {
            snapshot.salesCustomerEntries.forEach((entry: any) => {
              const exists = store.salesCustomerEntries.find((se: any) => se.id === entry.id);
              if (!exists) store.addSalesCustomerEntry(entry);
            });
          }
          toast.success(`✅ Metrics restored for ${rep.name}! ${snapshot.accountabilityLog?.length || 0} daily records recovered.`);
          return;
        }

        // ── CSV restore (legacy format) ──
        // Parses a CSV line respecting quoted fields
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

        const lines = text.split(/\r?\n/);
        let section = '';
        let headers: string[] = [];
        let dailyRestored = 0;

        for (let i = 0; i < lines.length; i++) {
          const line = lines[i].trim();
          if (!line) continue;

          if (line.startsWith('=== DAILY METRICS')) { section = 'daily'; headers = []; continue; }
          if (line.startsWith('=== CUSTOMER ENTRIES')) { section = 'customers'; headers = []; continue; }
          if (line.startsWith('=== CLIENT ACTIVITY')) { section = 'activity'; headers = []; continue; }
          if (line.startsWith('===')) { section = ''; continue; }
          if (line.startsWith('METRICS EXPORT')) continue;

          const cols = parseCsvLine(line);

          if (headers.length === 0) { headers = cols; continue; }

          const row: Record<string, string> = {};
          headers.forEach((h, idx) => { row[h] = cols[idx] ?? ''; });

          if (section === 'daily' && row['Date']) {
            const entry: any = {
              id: `${rep.id}-${row['Date']}-csv`,
              repId: rep.id,
              date: row['Date'],
              checkpoint: row['Checkpoint'] || 'eod',
              dials: Number(row['Dials']) || 0,
              talkTimeMinutes: Number(row['Talk Time (min)']) || 0,
              contacts: Number(row['Contacts']) || 0,
              quotes: Number(row['Quotes']) || 0,
              binds: Number(row['Binds']) || 0,
              premium: Number(row['Premium']) || 0,
              allstateItemsSold: Number(row['Items Sold']) || 0,
              allstateLobQuoted: Number(row['Lines Quoted']) || 0,
              ivantageLinesQuoted: Number(row['Ivantage Lines']) || 0,
              allstatePoliciesBound: Number(row['Policies Bound']) || 0,
              inboundCalls: Number(row['Inbound Calls']) || 0,
              outboundCalls: Number(row['Outbound Calls']) || 0,
              emailsResolved: Number(row['Emails Resolved']) || 0,
              proactiveReferrals: Number(row['Proactive Referrals']) || 0,
              customerSaves: Number(row['Customer Saves']) || 0,
              googleReviews: Number(row['Google Reviews']) || 0,
              lifeReferrals: Number(row['Life Referrals']) || 0,
              policyReviews: Number(row['Policy Reviews']) || 0,
              renewalReviews: Number(row['Renewal Reviews']) || 0,
              splQuoted: Number(row['SPL Quoted']) || 0,
              splItems: Number(row['SPL Items']) || 0,
              workingTime: row['Working Time'] || '',
              successDay: row['Success Day']?.toLowerCase() === 'yes',
              cancelRewritePolicies: Number(row['Cancel Rewrite Policies']) || 0,
              daysHighlights: row['Day Highlights'] || '',
              notesForLeadership: row['Notes for Leadership'] || '',
            };
            store.upsertAccountability(entry);
            dailyRestored++;
          } else if (section === 'customers' && row['Client Name']) {
            const statusMap: Record<string, string> = {
              'bound': 'bound', 'quoted': 'quoted',
              'follow up': 'follow_up', 'lost': 'lost',
            };
            const entry: any = {
              id: `csv-cust-${rep.id}-${row['Date']}-${row['Client Name'].replace(/\s/g, '')}`,
              repId: rep.id,
              date: row['Date'] || '',
              clientName: row['Client Name'] || '',
              leadSource: row['Lead Source'] || '',
              status: statusMap[(row['Status'] || '').toLowerCase()] || 'quoted',
              linesOfBusiness: row['Lines of Business'] ? row['Lines of Business'].split(',').map(s => s.trim()) : [],
              premium: Number(row['Premium']) || 0,
              notes: '',
              timestamp: new Date().toISOString(),
            };
            const exists = store.salesCustomerEntries.find((se: any) => se.id === entry.id);
            if (!exists) store.addSalesCustomerEntry(entry);
          } else if (section === 'activity' && row['Client Name']) {
            const logEntry: any = {
              id: `csv-log-${rep.id}-${row['Date']}-${row['Client Name'].replace(/\s/g, '')}`,
              repId: rep.id,
              date: row['Date'] || '',
              clientName: row['Client Name'] || '',
              leadSource: row['Lead Source'] || '',
              dispositionType: row['Disposition'] || '',
              presentedOutcomeStatus: row['Disposition'] === 'Presented Outcome' ? row['Outcome'] : '',
              notPresentedOutcomeStatus: row['Disposition'] !== 'Presented Outcome' ? row['Outcome'] : '',
              linesOfBusiness: row['Lines of Business'] ? row['Lines of Business'].split(',').map(s => s.trim()) : [],
              autoLimits: '',
              currentStatus: '',
              objection: '',
              objectionHandled: false,
              notes: '',
              timestamp: new Date().toISOString(),
            };
            const exists = (store.clientActivityLogs[rep.id] || []).find((l: any) => l.id === logEntry.id);
            if (!exists) store.addClientActivityLog(logEntry);
          }
        }

        toast.success(`✅ CSV restored for ${rep.name}! ${dailyRestored} daily records recovered.`);
      } catch (err) {
        console.error('Restore error:', err);
        toast.error('Could not parse the file. Please use a .json or .csv file exported from this app.');
      }
    };

    reader.readAsText(file);
    e.target.value = '';
  };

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

        const importedLogs: any[] = [];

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
          
          const logEntry = {
            id,
            repId: rep.id,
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
          importCustomers(rep.id, importedLogs),
          {
            loading: `Importing ${importedLogs.length} customers to cloud database...`,
            success: `${importedLogs.length} customers imported successfully!`,
            error: (err: any) => `Failed to import: ${err.message || "Unknown error"}`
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

  const [internalViewMode, setInternalViewMode] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const viewMode = externalViewMode || internalViewMode;
  const setViewMode = setExternalViewMode || setInternalViewMode;

  const weeklyMetrics = useMemo(() => aggregateMetrics(weekMetrics || [], customMetrics), [weekMetrics, customMetrics]);
  const monthlyMetrics = useMemo(() => {
    return aggregateMetrics(weekMetrics || [], customMetrics);
  }, [weekMetrics, customMetrics]);

  // Early return UI if data is missing (AFTER all hooks)
  if (!perf || !perf.rep) {
    return (
      <div className="p-8 text-center bg-card rounded-xl border border-border shadow-sm">
        <h3 className="text-lg font-bold mb-2">Performance Data Unavailable</h3>
        <p className="text-muted-foreground mb-4">We're having trouble loading metrics. Please try refreshing.</p>
        <Button onClick={() => window.location.reload()} className="bg-[#113fa4] text-white">Refresh Page</Button>
      </div>
    );
  }

  const canEditPhoto = user?.role === "admin" || user?.id === rep.id;
  
  // Calculate multiplier for aggregated views
  const multiplier = useMemo(() => {
    if (viewMode === 'daily') return 1;
    const refDateStr = selectedDashboardDate || today.date || new Date().toISOString().split('T')[0];
    let dateObj;
    try {
      dateObj = parseISO(refDateStr);
    } catch {
      dateObj = new Date();
    }
    const dayOfWeek = dateObj.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    
    if (viewMode === 'weekly') {
      // Monday = 1, Tuesday = 2, Wednesday = 3, Thursday = 4, Friday = 5, Saturday = 5, Sunday = 5
      if (dayOfWeek === 0 || dayOfWeek === 6) return 5;
      return dayOfWeek;
    }
    
    // monthly view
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
  }, [viewMode, selectedDashboardDate, today.date]);
  
  const displayMetrics = viewMode === 'daily' ? today : viewMode === 'weekly' ? weeklyMetrics : monthlyMetrics;
  
  const multiPath = useMemo(() => 
    calculateMultiPath(today, rep.role, benchmarks, viewMode !== 'daily' ? weekMetrics : undefined, multiplier, customMetrics),
    [today, rep.role, benchmarks, weekMetrics, viewMode, multiplier, customMetrics]
  );
  const liveMetrics = calculateLiveMetrics(displayMetrics, clientActivityLogs, rep.role, benchmarks);
  const scoreColor = multiPath.heroColor;
  
  const heroBg =
    scoreColor === "green" ? "bg-green-600" :
      scoreColor === "yellow" ? "bg-yellow-500" :
        "bg-rose-600";

  const scoreGlow =
    scoreColor === "green" ? "drop-shadow-[0_0_24px_rgba(34,197,94,0.7)]" :
      scoreColor === "yellow" ? "drop-shadow-[0_0_24px_rgba(234,179,8,0.7)]" :
        "drop-shadow-[0_0_24px_rgba(239,68,68,0.7)]";

  const scorePulse = "animate-none";

  // Helper to determine KPI status based on value vs target
  const getKpiStatus = (val: number, target?: number): "elite" | "warning" | "danger" | "neutral" => {
    if (target === undefined || target === 0) return val > 0 ? "elite" : "danger";
    const ratio = val / target;
    if (ratio >= 0.8) return "elite";
    if (ratio >= 0.4) return "warning";
    return "danger";
  };

  // Helper to check if a base metric is disabled
  const isBaseDisabled = (id: string) => {
    const key = `${rep.role}-${id}`;
    if (disabledBaseMetrics.includes(key)) return true;
    const visibility = baseMetricsVisibility[key] || ["daily", "weekly", "monthly"];
    if (!visibility.includes(viewMode)) return true;
    return false;
  };

  const isCustomVisible = (cm: CustomMetric) => {
    if (cm.isDeleted) return false;
    if (cm.role !== effectiveRole) return false;
    const visibility = cm.visibility || ["daily", "weekly", "monthly"];
    return visibility.includes(viewMode);
  };

  const heroKPIs: { label: string; value: string | number; icon: React.ReactNode; suffix?: string; target?: number }[] = [];

  if (effectiveRole === "service") {
    const getSection = (id: string) => baseMetricsSections[`service-${id}`] || "main";
    
    // Row 1
    if (!isBaseDisabled("workingTime") && getSection("workingTime") === "main") heroKPIs.push({ label: "Working Time", value: displayMetrics.workingTime || "0-0", icon: <Clock className="w-5 h-5" /> });
    if (!isBaseDisabled("successDay") && getSection("successDay") === "main") heroKPIs.push({ label: "Success Day", value: displayMetrics.successDay ? 1 : 0, icon: <Trophy className="w-5 h-5" /> });
    if (!isBaseDisabled("dials") && getSection("dials") === "main") heroKPIs.push({ label: "Total Calls", value: displayMetrics.dials || 0, icon: <Phone className="w-5 h-5" />, target: benchmarks.service.dials * multiplier });
    if (!isBaseDisabled("inboundCalls") && getSection("inboundCalls") === "main") heroKPIs.push({ label: "Inbound", value: displayMetrics.inboundCalls || 0, icon: <Phone className="w-5 h-5" /> });
    if (!isBaseDisabled("outboundCalls") && getSection("outboundCalls") === "main") heroKPIs.push({ label: "Outbound", value: displayMetrics.outboundCalls || 0, icon: <Phone className="w-5 h-5" /> });
    // Row 2
    if (!isBaseDisabled("emailsResolved") && getSection("emailsResolved") === "main") heroKPIs.push({ label: "Emails Resolved", value: displayMetrics.emailsResolved || 0, icon: <Mail className="w-5 h-5" />, target: benchmarks.service.emailsResolved * multiplier });
    if (!isBaseDisabled("talkTimeMinutes") && getSection("talkTimeMinutes") === "main") heroKPIs.push({ label: "Talk Time (Min)", value: displayMetrics.talkTimeMinutes || 0, icon: <Clock className="w-5 h-5" />, target: benchmarks.service.talkTime * multiplier });
    if (!isBaseDisabled("ricochetTalkTime") && getSection("ricochetTalkTime") === "main") heroKPIs.push({ label: "Ricochet Talk Time", value: displayMetrics.ricochetTalkTime || 0, suffix: "m", icon: <Clock className="w-5 h-5" /> });
    if (!isBaseDisabled("ringCentralTalkTime") && getSection("ringCentralTalkTime") === "main") heroKPIs.push({ label: "RingCentral Talk Time", value: displayMetrics.ringCentralTalkTime || 0, suffix: "m", icon: <Clock className="w-5 h-5" /> });
    if (!isBaseDisabled("policyReviews") && getSection("policyReviews") === "main") heroKPIs.push({ label: "Policy Reviews", value: displayMetrics.policyReviews || 0, icon: <FileText className="w-5 h-5" />, target: benchmarks.service.policyReviews * multiplier });
    if (!isBaseDisabled("allstateItemsSold") && getSection("allstateItemsSold") === "main") heroKPIs.push({ label: "Items Sold", value: displayMetrics.allstateItemsSold || 0, icon: <ShieldCheck className="w-5 h-5" /> });
    // Row 3
    if (!isBaseDisabled("pivots") && getSection("pivots") === "main") heroKPIs.push({ label: "Pivots", value: displayMetrics.pivots || 0, icon: <HeartHandshake className="w-5 h-5" />, target: (benchmarks.service.pivots ?? 2) * multiplier });
    if (!isBaseDisabled("onboarding") && getSection("onboarding") === "main") heroKPIs.push({ label: "Onboarding", value: displayMetrics.onboarding || 0, icon: <Users className="w-5 h-5" />, target: (benchmarks.service.onboarding ?? 5) * multiplier });
    if (!isBaseDisabled("customerSaves") && getSection("customerSaves") === "main") heroKPIs.push({ label: "Customers Saved", value: displayMetrics.customerSaves || 0, icon: <Heart className="w-5 h-5" /> });
    if (!isBaseDisabled("cancelRewritePolicies") && getSection("cancelRewritePolicies") === "main") heroKPIs.push({ label: "Cancel Rewrite Policies", value: displayMetrics.cancelRewritePolicies || 0, icon: <RefreshCw className="w-5 h-5" /> });
    if (!isBaseDisabled("googleReviews") && getSection("googleReviews") === "main") heroKPIs.push({ label: "Google Reviews", value: displayMetrics.googleReviews || 0, icon: <Star className="w-5 h-5" /> });
    if (!isBaseDisabled("lifeReferrals") && getSection("lifeReferrals") === "main") heroKPIs.push({ label: "Life Referrals", value: displayMetrics.lifeReferrals || 0, icon: <Heart className="w-5 h-5" /> });
    if (!isBaseDisabled("allstateQuotedHHs") && getSection("allstateQuotedHHs") === "main") heroKPIs.push({ label: "Quoted HHs", value: displayMetrics.allstateQuotedHHs || 0, icon: <Users className="w-5 h-5" />, target: 1 });
    if (!isBaseDisabled("clientReferrals") && getSection("clientReferrals") === "main") heroKPIs.push({ label: "Client Referral", value: displayMetrics.clientReferrals || 0, icon: <Users className="w-5 h-5" />, target: 1 });
  } else if (rep.role === "probation") {
    // Training View Logic (Only requested metrics)
    const getSection = (id: string) => baseMetricsSections[`probation-${id}`] || "main";
    if (!isBaseDisabled("talkTimeMinutes") && getSection("talkTimeMinutes") === "main") heroKPIs.push({ label: "Talk Time", value: displayMetrics.talkTimeMinutes || 0, suffix: "m", icon: <Clock className="w-5 h-5" /> });
    if (!isBaseDisabled("dials") && getSection("dials") === "main") heroKPIs.push({ label: "Total Calls", value: displayMetrics.dials || 0, icon: <Phone className="w-5 h-5" /> });
    if (!isBaseDisabled("quotes") && getSection("quotes") === "main") heroKPIs.push({ label: "Quotes", value: displayMetrics.quotes || 0, icon: <FileText className="w-5 h-5" /> });
    if (!isBaseDisabled("transfers") && getSection("transfers") === "main") heroKPIs.push({ label: "Transfers", value: displayMetrics.transfers || 0, icon: <Target className="w-5 h-5" /> });
  } else {
    // Sales View Logic
    const getSection = (id: string) => baseMetricsSections[`sales-${id}`] || "main";
    
    // Top Row (Requested by user to be always on top/main)
    // Items Sold, Lines Quoted, Talked, and Dials
    if (!isBaseDisabled("allstateItemsSold")) heroKPIs.push({ label: "Items Sold", value: displayMetrics.allstateItemsSold || 0, icon: <ShieldCheck className="w-5 h-5" />, target: benchmarks.sales.binds * multiplier });
    if (!isBaseDisabled("allstateLobQuoted")) heroKPIs.push({ label: "Lines Quoted", value: (displayMetrics.allstateLobQuoted || 0) + (displayMetrics.ivantageLinesQuoted || 0), icon: <FileText className="w-5 h-5" />, target: benchmarks.sales.quotes * multiplier });
    if (!isBaseDisabled("talkTimeMinutes")) heroKPIs.push({ label: "Total Talk Time", value: displayMetrics.talkTimeMinutes, suffix: "m", icon: <Clock className="w-5 h-5" />, target: benchmarks.sales.talkTime * multiplier });
    if (!isBaseDisabled("ricochetTalkTime") && getSection("ricochetTalkTime") === "main") heroKPIs.push({ label: "Ricochet Talk Time", value: displayMetrics.ricochetTalkTime || 0, suffix: "m", icon: <Clock className="w-5 h-5" /> });
    if (!isBaseDisabled("ringCentralTalkTime") && getSection("ringCentralTalkTime") === "main") heroKPIs.push({ label: "RingCentral Talk Time", value: displayMetrics.ringCentralTalkTime || 0, suffix: "m", icon: <Clock className="w-5 h-5" /> });
    if (!isBaseDisabled("dials")) heroKPIs.push({ label: "Total Calls", value: displayMetrics.dials, icon: <Phone className="w-5 h-5" />, target: benchmarks.sales.dials * multiplier });
    if (!isBaseDisabled("ricochetCalls") && getSection("ricochetCalls") === "main") heroKPIs.push({ label: "Ricochet Calls", value: displayMetrics.ricochetCalls || 0, icon: <Phone className="w-5 h-5" /> });
    if (!isBaseDisabled("ringCentralCalls") && getSection("ringCentralCalls") === "main") heroKPIs.push({ label: "RingCentral Calls", value: displayMetrics.ringCentralCalls || 0, icon: <Phone className="w-5 h-5" /> });

    // Additional main metrics requested: Life referrals, Premiums, Google reviews, Client referrals
    if (!isBaseDisabled("lifeReferrals") && getSection("lifeReferrals") === "main") heroKPIs.push({ label: "Life Referrals", value: displayMetrics.lifeReferrals || 0, icon: <Heart className="w-5 h-5" /> });
    if (!isBaseDisabled("premium") && getSection("premium") === "main") heroKPIs.push({ label: "Premium", value: `$${(displayMetrics.premium || 0).toLocaleString()}`, icon: <DollarSign className="w-5 h-5" />, target: benchmarks.sales.premium * multiplier });
    if (!isBaseDisabled("googleReviews") && getSection("googleReviews") === "main") heroKPIs.push({ label: "Google Review", value: displayMetrics.googleReviews || 0, icon: <Star className="w-5 h-5" /> });
    if (!isBaseDisabled("clientReferralReceived") && getSection("clientReferralReceived") === "main") heroKPIs.push({ label: "Client Referral", value: displayMetrics.clientReferralReceived ? 1 : 0, icon: <Users className="w-5 h-5" /> });

    // Handle other base metrics that might be marked as 'main' by admin
    const mainEligibleBase = ["contacts", "allstatePoliciesBound", "ivantageLinesQuoted", "ivantageSold", "endorsements", "retention", "crossSells", "appointments", "shows", "itemsPerPolicy", "saves", "transfers"];
    mainEligibleBase.forEach(id => {
      if (!isBaseDisabled(id) && getSection(id) === "main") {
        heroKPIs.push({ label: id.replace(/([A-Z])/g, ' $1').trim(), value: displayMetrics[id] || 0, icon: <Target className="w-5 h-5" /> });
      }
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="relative group rounded-full overflow-hidden w-16 h-16 bg-card border border-border shadow-sm flex items-center justify-center shrink-0">
          {avatarUrl ? (
            <img src={avatarUrl} alt={rep.name} className="w-full h-full object-cover" />
          ) : (
            <UserIcon className="w-8 h-8 text-muted-foreground" />
          )}
          {canEditPhoto && (
            <div
              className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-5 h-5 text-white" />
            </div>
          )}
          <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handlePhotoUpload} />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold">{rep.name}</h2>
            {today.successDay && (
              <Badge className="bg-green-500 text-white animate-pulse px-2 py-0.5 border-none shadow-[0_0_10px_rgba(34,197,94,0.5)]">
                SUCCESS DAY
              </Badge>
            )}
            {today.workingTime && (
              <Badge variant="outline" className="text-xs font-mono">
                <Clock className="w-3 h-3 mr-1" /> {today.workingTime}
              </Badge>
            )}
            <div className="ml-auto flex items-center bg-muted p-1 rounded-lg">
              <button
                onClick={() => setViewMode('daily')}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${viewMode === 'daily' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              >
                DAILY
              </button>
              <button
                onClick={() => setViewMode('weekly')}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${viewMode === 'weekly' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              >
                WEEKLY
              </button>
              <button
                onClick={() => setViewMode('monthly')}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${viewMode === 'monthly' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              >
                MONTHLY
              </button>
            </div>
            
            <div className="ml-auto flex items-center gap-4">
              <div className="flex flex-col items-end">
                <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none">Monitoring</span>
                <span className="text-xl font-black text-[#113fa4] leading-none">{format(selectedDashboardDate ? parseISO(selectedDashboardDate) : new Date(), "MMMM yyyy")}</span>
              </div>
              
              <div className="flex items-center gap-2 bg-white border border-border p-1 rounded-xl shadow-sm">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-primary"
                  onClick={() => {
                    if (selectedDashboardDate && onDateChange) {
                      const prev = subDays(parseISO(selectedDashboardDate), 1);
                      onDateChange(prev.toISOString().split('T')[0]);
                    }
                  }}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={cn(
                        "h-8 px-4 flex items-center gap-2 text-sm font-bold hover:bg-muted/50 rounded-lg min-w-[140px] justify-center",
                        !selectedDashboardDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="h-4 w-4 text-primary" />
                      {(() => {
                        try {
                          return selectedDashboardDate ? format(parseISO(selectedDashboardDate), "MM/dd/yyyy") : "Date";
                        } catch (e) {
                          return "Invalid Date";
                        }
                      })()}
                      <Calendar className="h-4 w-4 text-muted-foreground ml-1" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="end">
                    <CalendarComponent
                      mode="single"
                      selected={selectedDashboardDate ? (() => { try { return parseISO(selectedDashboardDate); } catch { return undefined; } })() : undefined}
                      onSelect={(date) => {
                        if (date && onDateChange) {
                          onDateChange(date.toISOString().split('T')[0]);
                        }
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>

                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-primary"
                  onClick={() => {
                    if (selectedDashboardDate && onDateChange) {
                      const next = addDays(parseISO(selectedDashboardDate), 1);
                      onDateChange(next.toISOString().split('T')[0]);
                    }
                  }}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
          <p className="text-sm text-muted-foreground uppercase font-black tracking-wider text-xs">{displayRole} Rep • Team {rep.team}</p>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="bg-muted">
          <TabsTrigger value="overview" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            {effectiveRole === "sales" ? "Sales Dashboard" : "CX-Pro Dashboard"}
          </TabsTrigger>
          <TabsTrigger value="daily-kpi" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Daily KPI</TabsTrigger>
          <TabsTrigger value="contacts" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">All Customers</TabsTrigger>
          <TabsTrigger value="referrals" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Client Referrals</TabsTrigger>
          <TabsTrigger value="leaderboard" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Teammates Leaderboard</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Performance Hero Section */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {heroKPIs.map(k => {
              const numVal = typeof k.value === 'number' ? k.value : parseFloat(String(k.value).replace(/[^0-9.]/g, '')) || 0;
              return (
                <KPICard
                  key={k.label}
                  label={k.label}
                  value={k.value as number}
                  icon={k.icon}
                  suffix={k.suffix}
                  target={k.target}
                  status={getKpiStatus(numVal, k.target)}
                />
              );
            })}
            {/* Dynamic Main Custom Metrics */}
            {(customMetrics || [])
              .filter(cm => cm && cm.name && isCustomVisible(cm) && cm.dashboardSection === "main")
              .map(cm => (
                <KPICard
                  key={cm.id}
                  label={(cm.name || "").replace(/_/g, " ")}
                  value={displayMetrics[cm.name] || 0}
                  icon={<Target className="w-5 h-5 text-primary" />}
                  target={cm.target * multiplier}
                  status={getKpiStatus(displayMetrics[cm.name] || 0, cm.target * multiplier)}
                />
              ))
            }
          </div>


          {/* Live Metrics Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Bundle Rate */}
            <Card className="border-border shadow-sm">
              <CardContent className="p-4">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Bundle Rate</p>
                <div className={`text-3xl font-black ${liveMetrics.bundleRate >= 60 ? 'text-green-600' : liveMetrics.bundleRate >= 45 ? 'text-yellow-500' : 'text-rose-600'}`}>
                  {liveMetrics.bundleRate}%
                </div>
                <p className="text-[10px] text-muted-foreground mt-1">HHs with &gt;1 LOB</p>
              </CardContent>
            </Card>
            {/* Close Rate */}
            <Card className="border-border shadow-sm">
              <CardContent className="p-4">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Close Rate</p>
                <div className={`text-3xl font-black ${liveMetrics.closeRate >= 35 ? 'text-green-600' : liveMetrics.closeRate >= 20 ? 'text-yellow-500' : 'text-rose-600'}`}>
                  {liveMetrics.closeRate}%
                </div>
                <p className="text-[10px] text-muted-foreground mt-1">Binds / Quotes</p>
              </CardContent>
            </Card>
            {/* Activity Progress */}
            <Card className="border-border shadow-sm col-span-2 lg:col-span-1">
              <CardContent className="p-4">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Activity Progress</p>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Dials {today.dials}/150</span>
                    <span className={`font-bold ${today.dials >= 150 ? 'text-green-600' : today.dials >= 100 ? 'text-yellow-500' : 'text-rose-600'}`}>{Math.round((today.dials / 150) * 100)}%</span>
                  </div>
                  <Progress value={Math.min((today.dials / 150) * 100, 100)} className="h-2" />
                  <div className="flex justify-between text-xs mt-1">
                    <span className="text-muted-foreground">Talk {today.talkTimeMinutes}m/210</span>
                    <span className={`font-bold ${today.talkTimeMinutes >= 210 ? 'text-green-600' : today.talkTimeMinutes >= 150 ? 'text-yellow-500' : 'text-rose-600'}`}>{Math.round((today.talkTimeMinutes / 210) * 100)}%</span>
                  </div>
                  <Progress value={Math.min((today.talkTimeMinutes / 210) * 100, 100)} className="h-2" />
                </div>
              </CardContent>
            </Card>
            {/* Lines / HH */}
            <Card className="border-border shadow-sm">
              <CardContent className="p-4">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Lines / HH</p>
                <div className={`text-3xl font-black ${liveMetrics.linesPerHousehold >= 2 ? 'text-green-600' : liveMetrics.linesPerHousehold >= 1.6 ? 'text-yellow-500' : 'text-rose-600'}`}>
                  {liveMetrics.linesPerHousehold || '—'}
                </div>
                <p className="text-[10px] text-muted-foreground mt-1">LOBs per Household</p>
              </CardContent>
            </Card>
          </div>

          {/* Row 2: Insights Grid */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-primary" /> Score Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-4">
                  {[
                    { label: "Activity (30%)", value: score?.activity || 0, color: "bg-[#113fa4] text-[#113fa4]" },
                    { label: "Conversion (30%)", value: score?.conversion || 0, color: "bg-[#48bee5] text-[#48bee5]" },
                    { label: "Production (40%)", value: score?.production || 0, color: "bg-[#113fa4] text-[#113fa4]" },
                  ].map((s) => (
                    <div key={s.label}>
                      <div className="flex justify-between items-end mb-1">
                        <p className="text-xs text-muted-foreground">{s.label}</p>
                        <span className={`font-mono text-xs font-bold ${s.color.split(" ")[1]}`}>{(s?.value || 0).toFixed(1)}</span>
                      </div>
                      <div className="flex-1 h-3 rounded-full bg-secondary overflow-hidden">
                        <div
                          className={`h-full ${s.color.split(" ")[0]}`}
                          style={{ width: `${Math.min(s.value, 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <Activity className="w-4 h-4 text-primary" /> Performance Diagnosis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <DiagnosisPanel diagnoses={diagnoses} />
              </CardContent>
            </Card>
          </div>

          {/* Row 3: Key Metrics */}
          <Card className="border-border shadow-sm">
            <CardHeader className="pb-3 bg-muted/20">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-bold tracking-tight text-foreground">
                  {effectiveRole === "service" ? "CX-Pro Performance Metrics" : "Sales Performance Metrics"}
                </CardTitle>
                {(user?.role === "admin" || user?.id === rep.id) && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 text-xs gap-1.5 font-bold text-primary border-primary/30 hover:bg-primary/10"
                      onClick={handleExportMetrics}
                    >
                      <Download className="w-3 h-3" /> Export Metrics
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 text-xs gap-1.5 font-bold text-emerald-700 border-emerald-400/40 hover:bg-emerald-50"
                      onClick={() => restoreFileRef.current?.click()}
                    >
                      <Upload className="w-3 h-3" /> Restore Metrics
                    </Button>
                    <input
                      type="file"
                      accept=".csv,.json"
                      className="hidden"
                      ref={restoreFileRef}
                      onChange={handleRestoreMetrics}
                    />
                    <Button
                      variant="destructive"
                      size="sm"
                      className="h-7 text-xs gap-1.5 opacity-80 hover:opacity-100 font-bold"
                      onClick={() => setClearModalOpen(true)}
                    >
                      <Trash2 className="w-3 h-3" /> Clear Metrics
                    </Button>
                    <ClearMetricsModal
                      repId={rep.id}
                      repName={rep.name}
                      open={clearModalOpen}
                      onOpenChange={setClearModalOpen}
                      role={rep.role as any}
                    />
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-4 sm:p-6 bg-muted/5">
              <div className="mb-6">
                <h3 className="text-xs font-bold uppercase text-muted-foreground mb-3 flex items-center gap-2">
                  <Target className="w-4 h-4 text-primary" /> {effectiveRole === "service" ? "Volume & Output" : "Sales Metrics"}
                </h3>
                  <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                    {!isBaseDisabled("dials") && <KPICard label="Total Calls" value={displayMetrics.dials} icon={<Phone />} target={benchmarks[effectiveRole]?.dials * multiplier || 0} status={getKpiStatus(displayMetrics.dials, benchmarks[effectiveRole]?.dials * multiplier || 0)} />}
                    {!isBaseDisabled("talkTimeMinutes") && <KPICard label="Total Talk Time" value={displayMetrics.talkTimeMinutes} suffix="m" icon={<Clock />} target={benchmarks[effectiveRole]?.talkTime * multiplier || 0} status={getKpiStatus(displayMetrics.talkTimeMinutes, benchmarks[effectiveRole]?.talkTime * multiplier || 0)} />}

                    {rep.role !== "probation" && effectiveRole === "sales" && (
                      <>
                        {["contacts", "allstatePoliciesBound", "ivantageLinesQuoted", "ivantageSold", "endorsements", "retention", "crossSells", "appointments", "shows", "itemsPerPolicy", "saves", "transfers", "lifeReferrals", "googleReviews", "clientReferralReceived", "premium", "ricochetCalls", "ringCentralCalls", "ricochetTalkTime", "ringCentralTalkTime"].map(id => {
                           const section = baseMetricsSections[`sales-${id}`] || "secondary";
                           if (!isBaseDisabled(id) && (section === "secondary" || section === "volume" || section === "activity")) {
                             return <KPICard key={id} label={id.replace(/([A-Z])/g, ' $1').trim()} value={id === "premium" ? `$${displayMetrics.premium.toLocaleString()}` : displayMetrics[id] || 0} icon={<Target />} />;
                           }
                           return null;
                        })}
                      </>
                    )}
                    
                    {rep.role !== "probation" && effectiveRole === "service" && (
                      <>
                        {["dials", "inboundCalls", "outboundCalls", "emailsResolved", "talkTimeMinutes", "policyReviews", "allstateItemsSold", "premium", "ricochetCalls", "ringCentralCalls", "ricochetTalkTime", "ringCentralTalkTime"].map(id => {
                           const section = baseMetricsSections[`service-${id}`] || "secondary";
                           if (!isBaseDisabled(id) && (section === "secondary" || section === "volume" || section === "activity")) {
                             return <KPICard key={id} label={id.replace(/([A-Z])/g, ' $1').trim()} value={id === "premium" ? `$${displayMetrics.premium.toLocaleString()}` : displayMetrics[id] || 0} icon={<Target />} />;
                           }
                           return null;
                        })}
                      </>
                    )}
                    
                    {/* Role specific custom section metrics */}
                    {(customMetrics || [])
                      .filter(cm => cm && cm.name && isCustomVisible(cm) && (cm.dashboardSection === "secondary" || cm.dashboardSection === "activity" || cm.dashboardSection === "volume" || cm.dashboardSection === "sales"))
                      .map(cm => (
                        <KPICard
                          key={cm.id}
                          label={(cm.name || "").replace(/_/g, " ")}
                          value={displayMetrics[cm.name] || 0}
                          icon={<Target className="w-4 h-4 text-primary" />}
                          target={cm.target * multiplier}
                          status={getKpiStatus(displayMetrics[cm.name] || 0, cm.target * multiplier)}
                        />
                      ))
                    }
                  </div>
              </div>

              {rep.role !== "probation" && effectiveRole === "service" && (
              <div>
                <h3 className="text-xs font-bold uppercase text-muted-foreground mb-3 flex items-center gap-2">
                  <Target className="w-4 h-4 text-primary" /> Service Metrics (Path C Components)
                </h3>
                  <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                    {[
                      { label: "Customer Saves", key: "customerSaves", icon: <ShieldCheck />, goal: 5 },
                      { label: "Renewal Reviews", key: "renewalReviews", icon: <RefreshCw />, goal: 2 },
                      { label: "Google Reviews", key: "googleReviews", icon: <Star /> },
                      { label: "Life Referrals", key: "lifeReferrals", icon: <Heart /> },
                      { label: "Cancel Rewrites", key: "cancelRewritePolicies", icon: <RefreshCw className="text-rose-500" /> },
                    ].map((m) => (
                      <KPICard
                        key={m.key}
                        label={m.label}
                        value={(displayMetrics as any)[m.key] || 0}
                        icon={m.icon}
                        target={m.goal ? m.goal * multiplier : undefined}
                        status={(m.goal && (displayMetrics as any)[m.key] >= m.goal * multiplier) ? "elite" : "neutral"}
                      />
                    ))}
                    
                    {/* Outreach custom section metrics */}
                    {(customMetrics || [])
                      .filter(cm => cm && cm.name && isCustomVisible(cm) && cm.dashboardSection === "outreach")
                      .map(cm => (
                        <KPICard
                          key={cm.id}
                          label={(cm.name || "").replace(/_/g, " ")}
                          value={displayMetrics[cm.name] || 0}
                          icon={<Target className="w-4 h-4 text-primary" />}
                          target={cm.target * multiplier}
                          status={getKpiStatus(displayMetrics[cm.name] || 0, cm.target * multiplier)}
                        />
                      ))
                    }
                  </div>
              </div>
              )}
              {/* Final Custom Section if any metrics assigned here */}
              {(customMetrics || []).some(cm => cm && cm.name && !cm.isDeleted && cm.role === rep.role && cm.dashboardSection === "custom") && (
                <div className="mt-6 pt-6 border-t border-border">
                  <h3 className="text-xs font-bold uppercase text-muted-foreground mb-3 flex items-center gap-2">
                    <Target className="w-4 h-4 text-primary" /> Custom Metrics
                  </h3>
                  <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                    {(customMetrics || [])
                      .filter(cm => cm && cm.name && isCustomVisible(cm) && cm.dashboardSection === "custom")
                      .map(cm => (
                        <KPICard
                          key={cm.id}
                          label={(cm.name || "").replace(/_/g, " ")}
                          value={displayMetrics[cm.name] || 0}
                          icon={<Target className="w-4 h-4 text-primary" />}
                          target={cm.target * multiplier}
                          status={getKpiStatus(displayMetrics[cm.name] || 0, cm.target * multiplier)}
                        />
                      ))
                    }
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Daily Accountability - Viewing Mode only */}
          <Card className="border-primary/10 shadow-sm">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                Daily Accountability Highlights
              </CardTitle>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-5">
              <div>
                <p className="text-[10px] font-bold uppercase text-muted-foreground mb-1">Day's Highlights & Service Time</p>
                <div className={`text-sm border-l-2 border-green-500/50 pl-3 py-0.5 whitespace-pre-wrap`}>
                  {today.serviceTime && (
                    <Badge variant="outline" className="mb-2 block w-fit">Service Time: {today.serviceTime} mins</Badge>
                  )}
                  {today.daysHighlights
                    ? <em className="text-foreground not-italic">{today.daysHighlights}</em>
                    : <span className="text-muted-foreground italic text-xs">No highlights submitted.</span>
                  }
                </div>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-muted-foreground mb-1">Notes for Leadership</p>
                <div className={`text-sm border-l-2 border-primary/50 pl-3 py-0.5 whitespace-pre-wrap`}>
                  {today.notesForLeadership
                    ? <em className="text-foreground not-italic">{today.notesForLeadership}</em>
                    : <span className="text-muted-foreground italic text-xs">No notes for leadership submitted.</span>
                  }
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Client Activity Table */}
          <Card className="border-border shadow-sm">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                Recent Client Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recentLogs.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow className="border-border/50">
                      <TableHead>Client Name</TableHead>
                      <TableHead>Lead Source</TableHead>
                      <TableHead>Auto Limits</TableHead>
                      <TableHead>Outcome</TableHead>
                      <TableHead>Lines of Business</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentLogs.map((log) => (
                      <TableRow key={log.id} className="border-border/50">
                        <TableCell className="font-medium text-primary">{log.clientName}</TableCell>
                        <TableCell className="text-xs">{log.leadSource || <span className="text-muted-foreground">—</span>}</TableCell>
                        <TableCell>
                          {log.linesOfBusiness.includes("Auto") && log.autoLimits
                            ? <Badge variant="outline" className="text-xs">{log.autoLimits}</Badge>
                            : <span className="text-muted-foreground">—</span>}
                        </TableCell>
                        <TableCell>
                          {log.dispositionType === "Presented Outcome"
                            ? <Badge variant="outline" className={`${log.presentedOutcomeStatus?.includes("Sold") ? "bg-green-500/10 text-green-500 border-green-500/20" : ""}`}>{log.presentedOutcomeStatus}</Badge>
                            : <span className="text-muted-foreground">{log.dispositionType}</span>}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {log.linesOfBusiness.length > 0
                              ? log.linesOfBusiness.map(lob => <Badge key={lob} variant="secondary" className="text-xs bg-muted/50 hover:bg-muted">{lob}</Badge>)
                              : <span className="text-muted-foreground">-</span>}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center text-sm text-muted-foreground py-6 italic border rounded-lg border-dashed">
                  No recent activity logged. Use "Log Activity" to start tracking.
                </div>
              )}
            </CardContent>
          </Card>



          {/* Weekly Trends & Contacts */}
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <WeeklyChart weekData={perf.weekMetrics} role={rep.role} />
            </div>
            <div>
              <ContactsList 
                contacts={displayContacts.slice(0, 3)} 
                label="Recent Customers" 
                onDelete={handleDeleteContact} 
                onDateChange={handleDateChange} 
                onStatusChange={handleStatusChange}
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="daily-kpi" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="space-y-6">
            {(() => {
              const dateStr = selectedDashboardDate || new Date().toISOString().split('T')[0];
              
              if (viewMode === 'daily') {
                const isGreen = isDayGreen(today, rep.role, rep.team);
                
                return (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <Card className={`lg:col-span-2 border-none shadow-md overflow-hidden ${isGreen ? 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white' : 'bg-gradient-to-r from-rose-600 to-orange-500 text-white'}`}>
                      <CardContent className="p-6 flex items-center justify-between">
                        <div className="space-y-2">
                          <span className="text-xs uppercase font-extrabold tracking-widest bg-white/20 px-2.5 py-1 rounded-full">
                            Daily Target Status
                          </span>
                          <h2 className="text-2xl font-black">
                            {isGreen ? "Green Day Achieved!" : "Needs Focus Today"}
                          </h2>
                          <p className="text-white/80 text-sm max-w-md">
                            {isGreen 
                              ? "Excellent work! You have met the daily performance requirements for your role."
                              : "You have not met the daily green KPI threshold yet. Keep pushing!"}
                          </p>
                        </div>
                        <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center border border-white/20 shrink-0">
                          {isGreen ? <Trophy className="w-8 h-8 text-yellow-300" /> : <AlertCircle className="w-8 h-8 text-white" />}
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-card border-border shadow-sm flex flex-col justify-between">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-bold uppercase text-muted-foreground tracking-wider">
                          Green KPI Rules
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="text-xs leading-relaxed space-y-2">
                        {effectiveRole === 'sales' ? (
                          <>
                            <p className="font-bold text-foreground">Sales criteria to be GREEN:</p>
                            <ul className="list-disc pl-4 space-y-1 text-muted-foreground">
                              <li>Sell <span className="font-bold text-foreground">2 Items</span> daily</li>
                              <li className="text-[10px] uppercase font-bold text-muted-foreground/60 list-none my-1">OR</li>
                              <li>Submit <span className="font-bold text-foreground">8 Quotes</span> <span className="italic font-bold">AND</span> hit <span className="font-bold text-foreground">150 Dials</span> <span className="italic font-bold">AND</span> log <span className="font-bold text-foreground">210 min Talk Time</span></li>
                            </ul>
                          </>
                        ) : (
                          <>
                            <p className="font-bold text-foreground">CX-Pro criteria to be GREEN:</p>
                            <p className="text-muted-foreground">Must meet at least <span className="font-bold text-foreground">3 of the 4</span> daily benchmarks:</p>
                            <ul className="list-disc pl-4 space-y-1 text-muted-foreground">
                              <li>Talk Time &ge; 210 mins</li>
                              <li>Total Calls &ge; 30</li>
                              <li>Emails/Texts &ge; 10</li>
                              <li>Pivots &ge; 2</li>
                            </ul>
                          </>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                );
              } else {
                const logs = repAccountability;
                const status = checkIncentiveStatus(logs, rep.role, rep.team, dateStr);
                
                return (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <Card className={`lg:col-span-2 border-none shadow-md overflow-hidden ${status.qualified || (viewMode === 'weekly' && status.percentage >= 80) ? 'bg-gradient-to-r from-emerald-600 to-teal-500 text-white' : 'bg-gradient-to-r from-amber-600 to-orange-500 text-white'}`}>
                      <CardContent className="p-6 flex items-center justify-between">
                        <div className="space-y-2">
                          <span className="text-xs uppercase font-extrabold tracking-widest bg-white/20 px-2.5 py-1 rounded-full">
                            {viewMode === 'weekly' ? 'Weekly Status' : 'Monthly Incentive Status'}
                          </span>
                          <h2 className="text-2xl font-black">
                            {status.percentage}% Green Days
                          </h2>
                          <p className="text-white/80 text-sm max-w-md">
                            {effectiveRole === 'service' 
                              ? `You have achieved ${status.greenDays} green days out of ${status.totalWorkingDays} working days this month. Need 85% for incentive.`
                              : `You have achieved ${status.greenDays} green days out of ${status.totalWorkingDays} working days in this period.`}
                          </p>
                        </div>
                        <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center border border-white/20 shrink-0">
                          {status.qualified ? <Trophy className="w-8 h-8 text-yellow-300" /> : <Clock className="w-8 h-8 text-white" />}
                        </div>
                      </CardContent>
                    </Card>

                    {effectiveRole === 'service' && viewMode === 'monthly' && (
                      <Card className="bg-card border-border shadow-sm flex flex-col justify-center p-6 text-center">
                        <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-2">Monthly Incentive</h3>
                        <div className={`text-xl font-black ${status.qualified ? 'text-green-600' : 'text-amber-500'}`}>
                          {status.qualified ? 'QUALIFIED 🎉' : 'NOT QUALIFIED'}
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">
                          CX-Pro agents must maintain at least 85% green days.
                        </p>
                      </Card>
                    )}
                  </div>
                );
              }
            })()}

            {viewMode === 'daily' ? (
              <Card className="bg-card border-border shadow-sm">
                <CardHeader>
                  <CardTitle className="text-base font-bold">Daily KPI Checklist</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {(() => {
                      const countInfo = getGreenMetricsCount(today, rep.role, rep.team);
                      return countInfo.list.map(kpi => (
                        <div key={kpi.label} className="p-4 rounded-xl border border-border bg-muted/30 flex flex-col justify-between">
                          <div>
                            <p className="text-xs text-muted-foreground font-semibold uppercase">{kpi.label}</p>
                            <p className="text-2xl font-bold mt-1">{kpi.val} <span className="text-xs text-muted-foreground font-normal">/ {kpi.target}</span></p>
                          </div>
                          <div className="flex items-center gap-2 mt-4">
                            {kpi.met ? (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full border border-green-200">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> Met Target
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground bg-muted px-2 py-0.5 rounded-full border border-border">
                                <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40"></span> Not Met
                              </span>
                            )}
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="bg-card border-border shadow-sm">
                <CardHeader>
                  <CardTitle className="text-base font-bold">
                    {viewMode === 'weekly' ? 'Weekly Days Breakdown' : 'Monthly Days Breakdown'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Day</TableHead>
                          <TableHead>Status</TableHead>
                          {effectiveRole === 'sales' ? (
                            <>
                              <TableHead>Items</TableHead>
                              <TableHead>Quotes</TableHead>
                              <TableHead>Talk Time (Min)</TableHead>
                              <TableHead>Dials</TableHead>
                            </>
                          ) : (
                            <>
                              <TableHead>Talk Time (Min)</TableHead>
                              <TableHead>Total Calls</TableHead>
                              <TableHead>Emails/Texts</TableHead>
                              <TableHead>Pivots</TableHead>
                            </>
                          )}
                          <TableHead>Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(() => {
                          const dateStr = selectedDashboardDate || new Date().toISOString().split('T')[0];
                          const refDateObj = parseISO(dateStr);
                          
                          let daysList: string[] = [];
                          if (viewMode === 'weekly') {
                            const dayIndex = refDateObj.getDay();
                            const mondayOffset = dayIndex === 0 ? -6 : 1 - dayIndex;
                            const monday = addDays(refDateObj, mondayOffset);
                            daysList = [0, 1, 2, 3, 4].map(offset => addDays(monday, offset).toISOString().split('T')[0]);
                          } else {
                            const year = refDateObj.getFullYear();
                            const month = refDateObj.getMonth();
                            const lastDay = new Date(year, month + 1, 0).getDate();
                            for (let d = 1; d <= lastDay; d++) {
                              const dObj = new Date(year, month, d);
                              if (dObj.getDay() !== 0 && dObj.getDay() !== 6) {
                                daysList.push(`${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
                              }
                            }
                          }
                          
                          return daysList.map(dStr => {
                            const dayMetric = repAccountability.find((m: any) => m.date === dStr) || { date: dStr };
                            const isGreen = isDayGreen(dayMetric, rep.role, rep.team);
                            const hasLogged = !!dayMetric.submittedAt || (dayMetric.dials !== undefined);
                            
                            let displayDate = dStr;
                            try {
                              displayDate = format(parseISO(dStr), "EEEE, MMM d");
                            } catch {}
                            
                            const items = dayMetric.binds || 0;
                            const quotes = dayMetric.quotes || 0;
                            const dials = dayMetric.dials || 0;
                            const talk = dayMetric.talkTimeMinutes || 0;
                            const emails = dayMetric.emailsResolved || 0;
                            const pivots = dayMetric.proactiveReferrals || 0;

                            return (
                              <TableRow key={dStr} className={dStr === dateStr ? "bg-primary/5 font-semibold" : ""}>
                                <TableCell>{displayDate}</TableCell>
                                <TableCell>
                                  {!hasLogged ? (
                                    <span className="text-xs text-muted-foreground/60 italic">No logs submitted</span>
                                  ) : isGreen ? (
                                    <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full border border-green-200">Green</span>
                                  ) : (
                                    <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">Red</span>
                                  )}
                                </TableCell>
                                {effectiveRole === 'sales' ? (
                                  <>
                                    <TableCell>{hasLogged ? items : '-'}</TableCell>
                                    <TableCell>{hasLogged ? quotes : '-'}</TableCell>
                                    <TableCell>{hasLogged ? talk : '-'}</TableCell>
                                    <TableCell>{hasLogged ? dials : '-'}</TableCell>
                                  </>
                                ) : (
                                  <>
                                    <TableCell>{hasLogged ? talk : '-'}</TableCell>
                                    <TableCell>{hasLogged ? dials : '-'}</TableCell>
                                    <TableCell>{hasLogged ? emails : '-'}</TableCell>
                                    <TableCell>{hasLogged ? pivots : '-'}</TableCell>
                                  </>
                                )}
                                <TableCell>
                                  <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    className="h-7 text-xs font-bold text-primary"
                                    onClick={() => onDateChange && onDateChange(dStr)}
                                  >
                                    Inspect Day
                                  </Button>
                                </TableCell>
                              </TableRow>
                            );
                          });
                        })()}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="contacts" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Card className="bg-card border-border shadow-sm">
            <CardHeader className="pb-0 flex flex-row items-center justify-between">
              <CardTitle className="text-lg">All Customers</CardTitle>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 text-xs gap-1.5 font-bold text-primary border-primary/30 hover:bg-primary/10"
                  onClick={() => {
                    const headers = ["Client Name","Status","Lead Source","Date","Premium","Notes"];
                    const rows = displayContacts.map(c => [
                      `"${c.clientName}"`, c.status, c.leadSource || "", c.date || "",
                      c.premium || 0, `"${(c.notes || "").replace(/"/g, '""')}"`
                    ].join(","));
                    const csv = [headers.join(","), ...rows].join("\n");
                    const blob = new Blob([csv], { type: "text/csv" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `${rep.name.replace(/\s+/g, "_")}_customers_${new Date().toISOString().split("T")[0]}.csv`;
                    a.click();
                    URL.revokeObjectURL(url);
                    toast.success("Customers exported!");
                  }}
                >
                  <Download className="w-3 h-3" /> Export Customers
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => importCustomersInputRef.current?.click()}
                  className="h-8 text-xs gap-1.5 font-bold bg-primary/5 border-primary/20 hover:bg-primary/10 text-primary"
                >
                  <Upload className="w-3 h-3" /> Import Customers
                </Button>
                <input
                  type="file"
                  ref={importCustomersInputRef}
                  className="hidden"
                  accept=".csv"
                  onChange={handleImportCSV}
                />
                <Select value={contactFilterStatus} onValueChange={setContactFilterStatus}>
                  <SelectTrigger className="w-36 h-8 text-xs"><SelectValue placeholder="All Statuses" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="quoted">Quoted</SelectItem>
                    <SelectItem value="bound">Bound</SelectItem>
                    <SelectItem value="follow_up">Follow Up</SelectItem>
                    <SelectItem value="lost">Lost</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <ContactsList 
                contacts={displayContacts} 
                hideHeader 
                onDelete={handleDeleteContact} 
                onDateChange={handleDateChange} 
                onStatusChange={handleStatusChange}
                filterStatus={contactFilterStatus}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="referrals" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Card className="bg-card border-none shadow-xl overflow-hidden">
            <CardHeader className="pb-6 border-b bg-muted/5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-2">
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-black uppercase text-muted-foreground ml-1">Search Referral</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input 
                      placeholder="Filter by name..." 
                      className="pl-9 bg-background border-muted h-10 focus:ring-primary/20"
                      value={refSearch}
                      onChange={e => setRefSearch(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-black uppercase text-muted-foreground ml-1">Referred By</Label>
                  <Select value={refByAgent} onValueChange={setRefByAgent}>
                    <SelectTrigger className="bg-background border-muted h-10">
                      <SelectValue placeholder="All Agents" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Agents</SelectItem>
                      {reps.map(r => (
                        <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-black uppercase text-muted-foreground ml-1">Date</Label>
                  <div className="relative">
                    <Input 
                      type="date" 
                      className="bg-background border-muted h-10 pr-10"
                      value={refDate}
                      onChange={e => setRefDate(e.target.value)}
                    />
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-4">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <PhoneCall className="w-4 h-4 text-primary" />
                </div>
                <CardTitle className="text-xl font-bold">Client Referrals</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                {(() => {
                  const allLogs = Object.values(clientActivityLogsMap).flat();
                  const referralLogs = allLogs.filter(log => 
                    log.leadSource === "Client Referral" || log.referredByAgentId
                  ).filter(log => {
                    const matchesSearch = log.clientName.toLowerCase().includes(refSearch.toLowerCase());
                    const matchesAgent = refByAgent === "all" || log.referredByAgentId === refByAgent;
                    const matchesDate = !refDate || log.date === refDate;
                    return matchesSearch && matchesAgent && matchesDate;
                  }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

                  if (referralLogs.length === 0) {
                    return (
                      <div className="text-center py-12 border-2 border-dashed rounded-xl bg-muted/5">
                        <Users className="w-12 h-12 text-muted-foreground/20 mx-auto mb-3" />
                        <p className="text-muted-foreground font-medium">No client referrals found matching your filters.</p>
                      </div>
                    );
                  }

                  return referralLogs.map(log => {
                    const referrer = useAppStore.getState().reps.find(r => r.id === log.referredByAgentId);
                    return (
                      <div key={log.id} className="flex flex-col md:flex-row md:items-center justify-between p-5 bg-card border rounded-xl hover:shadow-md transition-all group border-muted/60">
                        <div className="space-y-1 mb-4 md:mb-0">
                          <div className="flex items-center gap-3">
                            <h4 className="text-lg font-bold tracking-tight">{log.clientName}</h4>
                            {referrer && (
                              <Badge variant="secondary" className="bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-100 text-[10px] font-bold px-2 py-0">
                                Ref by: {referrer.name}
                              </Badge>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                            <span className="font-medium">Client Referral</span>
                            <span className="flex items-center gap-1">
                              <Phone className="w-3 h-3" /> (555) 000-0000
                            </span>
                            <span className="text-muted-foreground/60">{log.clientName.toLowerCase().replace(/\s+/g, '.')}@example.com</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2 px-3 py-1.5 bg-muted/30 rounded-lg border border-muted text-xs font-semibold text-muted-foreground">
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date(log.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <Select 
                              value={log.currentStatus || "quoted"} 
                              onValueChange={(val) => updateClientActivityLog(log.repId, log.id, { currentStatus: val })}
                            >
                              <SelectTrigger className="w-28 h-9 bg-amber-50 text-amber-700 border-amber-200 text-xs font-bold capitalize hover:bg-amber-100 transition-colors">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="quoted">Quoted</SelectItem>
                                <SelectItem value="bound">Bound</SelectItem>
                                <SelectItem value="follow_up">Follow Up</SelectItem>
                                <SelectItem value="lost">Lost</SelectItem>
                              </SelectContent>
                            </Select>

                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="w-9 h-9 text-rose-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                              onClick={() => {
                                if (confirm("Are you sure you want to delete this referral?")) {
                                  removeClientActivityLog(log.repId, log.id);
                                  toast.success("Referral removed");
                                }
                              }}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="leaderboard" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div 
            className="cursor-pointer"
            onClick={(e) => {
              const row = (e.target as HTMLElement).closest("[data-rep-id]");
              if (row && onSelectTeammate) onSelectTeammate(row.getAttribute("data-rep-id")!);
            }}
          >
            <Leaderboard 
              data={allPerfData?.filter(p => p.rep.role === rep.role) || []} 
              sortBy="score" 
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
