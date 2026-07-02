import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useAppStore } from "@/lib/useAppStore";
import { toast } from "sonner";
import { ClientActivityLog } from "@/lib/types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Plus } from "lucide-react";

export function ClientActivityLogForm({ repId }: { repId: string }) {
  const [open, setOpen] = useState(false);
  const rep = useAppStore(state => state.reps.find(r => r.id === repId));
  const reps = useAppStore(state => state.reps);
  const addClientActivityLog = useAppStore(state => state.addClientActivityLog);

  const logCustomerConfig = useAppStore(state => state.logCustomerConfig);

  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [leadSource, setLeadSource] = useState<string>("");
  const [priorCarrier, setPriorCarrier] = useState("");
  const [disposition, setDisposition] = useState<string>("");
  const [outcome, setOutcome] = useState<string>("");
  const [notPresentedOutcome, setNotPresentedOutcome] = useState<string>("");
  const [lobs, setLobs] = useState<string[]>([]);
  const [autoLimits, setAutoLimits] = useState<string>("");
  const [referredByAgentId, setReferredByAgentId] = useState<string>("");

  if (!rep) return null;

  const leadSources = logCustomerConfig.leadSources;
  const dispositionTypes = logCustomerConfig.dispositionTypes;
  const presentedOutcomes = logCustomerConfig.presentedOutcomes;
  const notPresentedOutcomes = logCustomerConfig.notPresentedOutcomes;
  const linesOfBusiness = logCustomerConfig.linesOfBusiness;
  const allAutoLimits = logCustomerConfig.autoLimits;

  const toggleLob = (lob: string) => {
    setLobs(prev => prev.includes(lob) ? prev.filter(l => l !== lob) : [...prev, lob]);
  };

  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !leadSource || !disposition) {
      toast.error("Please fill out all required fields.");
      return;
    }
    if (disposition === "Presented Outcome" && !outcome) {
      toast.error("Please select a Presented Outcome.");
      return;
    }
    if (disposition === "Not Presented Outcome" && !notPresentedOutcome) {
      toast.error("Please select a Not Presented Outcome.");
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
      notPresentedOutcomeStatus: disposition === "Not Presented Outcome" ? notPresentedOutcome : undefined,
      linesOfBusiness: lobs,
      autoLimits: lobs.includes("Auto") ? (autoLimits || undefined) : undefined,
      priorCarrier,
      phone: clientPhone,
      email: clientEmail,
      timestamp: new Date().toISOString(),
      currentStatus: outcome?.toLowerCase().includes("sold") ? "bound" : outcome?.toLowerCase().includes("quoted") ? "quoted" : disposition.toLowerCase().includes("fu") ? "follow_up" : "quoted",
      referredByAgentId: leadSource === "Client Referral" ? referredByAgentId : undefined
    };

    setIsSaving(true);
    try {
      await toast.promise(
        Promise.resolve(addClientActivityLog(log)),
        {
          loading: 'Saving to cloud database...',
          success: 'Customer activity saved successfully!',
          error: (err) => `Failed to save: ${err.message || 'Unknown error'}`
        }
      );
      
      // Reset and close
      setClientName(""); setClientPhone(""); setClientEmail(""); setLeadSource(""); setPriorCarrier(""); setDisposition(""); setOutcome(""); setNotPresentedOutcome(""); setLobs([]); setAutoLimits(""); setReferredByAgentId("");
      setOpen(false);
    } catch (error) {
      console.error("Save error:", error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-sm">
          <Plus className="w-4 h-4 mr-2" /> Log Customer
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="flex flex-col w-full sm:max-w-md h-full">
        <SheetHeader className="pb-4 border-b">
          <SheetTitle>Log new Customers</SheetTitle>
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
                <div className="space-y-2">
                  <Label>Phone Number</Label>
                  <Input placeholder="(555) 000-0000" value={clientPhone} onChange={e => setClientPhone(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input type="email" placeholder="john@example.com" value={clientEmail} onChange={e => setClientEmail(e.target.value)} />
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t">
                <h3 className="font-semibold text-primary uppercase tracking-wider text-xs">Lead Details</h3>
                <div className="space-y-2">
                  <Label>Lead Source <span className="text-destructive">*</span></Label>
                  <Select value={leadSource} onValueChange={(v) => setLeadSource(v)}>
                    <SelectTrigger><SelectValue placeholder="Select Lead Source" /></SelectTrigger>
                    <SelectContent>
                      {leadSources.map(ls => <SelectItem key={ls} value={ls}>{ls}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>

                {leadSource === "Client Referral" && (
                  <div className="space-y-2 pt-2 animate-in fade-in slide-in-from-top-2">
                    <Label>Referred By Agent <span className="text-destructive">*</span></Label>
                    <Select value={referredByAgentId} onValueChange={(v) => setReferredByAgentId(v)}>
                      <SelectTrigger><SelectValue placeholder="Select Referring Agent" /></SelectTrigger>
                      <SelectContent>
                        {reps.map(r => <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="space-y-2 pt-2">
                  <Label>Prior Carrier</Label>
                  <Input placeholder="e.g. Geico, Progressive" value={priorCarrier} onChange={e => setPriorCarrier(e.target.value)} />
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t">
                <h3 className="font-semibold text-primary uppercase tracking-wider text-xs">Outcome</h3>
                <div className="space-y-2">
                  <Label>Disposition Type <span className="text-destructive">*</span></Label>
                  <Select value={disposition} onValueChange={(v) => {
                    setDisposition(v);
                    if (v !== "Presented Outcome") setOutcome("");
                    if (v !== "Not Presented Outcome") setNotPresentedOutcome("");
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
                    <Select value={outcome} onValueChange={(v) => setOutcome(v)}>
                      <SelectTrigger><SelectValue placeholder="Select Outcome Status" /></SelectTrigger>
                      <SelectContent>
                        {presentedOutcomes.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {disposition === "Not Presented Outcome" && (
                  <div className="space-y-2 pt-2 animate-in fade-in slide-in-from-top-2">
                    <Label>Not Presented Outcome <span className="text-destructive">*</span></Label>
                    <Select value={notPresentedOutcome} onValueChange={(v) => setNotPresentedOutcome(v)}>
                      <SelectTrigger><SelectValue placeholder="Select Outcome Status" /></SelectTrigger>
                      <SelectContent>
                        {notPresentedOutcomes.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>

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
                    <Select value={autoLimits} onValueChange={(v) => setAutoLimits(v)}>
                      <SelectTrigger><SelectValue placeholder="Select Auto Limits" /></SelectTrigger>
                      <SelectContent>
                        {allAutoLimits.map(al => <SelectItem key={al} value={al}>{al}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            </div>
          </ScrollArea>
          
          <div className="pt-4 border-t mt-auto">
            <Button type="submit" disabled={isSaving} className="w-full font-bold">
              {isSaving ? "Saving..." : "Save Customer Activity"}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
