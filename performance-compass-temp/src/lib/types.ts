export type RepRole = "sales" | "service" | "telemarketer";

export type PerformanceTier = "elite" | "strong" | "coaching" | "problem";

export type DiagnosisType = "activity" | "closing" | "upsell" | "effort";

export type AlertLevel = "none" | "alert" | "review";

export interface Contact {
  id: string;
  repId: string;
  clientName: string;
  status: "Contacted" | "Quoted" | "Bound";
  premium: number;
  date: string;
}

export interface DailyMetrics {
  id: string;
  repId: string;
  date: string;
  dials: number;
  contacts: number;
  talkTimeMinutes: number;
  leads: number;
  quotes: number;
  binds: number;
  premium: number;
  endorsements: number;
  retention: number;
  crossSells: number;
  appointments: number;
  shows: number;
  itemsPerPolicy: number;
  saves: number;
  transfers: number;
  checkpoint: "midday" | "eod";
  wentWell?: string;
  struggled?: string;
  objection?: string;
  handled?: string;
  improveTomorrow?: string;
  
  // New Daily Rep Metrics fields
  firstCallTime?: string;
  lastCallTime?: string;
  ricochetCalls?: number;
  ricochetTalkTime?: number;
  ringCentralCalls?: number;
  ringCentralTalkTime?: number;
  telemarketerTransfers?: number;
  allstateItemsSold?: number;
  allstatePoliciesBound?: number;
  quotedHouseholds?: number;
  allstateLobQuoted?: number;
  ivantageLinesQuoted?: number;
  serviceTime?: "0-30" | "31-60" | "60+";
  daysHighlights?: string;
  notesForLeadership?: string;

  submittedAt?: string; // ISO timestamp of when the rep submitted

  // Service Score fields (Path C)
  proactiveReferrals?: number;
  customerSaves?: number;
  policyReviews?: number;
  renewalReviews?: number;

  // Incentive checkboxes
  googleReviewObtained?: boolean;
  clientReferralReceived?: boolean;
  lifeRetirementReferralMade?: boolean;
}

export interface Rep {
  id: string;
  name: string;
  role: RepRole;
  team: string;
  avatar?: string;
  password?: string;
}

export interface KPIs {
  contactRate: number;
  contactToQuote: number;
  quoteToClose: number;
  leadToBind: number;
  itemsPerPolicy: number;
  showRate: number;
}

export interface ScoreBreakdown {
  activity: number;
  conversion: number;
  production: number;
  total: number;
  tier: PerformanceTier;
}

export interface Diagnosis {
  type: DiagnosisType;
  label: string;
  detail: string;
  severity: "high" | "medium" | "low";
}

export interface RepPerformance {
  rep: Rep;
  today: DailyMetrics;
  weekMetrics: DailyMetrics[];
  kpis: KPIs;
  score: ScoreBreakdown;
  diagnoses: Diagnosis[];
  alertLevel: AlertLevel;
  coachingNotes: string[];
}

// Multi-Path Achievement status — drives hero card color
export interface MultiPathStatus {
  pathA: { hit: boolean; items: number; linesQuoted: number; progress: number };
  pathB: { hit: boolean; talkTimeMinutes: number; dials: number; progress: number };
  pathC: { score: number; label: string; hit: boolean };
  heroColor: "green" | "yellow" | "red";
}

// Live dashboard calculations derived from today's metrics + client activity logs
export interface LiveMetrics {
  bundleRate: number;        // % of quoted HHs with >1 LOB
  closeRate: number;         // binds / quotes * 100
  activityProgress: number;  // combined % toward 150 dials + 3.5hr goal
  linesPerHousehold: number; // LOB quoted / quoted households
}

export type LeadSource = "Avenge Digital" | "Call In" | "Client Referral" | "Connect Auto/Home" | "Cross Sell" | "Everquote Auto/Home" | "Facebook" | "Google Search" | "Mailer" | "NCC Auto/Home" | "Referral at Service" | "Rewrite" | "SF Auto/Home" | "Website" | "Winback" | "Media Alpha" | "Quin Street" | "";

export type DispositionType = "Presented Outcome" | "Not Presented Outcome" | "FU Sold" | "";

export type PresentedOutcomeStatus = "Sold - FCC" | "Sold - FU Close" | "FU Appt Scheduled" | "Quoted Status" | "";

export type LineOfBusiness = "Auto" | "Home/Condo" | "Renters" | "PUP" | "Flood" | "Landlord" | "Motorcycle" | "RV/ORV" | "Boat" | "Life Referral" | "Ivantage";

export type AutoLimits = "N/A" | "15/30" | "25/50" | "50/100" | "100/300" | "250/500" | "";

export interface ClientActivityLog {
  id: string;
  repId: string;
  date: string;
  clientName: string;
  leadSource: LeadSource;
  dispositionType: DispositionType;
  presentedOutcomeStatus?: PresentedOutcomeStatus;
  linesOfBusiness: LineOfBusiness[];
  autoLimits?: AutoLimits;
  timestamp: string; // ISO
}

export interface RecycledData {
  id: string;
  repId: string;
  repName: string;
  deletedAt: string;
  accountabilityLog: DailyMetrics[];
  clientActivityLogs: ClientActivityLog[];
}
