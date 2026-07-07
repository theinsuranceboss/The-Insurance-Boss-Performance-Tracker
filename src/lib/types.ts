export type RepRole = "sales" | "service" | "telemarketer" | "probation";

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

export interface RoleBenchmarks {
  dials: number;
  contacts: number;
  quotes: number;
  binds: number;
  premium: number;
  talkTime: number;
  referrals?: number;
  emailsResolved?: number;
  policyReviews?: number;
  onboarding?: number;
  pivots?: number;
}

export type GlobalBenchmarks = Record<RepRole, RoleBenchmarks>;

export interface CustomMetric {
  id: string;
  name: string;
  description: string;
  target: number;
  role: "sales" | "service" | "probation";
  categories: ("activity" | "conversion" | "production")[];
  dashboardSection: string;
  visibility?: ("daily" | "weekly" | "monthly")[];
  isDeleted?: boolean;
}

export interface DailyMetrics {
  id: string;
  repId: string;
  date: string;
  [key: string]: any; // Allow dynamic fields for custom metrics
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
  inboundTransfer?: number;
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
  pivots?: number;
  customerSaves?: number;
  policyReviews?: number;
  renewalReviews?: number;
  onboarding?: number;
  pivots?: number;

  // Additional fields from User Screenshots
  inboundCalls?: number;
  outboundCalls?: number;
  emailsResolved?: number;
  googleReviews?: number;
  commCall?: number;
  lifeReferrals?: number;
  allstateQuotedHHs?: number;
  neglectedTodos?: number;

  // Incentive checkboxes
  googleReviewObtained?: boolean;
  clientReferralReceived?: boolean;
  clientReferrals?: number;
  lifeRetirementReferralMade?: boolean;

  // Additional requested metrics
  workingTime?: string;
  successDay?: boolean;
  cancelRewritePolicies?: number;
  comments?: string;
  commCall?: number;
  linesPerHousehold?: number;

  // Service Generated Opportunities (SG)
  sgOppsCreated?: number;
  sgLifeReferralsSent?: number;
  sgTotalQuotedHHs?: number;
  sgCrossSellQuotedHHs?: number;
  sgCrossSellQuotedByOthers?: number;
  sgOutboundGrossSellsBySelf?: number;
  sgInboundGrossSellsBySelf?: number;
  sgReferralHHs?: number;
  sgReferralsQuotedBySelf?: number;
  sgReferralsQuotedByOthers?: number;
  sgOutboundQuotedHHs?: number;
  sgOutboundNewProspectQuotedByOthers?: number;
  ivantageSold?: number;
}

export interface Rep {
  id: string;
  name: string;
  role: RepRole;
  team: string;
  avatar?: string;
  password?: string;
}

