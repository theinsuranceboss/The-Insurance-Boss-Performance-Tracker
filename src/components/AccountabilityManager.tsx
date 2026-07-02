import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/useAppStore";
import type { Rep } from "@/lib/types";
import { CalendarDays, UserIcon, ChevronRight, ChevronLeft, Clock, Trash2 } from "lucide-react";
import { toast } from "sonner";

const ACCOUNTABILITY_FIELDS = [
  { key: "wentWell" as const, label: "What went well today?", borderColor: "border-primary/50" },
  { key: "struggled" as const, label: "What did you struggle with today?", borderColor: "border-[#45bce5]/60" },
  { key: "objection" as const, label: "Biggest objection faced", borderColor: "border-destructive/50" },
  { key: "handled" as const, label: "How did you handle it?", borderColor: "border-primary/40" },
  { key: "improveTomorrow" as const, label: "What will you improve tomorrow?", borderColor: "border-primary" },
];

function formatDateTime(iso?: string) {
  if (!iso) return null;
  const d = new Date(iso);
  return d.toLocaleString("en-US", {
    month: "short", day: "numeric", year: "numeric",
    hour: "numeric", minute: "2-digit", hour12: true,
  });
}

interface RepAnswerViewProps {
  rep: Rep;
  onBack: () => void;
}

