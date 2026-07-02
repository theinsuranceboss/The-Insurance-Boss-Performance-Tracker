import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { Rep, DailyMetrics } from "@/lib/types";
import { calculateScore } from "@/lib/engine";
import { Checkbox } from "@/components/ui/checkbox";

interface DailyInputFormProps {
  reps: Rep[];
  submittedReps?: string[];
  onSubmit: (metrics: DailyMetrics) => void;
}

export function DailyInputForm({ reps, submittedReps = [], onSubmit }: DailyInputFormProps) {
  const [selectedRep, setSelectedRep] = useState<string>(reps.length === 1 ? reps[0].id : "");
  
  const [values, setValues] = useState({
    firstCallTime: "",
    lastCallTime: "",
    ricochetCalls: 0,
    ringCentralCalls: 0,
    ricochetTalkTime: 0,
    ringCentralTalkTime: 0,
    contacts: 0,
    telemarketerTransfers: 0,
    quotedHouseholds: 0,
    allstateLobQuoted: 0,
    ivantageLinesQuoted: 0,
    allstateItemsSold: 0,
    allstatePoliciesBound: 0,
    premium: 0,
    serviceTime: "0-30" as "0-30" | "31-60" | "60+",
    daysHighlights: "",
    notesForLeadership: "",
    // Service Score (Path C)
    proactiveReferrals: 0,
    customerSaves: 0,
    policyReviews: 0,
    renewalReviews: 0,
    // Incentive checkboxes
    googleReviewObtained: false,
    clientReferralReceived: false,
    lifeRetirementReferralMade: false,
  });

  const rep = reps.find((r) => r.id === selectedRep);

  const totalDials = Number(values.ricochetCalls) + Number(values.ringCentralCalls);
  const totalTalkTime = Number(values.ricochetTalkTime) + Number(values.ringCentralTalkTime);
  const totalQuotes = Number(values.allstateLobQuoted);
  // We use policies bound for binds in score calculation
  const totalBinds = Number(values.allstatePoliciesBound);

  const contactRate = totalDials > 0 ? ((values.contacts / totalDials) * 100).toFixed(1) : "0.0";
  const quoteToClose = totalQuotes > 0 ? ((totalBinds / totalQuotes) * 100).toFixed(1) : "0.0";
  const linesPerHh = values.quotedHouseholds > 0
    ? ((values.allstateLobQuoted + values.ivantageLinesQuoted) / values.quotedHouseholds).toFixed(1)
    : "—";

  const scorePreview = useMemo(() => {
    if (!rep) return null;
    const metricsMock = {
      ...values,
      dials: totalDials,
      talkTimeMinutes: totalTalkTime,
      quotes: totalQuotes,
      binds: totalBinds,
      leads: 0, endorsements: 0, retention: 0, crossSells: 0, appointments: 0, shows: 0, itemsPerPolicy: 0,
      saves: 0, transfers: values.telemarketerTransfers,
      id: "preview", repId: rep.id, date: "today", checkpoint: "eod" as const
    };
    return calculateScore(metricsMock, rep.role);
  }, [values, rep, totalDials, totalTalkTime, totalQuotes, totalBinds]);

  const isAlreadySubmitted = submittedReps.includes(selectedRep);

  const handleSubmit = () => {
    if (!rep) return;
    
    // Validate required fields based on generic roles
    if (totalDials === 0) return alert("Total Dials (Ricochet + RingCentral) must be greater than 0 if you worked today.");
    if (rep.role !== "telemarketer" && (totalQuotes === 0 && totalBinds > 0)) {
      return alert("You bounded policies but didn't log any quotes. Please log quotes.");
    }

    const metrics: DailyMetrics = {
      id: `${rep.id}-${Date.now()}`,
      repId: rep.id,
      date: new Date().toISOString().split("T")[0],
      checkpoint: "eod",
      
      // Map custom fields to internal fields
      dials: totalDials,
      talkTimeMinutes: totalTalkTime,
      quotes: totalQuotes,
      binds: totalBinds, // Score engine uses binds internally
      transfers: Number(values.telemarketerTransfers) || 0,
      contacts: Number(values.contacts) || 0,
      premium: Number(values.premium) || 0,

      // Retain custom fields
      firstCallTime: values.firstCallTime,
      lastCallTime: values.lastCallTime,
      ricochetCalls: Number(values.ricochetCalls) || 0,
      ricochetTalkTime: Number(values.ricochetTalkTime) || 0,
      ringCentralCalls: Number(values.ringCentralCalls) || 0,
      ringCentralTalkTime: Number(values.ringCentralTalkTime) || 0,
      telemarketerTransfers: Number(values.telemarketerTransfers) || 0,
      quotedHouseholds: Number(values.quotedHouseholds) || 0,
      allstateLobQuoted: Number(values.allstateLobQuoted) || 0,
      ivantageLinesQuoted: Number(values.ivantageLinesQuoted) || 0,
      allstateItemsSold: Number(values.allstateItemsSold) || 0,
      allstatePoliciesBound: Number(values.allstatePoliciesBound) || 0,
      serviceTime: values.serviceTime as any,
      daysHighlights: values.daysHighlights,
      notesForLeadership: values.notesForLeadership,
      proactiveReferrals: Number(values.proactiveReferrals) || 0,
      customerSaves: Number(values.customerSaves) || 0,
      policyReviews: Number(values.policyReviews) || 0,
      renewalReviews: Number(values.renewalReviews) || 0,
      googleReviewObtained: values.googleReviewObtained,
      clientReferralReceived: values.clientReferralReceived,
      lifeRetirementReferralMade: values.lifeRetirementReferralMade,
      submittedAt: new Date().toISOString(),

      // Boilerplate for empty fields
      saves: 0, leads: 0, endorsements: 0, retention: 0, crossSells: 0, appointments: 0, shows: 0, itemsPerPolicy: 0,
    };
    onSubmit(metrics);
    // Reset form
    setValues({
      firstCallTime: "", lastCallTime: "",
      ricochetCalls: 0, ringCentralCalls: 0,
      ricochetTalkTime: 0, ringCentralTalkTime: 0,
      contacts: 0, telemarketerTransfers: 0,
      quotedHouseholds: 0, allstateLobQuoted: 0, ivantageLinesQuoted: 0,
      allstateItemsSold: 0, allstatePoliciesBound: 0, premium: 0,
      serviceTime: "0-30", daysHighlights: "", notesForLeadership: "",
      proactiveReferrals: 0, customerSaves: 0, policyReviews: 0, renewalReviews: 0,
      googleReviewObtained: false, clientReferralReceived: false, lifeRetirementReferralMade: false,
    });
  };

  const setVal = (k: keyof typeof values, v: any) => setValues((prev) => ({ ...prev, [k]: v }));

  type NumericKey = { [K in keyof typeof values]: (typeof values)[K] extends number ? K : never }[keyof typeof values];

  const numField = (label: string, question: string, key: NumericKey) => (
    <div className="space-y-1">
      <Label className="text-sm font-semibold">{label}</Label>
      <p className="text-[10px] text-muted-foreground">{question}</p>
      <Input
        type="number"
        className="font-mono bg-background"
        value={values[key] as number}
        onChange={(e) => {
          const v = parseFloat(e.target.value);
          if (v < 0 || isNaN(v)) {
            setVal(key, e.target.value === "" ? 0 : 0);
          } else {
            setVal(key, v);
          }
        }}
        min="0"
      />
    </div>
  );

  return (
    <div className="space-y-4">
      {/* SECTION: BASIC INFO */}
      <Card className="border-border shadow-sm">
        <CardHeader className="bg-muted px-6 py-4 rounded-t-xl">
          <CardTitle className="text-md uppercase tracking-wider">Identity</CardTitle>
        </CardHeader>
        <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label className="text-sm font-semibold">Rep Name</Label>
            <Select value={selectedRep} onValueChange={setSelectedRep}>
              <SelectTrigger className="bg-background border-border"><SelectValue placeholder="Select rep" /></SelectTrigger>
              <SelectContent>
                {reps.map((r) => (
                  <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-semibold">Date</Label>
            <Input disabled value={new Date().toLocaleDateString()} className="bg-muted text-muted-foreground font-mono" />
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-semibold">First Call Time</Label>
            <Input type="time" value={values.firstCallTime} onChange={(e) => setVal("firstCallTime", e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-semibold">Last Call Time</Label>
            <Input type="time" value={values.lastCallTime} onChange={(e) => setVal("lastCallTime", e.target.value)} />
          </div>
          {isAlreadySubmitted && (
            <div className="md:col-span-2 mt-2 p-3 bg-destructive/10 text-destructive border border-destructive/20 rounded-md text-sm font-semibold">
              Warning: You have already submitted an End-of-Day report for today. Updating will override the previous entry.
            </div>
          )}
        </CardContent>
      </Card>

      <Accordion type="multiple" defaultValue={["activity", "production", "serviceMetrics", "service"]} className="space-y-4">
        {/* SECTION: CALL METRICS */}
        <AccordionItem value="activity" className="border rounded-xl bg-card shadow-sm overflow-hidden px-1">
          <AccordionTrigger className="px-5 py-4 hover:no-underline font-semibold text-md text-primary uppercase tracking-wider">Call Metrics</AccordionTrigger>
          <AccordionContent className="px-5 pb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {numField("Ricochet Calls", "Total items in ricochet.", "ricochetCalls")}
              {numField("RingCentral Calls", "Total calls manually made.", "ringCentralCalls")}
              {numField("Ricochet Talk Time", "Total talk time in mins.", "ricochetTalkTime")}
              {numField("RingCentral Talk Time", "Total talk time in mins.", "ringCentralTalkTime")}
              {numField("Contacts logged", "Required for score accuracy.", "contacts")}
              {numField("Telemarketer Transfers", "Transfers to you.", "telemarketerTransfers")}
              
              <div className="col-span-1 md:col-span-2 grid grid-cols-2 gap-4 mt-2">
                <div className="space-y-1 p-3 bg-muted rounded-md flex flex-col justify-center">
                  <Label className="text-sm font-semibold text-muted-foreground">Contact Rate</Label>
                  <p className="text-3xl font-mono font-bold text-primary">{contactRate}%</p>
                </div>
                <div className="space-y-1 p-3 bg-muted rounded-md flex flex-col justify-center">
                  <Label className="text-sm font-semibold text-muted-foreground">Total Dials</Label>
                  <p className="text-3xl font-mono font-bold text-primary">{totalDials}</p>
                </div>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* SECTION: PRODUCTION */}
        <AccordionItem value="production" className="border rounded-xl bg-card shadow-sm overflow-hidden px-1">
          <AccordionTrigger className="px-5 py-4 hover:no-underline font-semibold text-md text-primary uppercase tracking-wider">Production</AccordionTrigger>
          <AccordionContent className="px-5 pb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {numField("Quoted Households", "Household count.", "quotedHouseholds")}
              {numField("Allstate LOB Quoted", "Total policies quoted.", "allstateLobQuoted")}
              {numField("Ivantage Lines Quoted", "Total extra lines quoted.", "ivantageLinesQuoted")}
              {numField("Total Allstate Items Sold", "Total items wrapped up.", "allstateItemsSold")}
              {numField("Total Allstate Policies Bound", "Binds count.", "allstatePoliciesBound")}
              {numField("Total Premium ($)", "Total premium amount.", "premium")}

              {/* Live calculated metrics */}
              <div className="col-span-1 md:col-span-2 grid grid-cols-2 md:grid-cols-3 gap-4 mt-2">
                <div className="space-y-1 p-3 bg-muted rounded-md flex flex-col justify-center border border-primary/10">
                  <Label className="text-xs font-semibold text-muted-foreground">Quote-to-Close Rate</Label>
                  <p className="text-3xl font-mono font-bold text-primary">{quoteToClose}%</p>
                </div>
                <div className="space-y-1 p-3 bg-muted rounded-md flex flex-col justify-center border border-primary/10">
                  <Label className="text-xs font-semibold text-muted-foreground">Lines / Household</Label>
                  <p className="text-3xl font-mono font-bold text-primary">{linesPerHh}</p>
                </div>
                <div className="space-y-1 p-3 bg-muted rounded-md flex flex-col justify-center border border-primary/10">
                  <Label className="text-xs font-semibold text-muted-foreground">Total Items Sold</Label>
                  <p className={`text-3xl font-mono font-bold ${
                    values.allstateItemsSold >= 2 ? 'text-green-600' :
                    values.allstateItemsSold >= 1 ? 'text-yellow-600' : 'text-rose-600'
                  }`}>{values.allstateItemsSold} / 2 ✓</p>
                </div>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* SECTION: SERVICE METRICS (Path C) */}
        <AccordionItem value="serviceMetrics" className="border rounded-xl bg-card shadow-sm overflow-hidden px-1">
          <AccordionTrigger className="px-5 py-4 hover:no-underline font-semibold text-md text-primary uppercase tracking-wider">Service Score Metrics</AccordionTrigger>
          <AccordionContent className="px-5 pb-6">
            <p className="text-xs text-muted-foreground mb-4 font-medium">Targets: 3 referrals · 5 saves · 3 policy reviews · 2 renewal reviews. These drive the Service Score (Path C).</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {numField("Proactive Referrals", "Referrals you initiated today.", "proactiveReferrals")}
              {numField("Customer Saves", "Clients retained from cancellation.", "customerSaves")}
              {numField("Policy Reviews", "Full policy reviews completed.", "policyReviews")}
              {numField("Renewal Reviews", "Renewal reviews completed.", "renewalReviews")}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* SECTION: SERVICE & REFLECTION */}
        <AccordionItem value="service" className="border rounded-xl bg-card shadow-sm overflow-hidden px-1">
          <AccordionTrigger className="px-5 py-4 hover:no-underline font-semibold text-md text-primary uppercase tracking-wider">Service & Reflection</AccordionTrigger>
          <AccordionContent className="px-5 pb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="space-y-3 col-span-1 md:col-span-2">
                <Label className="text-sm font-semibold">Service Time (minutes)</Label>
                <div className="flex gap-3">
                  {["0-30", "31-60", "60+"].map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setVal("serviceTime", t)}
                      className={`px-4 py-2 border rounded-md font-semibold text-sm transition-colors ${values.serviceTime === t ? "bg-primary text-white border-primary" : "bg-card hover:bg-muted"}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              {/* Incentive Checkboxes */}
              <div className="col-span-1 md:col-span-2 border border-primary/10 rounded-lg p-4 bg-primary/5 space-y-3 mt-2">
                <Label className="text-sm font-bold text-primary uppercase tracking-wider block mb-2">Incentive Achievements Today</Label>
                {([
                  { key: "googleReviewObtained" as const, label: "🌟 Google Review Obtained", desc: "Did you get a 5-star Google Review today?" },
                  { key: "clientReferralReceived" as const, label: "👥 Client Referral Received", desc: "Did a client refer someone to you?" },
                  { key: "lifeRetirementReferralMade" as const, label: "🔄 Life & Retirement Referral Made", desc: "Did you refer a client for L&R products?" },
                ]).map(item => (
                  <div key={item.key} className="flex items-start space-x-3">
                    <Checkbox
                      id={item.key}
                      checked={!!values[item.key]}
                      onCheckedChange={(checked) => setVal(item.key, !!checked)}
                      className="mt-0.5"
                    />
                    <div>
                      <Label htmlFor={item.key} className="font-semibold cursor-pointer">{item.label}</Label>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-1 col-span-1 md:col-span-2">
                <Label className="text-sm font-semibold">Day's Highlights</Label>
                <Textarea
                  className="bg-background min-h-[80px]"
                  value={values.daysHighlights}
                  onChange={(e) => setVal("daysHighlights", e.target.value)}
                  placeholder="Share what went awesome today..."
                />
              </div>
              <div className="space-y-1 col-span-1 md:col-span-2">
                <Label className="text-sm font-semibold border-l-2 border-primary pl-2 uppercase tracking-wide">Notes for Leadership</Label>
                <Textarea
                  className="bg-background min-h-[80px]"
                  value={values.notesForLeadership}
                  onChange={(e) => setVal("notesForLeadership", e.target.value)}
                  placeholder="Need help or have questions? Write it here..."
                />
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      {/* SUBMISSION & PREVIEW */}
      <div className="flex flex-col md:flex-row gap-6 items-stretch">
        <Card className="flex-1 border-primary/20 bg-primary/5 shadow-sm">
          <CardContent className="p-6 flex flex-col justify-center items-center text-center">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">Daily Score Preview</h3>
            <div className="text-4xl font-black text-primary mb-2">{scorePreview?.total || 0}</div>
            <div className="flex gap-4 text-xs font-semibold text-muted-foreground">
              <span>ACT: {scorePreview?.activity || 0}</span>
              <span>CONV: {scorePreview?.conversion || 0}</span>
              <span>PROD: {scorePreview?.production || 0}</span>
            </div>
          </CardContent>
        </Card>

        <Button 
          size="lg" 
          onClick={handleSubmit} 
          disabled={!selectedRep} 
          className="flex-1 h-auto text-lg font-bold bg-primary text-primary-foreground hover:bg-primary/90"
        >
          Submit EOD Report
        </Button>
      </div>
    </div>
  );
}