export interface AdminUser {
  id: string;
  username: string;
  password?: string;
  name: string;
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

export type LeadSource = 
  | "Avenge Digital"
  | "Call In"
  | "Client Referral"
  | "Connect Auto/Home"
  | "Cross Sell"
  | "Everquote Auto/Home"
  | "Facebook"
  | "Google Search"
  | "Mailer"
  | "NCC Auto/Home"
  | "Referral at Service"
  | "Rewrite"
  | "SF Auto/Home"
  | "Website"
  | "Winback"
  | "Media Alpha"
  | "Quin Street"
  | "referral at service inbound"
  | "referral at service outbound"
  | "";

export type DispositionType = "Presented Outcome" | "Not Presented Outcome" | "FU Sold" | "";

export type PresentedOutcomeStatus = "Sold - FCC" | "Sold - FU Close" | "FU Appt Scheduled" | "Quoted Status" | "";

export type LineOfBusiness = "Auto" | "Home/Condo" | "Renters" | "PUP" | "Flood" | "Landlord" | "Motorcycle" | "RV/ORV" | "Boat" | "Life Referral" | "Ivantage";

export type AutoLimits = "N/A" | "15/30" | "25/50" | "50/100" | "100/300" | "250/500" | "";

export interface LogCustomerConfig {
  leadSources: string[];
  dispositionTypes: string[];
  presentedOutcomes: string[];
  notPresentedOutcomes: string[];
  linesOfBusiness: string[];
  autoLimits: string[];
}

export interface ClientActivityLog {
  id: string;
  repId: string;
  date: string;
  clientName: string;
  leadSource: string;
  dispositionType: string;
  presentedOutcomeStatus?: string;
  notPresentedOutcomeStatus?: string;
  linesOfBusiness: string[];
  autoLimits?: string;
  priorCarrier?: string;
  phone?: string;
  email?: string;
  timestamp: string; // ISO
  currentStatus?: string; // e.g. "quoted", "bound"
  statusUpdatedAt?: string; // ISO string for the date it changed
  referredByAgentId?: string; // The agent who referred this client
}

export interface RecycledData {
  id: string;
  repId: string;
  repName: string;
  deletedAt: string;
  recycledRep?: Rep; // Store the full rep profile if deleted
  accountabilityLog: DailyMetrics[];
  clientActivityLogs: ClientActivityLog[];
  deletedSalesEntries?: SalesCustomerEntry[];
  deletedServiceEntries?: ServiceCustomerEntry[];
}

// Training Schedule Types
export type TrainingStatus = "not_started" | "pending" | "complete";

export interface TrainingModule {
  id: string;
  title: string;
  day: string;
  description?: string;
  order: number;
}

export interface TrainingProgress {
  moduleId: string;
  repId: string;
  status: TrainingStatus;
  completedAt?: string;
  notes?: string;
}

// Team Accountability Types
export interface SalesAccountabilityEntry {
  id: string;
  repId: string;
  date: string;
  timestamp: string;
  // Sales metrics
  dials?: number;
  contacts?: number;
  quotes?: number;
  binds?: number;
  premium?: number;
  talkTimeMinutes?: number;
  appointments?: number;
  shows?: number;
  googleReviews?: number;
  referralsAsked?: number;
  commCall?: number;
  notes?: string;
}

export interface ServiceAccountabilityEntry {
  id: string;
  repId: string;
  date: string;
  timestamp: string;
  // Service metrics
  callsHandled?: number;
  emailsResolved?: number;
  referralsMade?: number;
  policyReviews?: number;
  customerSaves?: number;
  proactiveOutreach?: number;
  talkTimeMinutes?: number;
  commCall?: number;
  notes?: string;
}

// Document Types
export interface TrainingDocument {
  id: string;
  name: string;
  type: "pdf" | "pptx" | "docx" | "mp4" | "mp3" | "image" | "other" | "doc" | "xls" | "xlsx" | "ppt" | "jpg" | "png";
  department: "sales" | "service" | "general";
  url?: string; // For external files
  fileName?: string; // Original file name
  uploadedAt: string;
  uploadedBy?: string;
}

// Onboarding Checklist Types
export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  order: number;
  category: "setup" | "training" | "tools" | "compliance";
}

export interface OnboardingProgress {
  stepId: string;
  repId: string;
  completed: boolean;
  completedAt?: string;
  notes?: string;
}

// Customer/Quote View Types
export interface SalesCustomerEntry {
  id: string;
  repId: string;
  date: string;
  clientName: string;
  email?: string;
  phone?: string;
  leadSource: LeadSource;
  priorCarrier?: string;
  referredBy?: string;
  status: "quoted" | "bound" | "follow_up" | "lost";
  linesOfBusiness: LineOfBusiness[];
  premium?: number;
  notes?: string;
  timestamp: string;
}

export interface ServiceCustomerEntry {
  id: string;
  repId: string;
  date: string;
  clientName: string;
  interactionType: "call" | "referral" | "email" | "in_person";
  outcome: "resolved" | "escalated" | "follow_up_needed";
  notes?: string;
  timestamp: string;
}
