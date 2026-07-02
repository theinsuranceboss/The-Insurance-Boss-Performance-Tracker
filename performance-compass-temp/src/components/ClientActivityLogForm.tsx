import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useAppStore } from "@/lib/useAppStore";
import { toast } from "sonner";
import { ClientActivityLog, LeadSource, DispositionType, PresentedOutcomeStatus, LineOfBusiness, AutoLimits } from "@/lib/types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Plus } from "lucide-react";

export function ClientActivityLogForm({ repId }: { repId: string }) {
  const [open, setOpen] = useState(false);
  const rep = useAppStore(state => state.reps.find(r => r.id === repId));
  const addClientActivityLog = useAppStore(state => state.addClientActivityLog);

  const [clientName, setClientName] = useState("");
  const [leadSource, setLeadSource] = useState<LeadSource | "">("");
  const [disposition, setDisposition] = useState<DispositionType | "">("");
  const [outcome, setOutcome] = useState<PresentedOutcomeStatus | "">("");
  const [lobs, setLobs] = useState<LineOfBusiness[]>([]);
  const [autoLimits, setAutoLimits] = useState<AutoLimits | "">("");

  if (!rep) return null;

  const leadSources: LeadSource[] = [
    "Avenge Digital", "Call In", "Client Referral", "Connect Auto/Home", "Cross Sell",
    "Everquote Auto/Home", "Facebook", "Google Search", "Mailer", "NCC Auto/Home",
    "Referral at Service", "Rewrite", "SF Auto/Home", "Website", "Winback", "Media Alpha", "Quin Street"
  ];
  
  const dispositionTypes: DispositionType[] = ["Presented Outcome", "Not Presented Outcome", "FU Sold"];
  const presentedOutcomes: PresentedOutcomeStatus[] = ["Sold - FCC", "Sold - FU Close", "FU Appt Scheduled", "Quoted Status"];
  const linesOfBusiness: LineOfBusiness[] = ["Auto", "Home/Condo", "Renters", "PUP", "Flood", "Landlord", "Motorcycle", "RV/ORV", "Boat", "Life Referral", "Ivantage"];
  const allAutoLimits: AutoLimits[] = ["N/A", "15/30", "25/50", "50/100", "100/300", "250/500"];

  const toggleLob = (lob: LineOfBusiness) => {
    setLobs(prev => prev.includes(lob) ? prev.filter(l => l !== lob) : [...prev, lob]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !leadSource || !disposition) {
      toast.error("Please fill out all required fields.");
      return;
    }
    if (disposition === "Presented Outcome" && !outcome) {
      toast.error("Please select a Presented Outcome.");
      return;
    }

    const log: ClientActivityLog = {
      id: `cal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      repId,
      date: new Date().toISOString().split("T")[0],
      clientName,
      leadSource,
      dispositionType: disposition,
      presentedOutcomeStatus: disposition === "Presented Outcome" ? outcome : undefined,
      linesOfBusiness: lobs,
      autoLimits: lobs.includes("Auto") ? (autoLimits || undefined) : undefined,
      timestamp: new Date().toISOString()
    };

    addClientActivityLog(log);
    toast.success("Activity logged successfully!");
    
    // Reset and close
    setClientName(""); setLeadSource(""); setDisposition(""); setOutcome(""); setLobs([]); setAutoLimits("");
    setOpen(false);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-sm">
          <Plus className="w-4 h-4 mr-2" /> Log Activity
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="flex flex-col w-full sm:max-w-md h-full">
        <SheetHeader className="pb-4 border-b">
          <SheetTitle>Log Client Activity</SheetTitle>
          <SheetDescription>
            Record your daily sales activity. This will automatically update your dashboard metrics.
          </SheetDescription>
        </SheetHeader>
        
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden mt-4">
          <ScrollArea className="flex-1 pr-4 -mr-4">
            <div className="space-y-6 pb-6 pr-4">
              
              <div className="space-y-4">
                <h3 className="font-semibold text-primary uppercase tracking-wider text-xs">Basic Info</h3>
                <div className="space-y-2">
                  <Label>Rep Name</Label>
                  <Input readOnly disabled value={rep.name} className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input readOnly disabled value={new Date().toLocaleDateString()} className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label>Client Name <span className="text-destructive">*</span></Label>
                  <Input placeholder="John Doe" value={clientName} onChange={e => setClientName(e.target.value)} required />
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t">
                <h3 className="font-semibold text-primary uppercase tracking-wider text-xs">Lead Details</h3>
                <div className="space-y-2">
                  <Label>Lead Source <span className="text-destructive">*</span></Label>
                  <Select value={leadSource} onValueChange={(v) => setLeadSource(v as LeadSource)}>
                    <SelectTrigger><SelectValue placeholder="Select Lead Source" /></SelectTrigger>
                    <SelectContent>
                      {leadSources.map(ls => <SelectItem key={ls} value={ls}>{ls}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t">
                <h3 className="font-semibold text-primary uppercase tracking-wider text-xs">Outcome</h3>
                <div className="space-y-2">
                  <Label>Disposition Type <span className="text-destructive">*</span></Label>
                  <Select value={disposition} onValueChange={(v) => {
                    setDisposition(v as DispositionType);
                    if (v !== "Presented Outcome") setOutcome("");
                  }}>
                    <SelectTrigger><SelectValue placeholder="Select Disposition" /></SelectTrigger>
                    <SelectContent>
                      {dispositionTypes.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                {disposition === "Presented Outcome" && (
                  <div className="space-y-2 pt-2 animate-in fade-in slide-in-from-top-2">
                    <Label>Presented Outcome <span className="text-destructive">*</span></Label>
                    <Select value={outcome} onValueChange={(v) => setOutcome(v as PresentedOutcomeStatus)}>
                      <SelectTrigger><SelectValue placeholder="Select Outcome Status" /></SelectTrigger>
                      <SelectContent>
                        {presentedOutcomes.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>

              {(outcome === "Quoted Status" || outcome?.startsWith("Sold")) && (
                <div className="space-y-4 pt-4 border-t animate-in fade-in slide-in-from-top-2">
                  <h3 className="font-semibold text-primary uppercase tracking-wider text-xs">Product Details</h3>
                  <div className="space-y-3">
                    <Label className="block mb-2">Lines of Business</Label>
                    <div className="grid grid-cols-2 gap-3">
                      {linesOfBusiness.map(lob => (
                        <div key={lob} className="flex items-center space-x-2">
                          <Checkbox 
                            id={`lob-${lob}`} 
                            checked={lobs.includes(lob)} 
                            onCheckedChange={() => toggleLob(lob)} 
                          />
                          <Label htmlFor={`lob-${lob}`} className="text-sm font-normal cursor-pointer leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                            {lob}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {lobs.includes("Auto") && (
                    <div className="space-y-2 pt-3 animate-in fade-in slide-in-from-top-2">
                      <Label>Auto Limits</Label>
                      <Select value={autoLimits} onValueChange={(v) => setAutoLimits(v as AutoLimits)}>
                        <SelectTrigger><SelectValue placeholder="Select Auto Limits" /></SelectTrigger>
                        <SelectContent>
                          {allAutoLimits.map(al => <SelectItem key={al} value={al}>{al}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              )}
            </div>
          </ScrollArea>
          
          <div className="pt-4 border-t mt-auto">
            <Button type="submit" className="w-full font-bold">Submit Activity Log</Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
