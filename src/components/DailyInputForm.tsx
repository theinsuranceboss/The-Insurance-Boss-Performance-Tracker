import { useState, useMemo, useEffect, useRef } from "react";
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
import { useAppStore } from "@/lib/useAppStore";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format, parseISO, addDays, subDays } from "date-fns";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";

interface DailyInputFormProps {
  reps: Rep[];
  submittedReps?: string[];
  onSubmit: (metrics: DailyMetrics) => void;
  onUpdate?: (metrics: DailyMetrics) => void;
}

export function DailyInputForm({ reps, submittedReps = [], onSubmit, onUpdate }: DailyInputFormProps) {
  const [selectedRep, setSelectedRep] = useState<string>(reps.length === 1 ? reps[0].id : "");
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const customMetrics = useAppStore(state => state.customMetrics) || [];
  const disabledBaseMetrics = useAppStore(state => state.disabledBaseMetrics) || [];
  const accountabilityLog = useAppStore(state => state.accountabilityLog);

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
    proactiveReferrals: 0,
    pivots: 0,
    customerSaves: 0,
    policyReviews: 0,
    renewalReviews: 0,
    inboundCalls: 0,
    outboundCalls: 0,
    emailsResolved: 0,
    googleReviews: 0,
    lifeReferrals: 0,
    allstateQuotedHHs: 0,
    serviceTime: "0-30" as "0-30" | "31-60" | "60+",
    daysHighlights: "",
    wentWell: "",
    struggled: "",
    objection: "",
    handled: "",
    improveTomorrow: "",
    googleReviewObtained: false,
    clientReferralReceived: false,
    clientReferrals: 0,
    lifeRetirementReferralMade: false,
    workingTime: "",
    successDay: false,
    cancelRewritePolicies: 0,
    comments: "",
    ivantageSold: 0,
    neglectedTodos: 0,
    linesPerHousehold: 0,
    sgTotalQuotedHHs: 0,
    inboundTransfer: 0,
    onboarding: 0,
  });

  // Inject custom metrics into values state when they change
  useEffect(() => {
    const customDefaults = (customMetrics || [])
      .filter(cm => cm && cm.name)
      .reduce((acc, cm) => ({ ...acc, [cm.name]: 0 }), {});
    setValues(v => ({ ...customDefaults, ...v }));
  }, [customMetrics]);

  // Auto-select agent if there's only one
  useEffect(() => {
    if (reps.length === 1 && !selectedRep) {
      setSelectedRep(reps[0].id);
    }
  }, [reps, selectedRep]);

  // Load existing data when rep or date changes
  useEffect(() => {
    if (!selectedRep) return;
    const entry = ((accountabilityLog || {})[selectedRep] || []).find(e => e.date === selectedDate);

    if (entry) {
      setValues(prev => ({
        ...prev,
        ...entry,
        // Ensure numeric fields are numbers
        ricochetCalls: Number(entry.ricochetCalls) || 0,
        ringCentralCalls: Number(entry.ringCentralCalls) || 0,
        ricochetTalkTime: Number(entry.ricochetTalkTime) || 0,
        ringCentralTalkTime: Number(entry.ringCentralTalkTime) || 0,
        contacts: Number(entry.contacts) || 0,
        quotedHouseholds: Number(entry.quotedHouseholds) || 0,
        allstateLobQuoted: Number(entry.allstateLobQuoted) || 0,
        ivantageLinesQuoted: Number(entry.ivantageLinesQuoted) || 0,
        allstateItemsSold: Number(entry.allstateItemsSold) || 0,
        allstatePoliciesBound: Number(entry.allstatePoliciesBound) || 0,
        premium: Number(entry.premium) || 0,
        proactiveReferrals: Number(entry.proactiveReferrals) || 0,
        pivots: Number(entry.pivots) || 0,
        customerSaves: Number(entry.customerSaves) || 0,
        policyReviews: Number(entry.policyReviews) || 0,
        renewalReviews: Number(entry.renewalReviews) || 0,
        inboundCalls: Number(entry.inboundCalls) || 0,
        outboundCalls: Number(entry.outboundCalls) || 0,
        emailsResolved: Number(entry.emailsResolved) || 0,
        googleReviews: Number(entry.googleReviews) || 0,
        lifeReferrals: Number(entry.lifeReferrals) || 0,
        allstateQuotedHHs: Number(entry.allstateQuotedHHs) || 0,
        ivantageSold: Number(entry.ivantageSold) || 0,
        cancelRewritePolicies: Number(entry.cancelRewritePolicies) || 0,
        neglectedTodos: Number(entry.neglectedTodos) || 0,
        clientReferrals: Number(entry.clientReferrals) || 0,
        linesPerHousehold: Number(entry.linesPerHousehold) || 0,
        sgTotalQuotedHHs: Number(entry.sgTotalQuotedHHs) || 0,
        inboundTransfer: Number(entry.inboundTransfer) || 0,
        onboarding: Number(entry.onboarding) || 0,
        // Custom Metrics
        ...(customMetrics || [])
          .filter(cm => cm && cm.name)
          .reduce((acc, cm) => ({ ...acc, [cm.name]: Number(entry[cm.name]) || 0 }), {})
      }));
    } else {
      // Reset form to blank defaults when switching to a date with no data
      const customDefaults = (customMetrics || [])
        .filter(cm => cm && cm.name)
        .reduce((acc, cm) => ({ ...acc, [cm.name]: 0 }), {});
      setValues({
        firstCallTime: "", lastCallTime: "", ricochetCalls: 0, ringCentralCalls: 0,
        ricochetTalkTime: 0, ringCentralTalkTime: 0, contacts: 0, telemarketerTransfers: 0,
        quotedHouseholds: 0, allstateLobQuoted: 0, ivantageLinesQuoted: 0, allstateItemsSold: 0,
        allstatePoliciesBound: 0, premium: 0, proactiveReferrals: 0, pivots: 0, customerSaves: 0,
        policyReviews: 0, renewalReviews: 0, inboundCalls: 0, outboundCalls: 0,
        emailsResolved: 0, googleReviews: 0, lifeReferrals: 0, allstateQuotedHHs: 0,
        serviceTime: "0-30" as "0-30" | "31-60" | "60+", daysHighlights: "",
        wentWell: "", struggled: "", objection: "", handled: "", improveTomorrow: "",
        googleReviewObtained: false, clientReferralReceived: false, clientReferrals: 0,
        lifeRetirementReferralMade: false, workingTime: "", successDay: false,
        cancelRewritePolicies: 0, comments: "", ivantageSold: 0, neglectedTodos: 0,
        linesPerHousehold: 0, sgTotalQuotedHHs: 0,
        inboundTransfer: 0,
        onboarding: 0,
        ...customDefaults,
      });
    }
  }, [selectedRep, selectedDate, customMetrics]);

  const rep = reps.find((r) => r.id === selectedRep);

  const totalDials = Number(values.ricochetCalls) + Number(values.ringCentralCalls);
  const totalTalkTime = Number(values.ricochetTalkTime) + Number(values.ringCentralTalkTime);
  const totalQuotes = Number(values.allstateLobQuoted);
  const totalBinds = Number(values.allstatePoliciesBound);

  const contactRate = totalDials > 0 ? ((values.contacts / totalDials) * 100).toFixed(1) : "0.0";
  const quoteToClose = totalQuotes > 0 ? ((totalBinds / totalQuotes) * 100).toFixed(1) : "0.0";
  const linesPerHh = Number(values.linesPerHousehold) > 0 
    ? Number(values.linesPerHousehold).toFixed(1)
    : Number(values.quotedHouseholds) > 0
      ? ((Number(values.allstateLobQuoted) + Number(values.ivantageLinesQuoted)) / Number(values.quotedHouseholds)).toFixed(1)
      : "0.0";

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
    return calculateScore(metricsMock, rep.role, undefined, 1, customMetrics);
  }, [values, rep, totalDials, totalTalkTime, totalQuotes, totalBinds, customMetrics]);

  const isAlreadySubmitted = submittedReps.includes(selectedRep);

  const handleSubmit = () => {
    if (!rep) return;

    if (totalDials === 0 && rep.role !== "service") return alert("Total Dials must be greater than 0 if you worked today.");

    const metrics: DailyMetrics = {
      id: `${rep.id}-${selectedDate}`,
      repId: rep.id,
      date: selectedDate,
      checkpoint: "eod",
      dials: totalDials,
      talkTimeMinutes: totalTalkTime,
      quotes: totalQuotes,
      binds: totalBinds,
      transfers: Number(values.telemarketerTransfers) || 0,
      contacts: Number(values.contacts) || 0,
      premium: Number(values.premium) || 0,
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
      proactiveReferrals: Number(values.proactiveReferrals) || 0,
      pivots: Number(values.pivots) || 0,
      customerSaves: Number(values.customerSaves) || 0,
      policyReviews: Number(values.policyReviews) || 0,
      renewalReviews: Number(values.renewalReviews) || 0,
      onboarding: Number(values.onboarding) || 0,
      inboundCalls: Number(values.inboundCalls) || 0,
      outboundCalls: Number(values.outboundCalls) || 0,
      emailsResolved: Number(values.emailsResolved) || 0,
      googleReviews: Number(values.googleReviews) || 0,
      lifeReferrals: Number(values.lifeReferrals) || 0,
      allstateQuotedHHs: Number(values.allstateQuotedHHs) || 0,
      googleReviewObtained: values.googleReviewObtained,
      clientReferralReceived: values.clientReferralReceived,
      lifeRetirementReferralMade: values.lifeRetirementReferralMade,
      workingTime: values.workingTime,
      successDay: values.successDay,
      cancelRewritePolicies: Number(values.cancelRewritePolicies) || 0,
      comments: values.comments,
      neglectedTodos: Number(values.neglectedTodos) || 0,
      clientReferrals: Number(values.clientReferrals) || 0,
      linesPerHousehold: Number(values.linesPerHousehold) || 0,
      sgTotalQuotedHHs: Number(values.sgTotalQuotedHHs) || 0,
      ivantageSold: Number(values.ivantageSold) || 0,
      inboundTransfer: Number(values.inboundTransfer) || 0,
      submittedAt: new Date().toISOString(),
      saves: 0, leads: 0, endorsements: 0, retention: 0, crossSells: 0, appointments: 0, shows: 0, itemsPerPolicy: 0,
      // Dynamic Custom Metrics
      ...(customMetrics || [])
        .filter(cm => cm && cm.name)
        .reduce((acc, cm) => ({ ...acc, [cm.name]: Number(values[cm.name as keyof typeof values]) || 0 }), {})
    };
    onSubmit(metrics);
  };

  const onUpdateRef = useRef(onUpdate);
  const isUserInteracting = useRef(false); 
  useEffect(() => {
    onUpdateRef.current = onUpdate;
  }, [onUpdate]);

  // Live Update logic
  useEffect(() => {
    if (!rep || !onUpdateRef.current || !isUserInteracting.current) return;
    const metrics: DailyMetrics = {
      id: `${rep.id}-${selectedDate}`,
      repId: rep.id,
      date: selectedDate,
      checkpoint: "eod",
      dials: totalDials,
      talkTimeMinutes: totalTalkTime,
      quotes: totalQuotes,
      binds: totalBinds,
      transfers: Number(values.telemarketerTransfers) || 0,
      contacts: Number(values.contacts) || 0,
      premium: Number(values.premium) || 0,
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
      proactiveReferrals: Number(values.proactiveReferrals) || 0,
      pivots: Number(values.pivots) || 0,
      customerSaves: Number(values.customerSaves) || 0,
      policyReviews: Number(values.policyReviews) || 0,
      renewalReviews: Number(values.renewalReviews) || 0,
      onboarding: Number(values.onboarding) || 0,
      inboundCalls: Number(values.inboundCalls) || 0,
      outboundCalls: Number(values.outboundCalls) || 0,
      emailsResolved: Number(values.emailsResolved) || 0,
      googleReviews: Number(values.googleReviews) || 0,
      lifeReferrals: Number(values.lifeReferrals) || 0,
      allstateQuotedHHs: Number(values.allstateQuotedHHs) || 0,
      googleReviewObtained: values.googleReviewObtained,
      clientReferralReceived: values.clientReferralReceived,
      lifeRetirementReferralMade: values.lifeRetirementReferralMade,
      workingTime: values.workingTime,
      successDay: values.successDay,
      cancelRewritePolicies: Number(values.cancelRewritePolicies) || 0,
      comments: values.comments,
      neglectedTodos: Number(values.neglectedTodos) || 0,
      clientReferrals: Number(values.clientReferrals) || 0,
      linesPerHousehold: Number(values.linesPerHousehold) || 0,
      sgTotalQuotedHHs: Number(values.sgTotalQuotedHHs) || 0,
      ivantageSold: Number(values.ivantageSold) || 0,
      inboundTransfer: Number(values.inboundTransfer) || 0,
      saves: 0, leads: 0, endorsements: 0, retention: 0, crossSells: 0, appointments: 0, shows: 0, itemsPerPolicy: 0,
      // Dynamic Custom Metrics
      ...(customMetrics || [])
        .filter(cm => cm && cm.name)
        .reduce((acc, cm) => ({ ...acc, [cm.name]: Number(values[cm.name as keyof typeof values]) || 0 }), {})
    };
    onUpdateRef.current(metrics);
    isUserInteracting.current = false;
  }, [values, rep, totalDials, totalTalkTime, totalQuotes, totalBinds, customMetrics]);

  const setVal = (k: keyof typeof values, v: any) => {
    isUserInteracting.current = true;
    setValues((prev) => ({ ...prev, [k]: v }));
  };

  const numField = (label: string, desc: string, key: keyof typeof values, alwaysShow = false) => {
    if (!alwaysShow && rep && disabledBaseMetrics.includes(`${rep.role}-${key}`)) return null;
    return (
      <div className="space-y-1">
        <Label className="text-sm font-semibold">{label}</Label>
        <Input
          type="number"
          value={values[key]}
          onChange={(e) => setVal(key, Number(e.target.value))}
        />
      </div>
    );
  };

  const renderCustomFields = (category: "activity" | "conversion" | "production") => {
    if (!rep) return null;
    return (customMetrics || [])
      .filter(cm => cm && cm.name && !cm.isDeleted && cm.role === rep.role && cm.categories.includes(category))
      .map(cm => (
        <div key={cm.id}>
          {numField((cm.name || "").replace(/_/g, " ").toUpperCase(), cm.description, cm.name as any)}
        </div>
      ));
  };

  return (
    <div className="space-y-4">
      <Card className="border-border shadow-sm">
        <CardHeader className="bg-muted px-6 py-4 rounded-t-xl">
          <CardTitle className="text-md uppercase tracking-wider">Identity</CardTitle>
        </CardHeader>
        <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label className="text-sm font-semibold">Rep Name</Label>
            <Select value={selectedRep} onValueChange={setSelectedRep}>
              <SelectTrigger className="bg-background border-border">
                <SelectValue placeholder="Select rep" />
              </SelectTrigger>
              <SelectContent>
                {reps.map((r) => (
                  <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Label className="text-sm font-semibold">Date</Label>
              {selectedDate !== new Date().toISOString().split("T")[0] && (
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 bg-amber-100 dark:bg-amber-900/30 dark:text-amber-400 px-2 py-0.5 rounded-full border border-amber-300 dark:border-amber-700">
                  Editing past entry
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 bg-white border border-border p-1 rounded-xl shadow-sm">
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 text-primary"
                onClick={() => {
                  isUserInteracting.current = false;
                  const prev = subDays(parseISO(selectedDate), 1);
                  setSelectedDate(prev.toISOString().split('T')[0]);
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
                      !selectedDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="h-4 w-4 text-primary" />
                    {selectedDate ? format(parseISO(selectedDate), "MM/dd/yyyy") : "Date"}
                    <CalendarDays className="h-4 w-4 text-muted-foreground ml-1" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="end">
                  <CalendarComponent
                    mode="single"
                    selected={selectedDate ? (() => { try { return parseISO(selectedDate); } catch { return undefined; } })() : undefined}
                    onSelect={(date) => {
                      if (date) {
                        isUserInteracting.current = false;
                        setSelectedDate(date.toISOString().split('T')[0]);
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
                  isUserInteracting.current = false;
                  const next = addDays(parseISO(selectedDate), 1);
                  setSelectedDate(next.toISOString().split('T')[0]);
                }}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-semibold">First Call Time</Label>
            <Input type="time" value={values.firstCallTime} onChange={(e) => setVal("firstCallTime", e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-semibold">Last Call Time</Label>
            <Input type="time" value={values.lastCallTime} onChange={(e) => setVal("lastCallTime", e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-semibold">Working Time</Label>
            <Select value={values.workingTime} onValueChange={(v) => setVal("workingTime", v)}>
              <SelectTrigger className="bg-background border-border">
                <SelectValue placeholder="Select shift..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="8:00 AM - 5:00 PM">8:00 AM - 5:00 PM</SelectItem>
                <SelectItem value="8:30 AM - 5:30 PM">8:30 AM - 5:30 PM</SelectItem>
                <SelectItem value="9:00 AM - 6:00 PM">9:00 AM - 6:00 PM</SelectItem>
                <SelectItem value="10:00 AM - 7:00 PM">10:00 AM - 7:00 PM</SelectItem>
                <SelectItem value="Custom">Custom</SelectItem>
              </SelectContent>
            </Select>
            {values.workingTime === "Custom" && (
              <Input 
                className="mt-2" 
                placeholder="Enter custom time..." 
                onChange={(e) => setVal("workingTime", e.target.value)} 
              />
            )}
          </div>
          {!disabledBaseMetrics.includes(`${rep?.role}-successDay`) && (
            <div className="flex items-center space-x-2 pt-6">
              <Checkbox id="successDay" checked={values.successDay} onCheckedChange={(c) => setVal("successDay", !!c)} />
              <Label htmlFor="successDay" className="text-sm font-bold">Success Day?</Label>
            </div>
          )}
        </CardContent>
      </Card>

      <Accordion type="multiple" defaultValue={["activity", "production", "service"]} className="space-y-4">
        <AccordionItem value="activity" className="border rounded-xl bg-card shadow-sm overflow-hidden px-1">
          <AccordionTrigger className="px-5 py-4 hover:no-underline font-semibold text-md text-primary uppercase tracking-wider">Call Metrics</AccordionTrigger>
          <AccordionContent className="px-5 pb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {numField(rep?.role === "probation" ? "Total Calls" : "Ricochet Calls", rep?.role === "probation" ? "All calls made today." : "Total ricochet auto-dials.", "ricochetCalls", true)}
              {rep?.role !== "probation" && numField("RingCentral Calls", "Total manual dials.", "ringCentralCalls", true)}

              {rep?.role === "service" && (
                <>
                  {numField("Inbound Calls", "Handling incoming.", "inboundCalls")}
                  {numField("Outbound Calls", "Manual outreach.", "outboundCalls")}
                  {numField("Pivots", "Referral success guide.", "pivots")}
                  {numField("Onboarding", "Onboarding calls/tasks.", "onboarding")}
                </>
              )}

              {numField(rep?.role === "probation" ? "Total Talk Time" : "Ricochet Talk Time", rep?.role === "probation" ? "Total minutes of talk time." : "Mins in Ricochet.", "ricochetTalkTime", true)}
              {rep?.role !== "probation" && numField("RingCentral Talk Time", "Mins in RingCentral.", "ringCentralTalkTime", true)}

              {rep?.role === "service" && (
                <>
                  {numField("Contacts Logged", "Matches eAgent interactions.", "contacts")}
                  {numField("Telemarketer Transfers", "Leads passed to you.", "telemarketerTransfers")}
                </>
              )}

              {rep?.role === "probation" && numField("Total Transfers", "Transfers received or made.", "telemarketerTransfers", true)}

              {rep?.role === "sales" && numField("Inbound Transfer", "Inbound transfers received.", "inboundTransfer")}

              {rep?.role !== "probation" && (
                <>
                  <div className="col-span-1 md:col-span-2 grid grid-cols-2 gap-4 mt-2 mb-2">
                    <div className="space-y-1 p-3 bg-muted/50 rounded-md border border-primary/10">
                      <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Ricochet (Calls + Talk Time)</Label>
                      <p className="text-2xl font-mono font-black text-primary">{Number(values.ricochetCalls) + Number(values.ricochetTalkTime)}</p>
                    </div>
                    <div className="space-y-1 p-3 bg-muted/50 rounded-md border border-primary/10">
                      <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total RingCentral (Calls + Talk Time)</Label>
                      <p className="text-2xl font-mono font-black text-primary">{Number(values.ringCentralCalls) + Number(values.ringCentralTalkTime)}</p>
                    </div>
                  </div>

                  <div className="col-span-1 md:col-span-2 grid grid-cols-1 gap-4 mt-2">
                    <div className="space-y-1 p-3 bg-muted rounded-md border border-primary/5">
                      <Label className="text-xs font-semibold text-muted-foreground">Contact Rate</Label>
                      <p className="text-2xl font-mono font-bold text-primary">{contactRate}%</p>
                    </div>
                  </div>
                </>
              )}
              {renderCustomFields("activity")}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="production" className="border rounded-xl bg-card shadow-sm overflow-hidden px-1">
          <AccordionTrigger className="px-5 py-4 hover:no-underline font-semibold text-md text-primary uppercase tracking-wider">Production & Quoting</AccordionTrigger>
          <AccordionContent className="px-5 pb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {rep?.role === "probation" ? (
                <>
                  {numField("Total Quotes", "Total quotes delivered today.", "allstateLobQuoted", true)}
                </>
              ) : rep?.role === "sales" ? (
                <>
                  {numField("Items Sold", "Production items.", "allstateItemsSold")}
                  {numField("Policies Bound", "Number of policies bound.", "allstatePoliciesBound")}
                  {numField("Lines Quoted", "Total LOB count.", "allstateLobQuoted")}
                  {numField("Ivantage Quoted", "Secondary market lines quoted.", "ivantageLinesQuoted")}
                  {numField("Ivantage Sold", "Secondary market lines sold.", "ivantageSold")}
                  {numField("Life Referrals", "L&R leads passed.", "lifeReferrals")}
                  {numField("Total Premium ($)", "New business premium.", "premium")}
                  {numField("Google Reviews", "Five star reviews obtained.", "googleReviews")}
                  {numField("Client Referrals", "Count of client referrals.", "clientReferrals")}
                </>
              ) : (
                <>
                  {numField("Items Sold", "Production items.", "allstateItemsSold")}
                  {numField("Policies Bound", "Bind count.", "allstatePoliciesBound")}
                  {numField("Quoted Households", "Households quoted today.", "quotedHouseholds")}
                  {numField("Cancel Rewrite Policies", "Rewrites processed.", "cancelRewritePolicies")}
                  {numField("Total Premium ($)", "New business premium.", "premium")}
                </>
              )}
              {renderCustomFields("production")}
            </div>
            {rep?.role !== "probation" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div className="space-y-1">
                <Label className="text-sm font-semibold text-primary">Lines / Household (Editable)</Label>
                <p className="text-[10px] text-muted-foreground pb-1">Override the automatic calculation if needed.</p>
                <div className="flex items-center gap-3">
                  <Input
                    type="number"
                    step="0.1"
                    className="font-mono bg-background w-24"
                    value={values.linesPerHousehold}
                    onChange={(e) => {
                      const v = parseFloat(e.target.value);
                      setVal("linesPerHousehold", isNaN(v) ? 0 : v);
                    }}
                  />
                  <div className="flex-1 p-2 bg-muted rounded-md border border-primary/5 text-center">
                    <Label className="text-[10px] font-semibold text-muted-foreground block">Current Display</Label>
                    <span className="text-xl font-mono font-bold text-primary">{linesPerHh}</span>
                  </div>
                </div>
              </div>
              <div className="p-3 bg-muted rounded-md border border-primary/5 flex flex-col items-center justify-center">
                <Label className="text-xs font-semibold text-muted-foreground">Close Rate</Label>
                <p className="text-2xl font-mono font-bold text-primary">{quoteToClose}%</p>
              </div>
            </div>
            )}
          </AccordionContent>
        </AccordionItem>

        {rep?.role === "service" && (
          <AccordionItem value="service" className="border rounded-xl bg-card shadow-sm overflow-hidden px-1">
            <AccordionTrigger className="px-5 py-4 hover:no-underline font-semibold text-md text-primary uppercase tracking-wider">Service & Outreach</AccordionTrigger>
            <AccordionContent className="px-5 pb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                {numField("Policy Reviews", "Full reviews completed.", "policyReviews")}
                {numField("Customer Saves", "Saves processed.", "customerSaves")}

                {numField("Renewal Reviews", "Renewal follow-ups.", "renewalReviews")}
                
                {numField("Emails Resolved", "Inbox management.", "emailsResolved")}
                {numField("Google Reviews", "Five star reviews.", "googleReviews")}

                {numField("Life Referrals", "L&R leads passed.", "lifeReferrals")}
                {numField("Neglected Todos", "eAgent queue count.", "neglectedTodos")}
                {numField("SG Total Quoted HHs", "Service Generated Opportunities.", "sgTotalQuotedHHs")}
                {numField("Client Referrals", "Count of client referrals.", "clientReferrals")}
                {renderCustomFields("conversion")}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        <AccordionItem value="reflection" className="border rounded-xl bg-card shadow-sm overflow-hidden px-1">
          <AccordionTrigger className="px-5 py-4 hover:no-underline font-semibold text-md text-primary uppercase tracking-wider">Reflection & Notes</AccordionTrigger>
          <AccordionContent className="px-5 pb-6">
            <div className="space-y-4 pt-2">
              {rep?.role === "service" && (
                <div className="space-y-2">
                  <Label>Service Time Focus (Mins)</Label>
                  <div className="flex gap-2">
                    {["0-30", "31-60", "60+"].map(t => (
                      <Button
                        key={t}
                        variant={values.serviceTime === t ? "default" : "outline"}
                        onClick={() => setVal("serviceTime", t)}
                        size="sm"
                      >
                        {t}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
              <div className="space-y-4 border rounded-lg p-4 bg-muted/30">
                <Label className="font-bold">Incentive Checklist</Label>
                {[
                  { key: "googleReviewObtained", label: "Google Review Obtained" },
                  { key: "clientReferralReceived", label: "Client Referral Received" },
                  { key: "lifeRetirementReferralMade", label: "Life/Retirement Referral" },
                ].filter(item => !disabledBaseMetrics.includes(`${rep?.role}-${item.key}`)).map(item => (
                  <div key={item.key} className="flex items-center space-x-2">
                    <Checkbox
                      id={item.key}
                      checked={!!(values as any)[item.key]}
                      onCheckedChange={(c) => setVal(item.key as any, !!c)}
                    />
                    <Label htmlFor={item.key}>{item.label}</Label>
                  </div>
                ))}
              </div>
              <div className="grid gap-4">
                <div className="space-y-2">
                  <Label>Day's Highlights</Label>
                  <Textarea value={values.daysHighlights} onChange={e => setVal("daysHighlights", e.target.value)} />
                </div>
                <div className="grid md:grid-cols-1 gap-4">
                  <div className="space-y-2">
                    <Label>Comments</Label>
                    <Input value={values.comments} onChange={e => setVal("comments", e.target.value)} />
                  </div>
                </div>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <div className="flex flex-col md:flex-row gap-4 mt-6">
        <Card className="flex-1 bg-primary/5 border-primary/20">
          <CardContent className="p-4 flex flex-col items-center justify-center">
            <span className="text-xs font-bold text-muted-foreground uppercase">Score Preview</span>
            <span className="text-4xl font-black text-primary">{scorePreview?.total || 0}</span>
          </CardContent>
        </Card>
        <Button onClick={handleSubmit} size="lg" className="flex-1 h-auto text-xl font-black py-6">
          SUBMIT
        </Button>
      </div>
    </div>
  );
}