function RepAnswerView({ rep, onBack }: RepAnswerViewProps) {
  const accountabilityLog = useAppStore((s) => s.accountabilityLog);
  const todayStr = new Date().toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState(todayStr);

  const repLog = (accountabilityLog || {})[rep.id] || [];
  const entry = repLog.find((e) => e.date === selectedDate);

  // Sorted dates with submissions for this rep
  const submittedDates = repLog
    .map((e) => e.date)
    .sort((a, b) => b.localeCompare(a)); // newest first

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Back + Title */}
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <div>
          <h3 className="font-black text-lg text-foreground">{rep.name}</h3>
          <p className="text-xs text-muted-foreground capitalize">{rep.role} Rep</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Badge variant="outline" className="text-xs hidden sm:inline-flex">
            {submittedDates.length} submission{submittedDates.length !== 1 ? "s" : ""}
          </Badge>
          <Button 
            variant="destructive" 
            size="sm" 
            className="flex items-center gap-1.5 h-8 font-semibold shadow-sm"
            onClick={() => {
              const confirmDel = window.confirm(`Are you sure you want to completely clear the data for ${rep.name}? This will move their data to the Recycle Bin.`);
              if (confirmDel) {
                useAppStore.getState().clearRepData(rep.id);
                toast.success(`${rep.name}'s data has been cleared and sent to the Recycle Bin.`);
                onBack();
              }
            }}
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear Data
          </Button>
        </div>
      </div>

      {/* Date Picker + Submission History  */}
      <Card className="border-primary/10">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground flex items-center gap-2">
            <CalendarDays className="w-4 h-4" /> Select Date
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-muted-foreground">Pick a Date</Label>
              <Input
                type="date"
                className="font-mono bg-background"
                value={selectedDate}
                max={todayStr}
                onChange={(e) => setSelectedDate(e.target.value || todayStr)}
              />
            </div>
            {submittedDates.length > 0 && (
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground">Jump to Submitted Date</Label>
                <div className="flex flex-wrap gap-1.5">
                  {submittedDates.slice(0, 7).map((d) => (
                    <button
                      key={d}
                      onClick={() => setSelectedDate(d)}
                      className={`px-2.5 py-1 rounded-md text-xs font-mono font-semibold border transition-colors ${
                        d === selectedDate
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-background border-border hover:border-primary/50 text-foreground"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Answers for selected date */}
      {entry ? (
        <Card className="border-primary/10 shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground">
                Accountability Answers — {entry.date}
              </CardTitle>
              {entry.submittedAt && (
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="w-3 h-3" />
                  {formatDateTime(entry.submittedAt)}
                </span>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Numeric summary strip */}
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3 p-3 bg-primary/5 border border-primary/15 rounded-lg">
              {[
                { label: "Dials", val: entry.dials },
                { label: "Contacts", val: entry.contacts },
                { label: "C-Rate", val: entry.dials > 0 ? `${((entry.contacts / entry.dials) * 100).toFixed(0)}%` : "—" },
                { label: "Quotes", val: entry.quotes },
                { label: "Binds", val: entry.binds },
                { label: "Premium", val: entry.premium > 0 ? `$${entry.premium.toLocaleString()}` : "—" },
              ].map((s) => (
                <div key={s.label} className="text-center">
                  <p className="text-xs text-muted-foreground mb-0.5">{s.label}</p>
                  <p className="font-mono font-black text-sm text-primary">{s.val}</p>
                </div>
              ))}
            </div>

            {/* Qualitative answers */}
            <div className="grid md:grid-cols-2 gap-5">
              {ACCOUNTABILITY_FIELDS.slice(0, 4).map((f) => (
                <div key={f.key}>
                  <p className="text-[10px] font-bold uppercase text-muted-foreground mb-1.5">{f.label}</p>
                  <p className={`text-sm border-l-2 ${f.borderColor} pl-3 py-1 whitespace-pre-wrap`}>
                    {entry[f.key]
                      ? <span className="text-foreground italic">{entry[f.key]}</span>
                      : <span className="text-muted-foreground text-xs not-italic">Not answered</span>
                    }
                  </p>
                </div>
              ))}
              <div className="md:col-span-2">
                <p className="text-[10px] font-bold uppercase text-muted-foreground mb-1.5">{ACCOUNTABILITY_FIELDS[4].label}</p>
                <p className={`text-sm border-l-2 ${ACCOUNTABILITY_FIELDS[4].borderColor} pl-3 py-1 whitespace-pre-wrap`}>
                  {entry.improveTomorrow
                    ? <span className="text-foreground italic">{entry.improveTomorrow}</span>
                    : <span className="text-muted-foreground text-xs not-italic">Not answered</span>
                  }
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-dashed border-border">
          <CardContent className="py-12 text-center">
            <CalendarDays className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
            <p className="font-semibold text-muted-foreground">No submission found for {selectedDate}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {submittedDates.length > 0
                ? `${rep.name} has submitted on: ${submittedDates.slice(0, 3).join(", ")}`
                : `${rep.name} hasn't submitted any accountability reports yet.`}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

interface AccountabilityManagerProps {
  reps: import("@/lib/types").Rep[];
}

export function AccountabilityManager({ reps }: AccountabilityManagerProps) {
  const accountabilityLog = useAppStore((s) => s.accountabilityLog);
  const [selectedRep, setSelectedRep] = useState<Rep | null>(null);
  const todayStr = new Date().toISOString().split("T")[0];

  if (selectedRep) {
    return <RepAnswerView rep={selectedRep} onBack={() => setSelectedRep(null)} />;
  }

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      <div className="mb-4">
        <h2 className="text-lg font-black text-foreground">Daily Accountability Management</h2>
        <p className="text-sm text-muted-foreground">Click a rep to view their accountability submissions by date.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {reps.map((rep) => {
          const repLog = (accountabilityLog || {})[rep.id] || [];
          const todayEntry = repLog.find((e) => e.date === todayStr);
          const totalSubmissions = repLog.length;
          const latestDate = repLog.length > 0
            ? repLog.sort((a, b) => b.date.localeCompare(a.date))[0].date
            : null;

          return (
            <button
              key={rep.id}
              onClick={() => setSelectedRep(rep)}
              className="flex items-center gap-4 p-5 rounded-xl bg-card border border-border text-left hover:border-primary/40 hover:shadow-md transition-all group"
            >
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <UserIcon className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-foreground group-hover:text-primary transition-colors">{rep.name}</p>
                <p className="text-xs text-muted-foreground capitalize mb-1.5">{rep.role} Rep</p>
                <div className="flex items-center gap-2 flex-wrap">
                  {todayEntry ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: "#48bee5" }}>
                      ✓ Submitted today
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-destructive/10 text-destructive border border-destructive/20">
                      Not submitted today
                    </span>
                  )}
                  {totalSubmissions > 0 && (
                    <span className="text-xs text-muted-foreground">{totalSubmissions} total</span>
                  )}
                </div>
                {latestDate && (
                  <p className="text-xs text-muted-foreground mt-0.5">Last: {latestDate}</p>
                )}
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
