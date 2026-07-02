import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAppStore } from "@/lib/useAppStore";
import type { LeadSource, SalesCustomerEntry } from "@/lib/types";

interface AddCustomerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  repId: string;
  defaultLeadSource?: LeadSource;
  onSubmit: (entry: SalesCustomerEntry) => void;
  date: string;
}

export function AddCustomerModal({
  open,
  onOpenChange,
  repId,
  defaultLeadSource = "Call In",
  onSubmit,
  date
}: AddCustomerModalProps) {
  const reps = useAppStore(state => state.reps);
  const rep = reps.find(r => r.id === repId);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [leadSource, setLeadSource] = useState<LeadSource>(defaultLeadSource);
  const [referredBy, setReferredBy] = useState("");
  const [otherReferralSource, setOtherReferralSource] = useState("");
  const [priorCarrier, setPriorCarrier] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const entry: SalesCustomerEntry = {
      id: `manual-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      repId,
      date,
      clientName: name,
      email,
      phone,
      leadSource,
      priorCarrier,
      referredBy: leadSource === "Client Referral" ? (referredBy === "Other" ? otherReferralSource : referredBy) : undefined,
      status: "quoted",
      linesOfBusiness: ["Auto"],
      premium: 0,
      timestamp: new Date().toISOString(),
    };

    onSubmit(entry);
    onOpenChange(false);
    // Reset fields
    setName("");
    setEmail("");
    setPhone("");
    setPriorCarrier("");
    setLeadSource(defaultLeadSource);
    setReferredBy("");
    setOtherReferralSource("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-background border-border shadow-lg sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Customer</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="col-span-3 bg-background border-border focus-visible:ring-primary"
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="email" className="text-right">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="col-span-3 bg-background border-border focus-visible:ring-primary"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="phone" className="text-right">Phone</Label>
              <Input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="col-span-3 bg-background border-border focus-visible:ring-primary"
              />
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="source" className="text-right">Source</Label>
              <Select value={leadSource} onValueChange={(v) => setLeadSource(v as LeadSource)}>
                <SelectTrigger className="col-span-3 bg-background border-border focus-visible:ring-primary">
                  <SelectValue placeholder="Select source" />
                </SelectTrigger>
                <SelectContent>
                  {rep?.role === "sales" ? (
                    <>
                      <SelectItem value="Avenge Digital">Avenge Digital</SelectItem>
                      <SelectItem value="Call In">Call In</SelectItem>
                      <SelectItem value="Client Referral">Client Referral</SelectItem>
                      <SelectItem value="Connect Auto/Home">Connect Auto/Home</SelectItem>
                      <SelectItem value="Cross Sell">Cross Sell</SelectItem>
                      <SelectItem value="Everquote Auto/Home">Everquote Auto/Home</SelectItem>
                      <SelectItem value="Facebook">Facebook</SelectItem>
                      <SelectItem value="Google Search">Google Search</SelectItem>
                      <SelectItem value="Mailer">Mailer</SelectItem>
                      <SelectItem value="NCC Auto/Home">NCC Auto/Home</SelectItem>
                      <SelectItem value="Referral at Service">Referral at Service</SelectItem>
                      <SelectItem value="Rewrite">Rewrite</SelectItem>
                      <SelectItem value="SF Auto/Home">SF Auto/Home</SelectItem>
                      <SelectItem value="Website">Website</SelectItem>
                      <SelectItem value="Winback">Winback</SelectItem>
                      <SelectItem value="Media Alpha">Media Alpha</SelectItem>
                      <SelectItem value="Quin Street">Quin Street</SelectItem>
                    </>
                  ) : (
                    <>
                      <SelectItem value="Call In">Call In</SelectItem>
                      <SelectItem value="Client Referral">Client Referral</SelectItem>
                      <SelectItem value="Facebook">Facebook</SelectItem>
                      <SelectItem value="Google Search">Google Search</SelectItem>
                      <SelectItem value="Mailer">Mailer</SelectItem>
                      <SelectItem value="Rewrite">Rewrite</SelectItem>
                      <SelectItem value="Website">Website</SelectItem>
                      <SelectItem value="Winback">Winback</SelectItem>
                      <SelectItem value="referral at service inbound">Referral at Service Inbound</SelectItem>
                      <SelectItem value="referral at service outbound">Referral at Service Outbound</SelectItem>
                    </>
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="priorCarrier" className="text-right">Prior Carrier</Label>
              <Input
                id="priorCarrier"
                placeholder="Geico, Progressive, etc."
                value={priorCarrier}
                onChange={(e) => setPriorCarrier(e.target.value)}
                className="col-span-3 bg-background border-border focus-visible:ring-primary"
              />
            </div>

            {leadSource === "Client Referral" && (
              <>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="referredBy" className="text-right">Referred By</Label>
                  <Select value={referredBy} onValueChange={setReferredBy}>
                    <SelectTrigger className="col-span-3 bg-background border-border focus-visible:ring-primary">
                      <SelectValue placeholder="Select Agent" />
                    </SelectTrigger>
                    <SelectContent>
                      {reps.map((r) => (
                        <SelectItem key={r.id} value={r.name}>{r.name}</SelectItem>
                      ))}
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {referredBy === "Other" && (
                  <div className="grid grid-cols-4 items-center gap-4 animate-in fade-in slide-in-from-top-2">
                    <Label htmlFor="otherSource" className="text-right">Source Detail</Label>
                    <Input
                      id="otherSource"
                      placeholder="Specify source"
                      value={otherReferralSource}
                      onChange={(e) => setOtherReferralSource(e.target.value)}
                      className="col-span-3 bg-background border-border focus-visible:ring-primary"
                      required
                    />
                  </div>
                )}
              </>
            )}
          </div>
          <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90 mt-4 font-bold shadow-lg">
            Create Customer
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
