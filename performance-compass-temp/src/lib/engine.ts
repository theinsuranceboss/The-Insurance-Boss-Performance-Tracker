import type { DailyMetrics, KPIs, ScoreBreakdown, PerformanceTier, Diagnosis, DiagnosisType, AlertLevel, RepRole, MultiPathStatus, LiveMetrics, ClientActivityLog } from "./types";

// --- KPI Calculations ---
export function calculateKPIs(m: DailyMetrics): KPIs {
  return {
    contactRate: m.dials > 0 ? (m.contacts / m.dials) * 100 : 0,
    contactToQuote: m.contacts > 0 ? (m.quotes / m.contacts) * 100 : 0,
    quoteToClose: m.quotes > 0 ? (m.binds / m.quotes) * 100 : 0,
    leadToBind: m.leads > 0 ? (m.binds / m.leads) * 100 : 0,
    itemsPerPolicy: m.itemsPerPolicy,
    showRate: m.appointments > 0 ? (m.shows / m.appointments) * 100 : 0,
  };
}

// --- Benchmarks by role ---
const BENCHMARKS: Record<RepRole, { dials: number; contacts: number; quotes: number; binds: number; premium: number; talkTime: number }> = {
  sales: { dials: 80, contacts: 25, quotes: 8, binds: 3, premium: 3000, talkTime: 180 },
  service: { dials: 40, contacts: 20, quotes: 5, binds: 2, premium: 1500, talkTime: 240 },
  telemarketer: { dials: 120, contacts: 35, quotes: 0, binds: 0, premium: 0, talkTime: 120 },
};

// --- Scoring Algorithm ---
export function calculateScore(m: DailyMetrics, role: RepRole): ScoreBreakdown {
  const b = BENCHMARKS[role];

  // Activity (0-100) -> 30% weight
  const dialScore = Math.min((m.dials / b.dials) * 100, 100);
  const contactScore = b.contacts > 0 ? Math.min((m.contacts / b.contacts) * 100, 100) : 0;
  const talkTimeScore = Math.min((m.talkTimeMinutes / b.talkTime) * 100, 100);
  const activityScore = role !== "telemarketer" ? (dialScore + contactScore + talkTimeScore) / 3 : (dialScore + contactScore + talkTimeScore) / 3;

  // Conversion (0-100) -> 30% weight
  let conversionScore = 0;
  if (role !== "telemarketer") {
    const contactRate = m.dials > 0 ? m.contacts / m.dials : 0;
    const targetContactRate = b.contacts / b.dials;
    const crScore = targetContactRate > 0 ? Math.min((contactRate / targetContactRate) * 100, 100) : 0;

    const quoteToClose = m.quotes > 0 ? m.binds / m.quotes : 0;
    const targetQ2C = b.quotes > 0 ? b.binds / b.quotes : 0;
    const q2cScore = targetQ2C > 0 ? Math.min((quoteToClose / targetQ2C) * 100, 100) : 0;

    conversionScore = (crScore + q2cScore) / 2;
  } else {
    // Telemarketer conversion = show rate
    const showRate = m.appointments > 0 ? m.shows / m.appointments : 0;
    conversionScore = Math.min((showRate / 0.6) * 100, 100);
  }

  // Production (0-100) -> 40% weight
  let productionScore = 0;
  if (role !== "telemarketer") {
    const bindScore = b.binds > 0 ? Math.min((m.binds / b.binds) * 100, 100) : 0;
    const premiumScore = b.premium > 0 ? Math.min((m.premium / b.premium) * 100, 100) : 0;
    productionScore = (bindScore + premiumScore) / 2;
  } else {
    productionScore = Math.min((m.appointments / 8) * 100, 100);
  }

  const finalScore = (activityScore * 0.3) + (conversionScore * 0.3) + (productionScore * 0.4);
  const total = Math.round(Math.min(finalScore, 100));

  return {
    activity: Math.round(activityScore),
    conversion: Math.round(conversionScore),
    production: Math.round(productionScore),
    total,
    tier: getTier(total),
  };
}

function getTier(score: number): PerformanceTier {
  if (score >= 90) return "elite";
  if (score >= 75) return "strong";
  if (score >= 60) return "coaching";
  return "problem";
}

// --- Diagnosis ---
export function diagnose(m: DailyMetrics, role: RepRole): Diagnosis[] {
  const b = BENCHMARKS[role];
  const results: Diagnosis[] = [];

  if (m.dials < b.dials * 0.7) {
    results.push({
      type: "effort",
      label: "Low Activity",
      detail: `${m.dials} dials vs ${b.dials} target. Effort issue — not enough attempts.`,
      severity: m.dials < b.dials * 0.5 ? "high" : "medium",
    });
  }

  if (role !== "telemarketer") {
    if (m.contacts > 0 && m.quotes < b.quotes * 0.6) {
      results.push({
        type: "activity",
        label: "Low Quotes",
        detail: `${m.quotes} quotes from ${m.contacts} contacts. Pitch/qualifying issue.`,
        severity: m.quotes === 0 ? "high" : "medium",
      });
    }

    if (m.quotes > 0 && m.binds < b.binds * 0.5) {
      results.push({
        type: "closing",
        label: "Low Binds",
        detail: `${m.binds} binds from ${m.quotes} quotes. Closing technique issue.`,
        severity: m.binds === 0 ? "high" : "medium",
      });
    }

    if (m.binds > 0 && m.premium < b.premium * 0.6) {
      results.push({
        type: "upsell",
        label: "Low Premium",
        detail: `$${m.premium.toLocaleString()} premium on ${m.binds} policies. Upsell issue.`,
        severity: "medium",
      });
    }
  }

  return results;
}

// --- Alert Level ---
export function getAlertLevel(weekScores: number[]): AlertLevel {
  const recentSubPar = weekScores.slice(-3).filter((s) => s < 70);
  if (recentSubPar.length >= 3) return "review";
  if (recentSubPar.length >= 2) return "alert";
  return "none";
}

export const TIER_CONFIG: Record<PerformanceTier, { label: string; class: string }> = {
  elite: { label: "Elite", class: "status-elite" },
  strong: { label: "Strong", class: "status-strong" },
  coaching: { label: "Average", class: "status-warning" },
  problem: { label: "Underperforming", class: "status-danger" },
};

// --- Multi-Path Achievement (Either/Or Production Rule) ---
// Path A (Production): 2 Items Sold OR 8 Lines Quoted → GREEN
// Path B (Activity):   210 min (3.5hr) talk time AND 150 dials → GREEN
// Path C (Service):    Avg of 4 service KPIs vs. targets → score 0-100
export function calculateMultiPath(m: DailyMetrics): MultiPathStatus {
  const items = m.allstateItemsSold ?? 0;
  const linesQuoted = (m.allstateLobQuoted ?? 0) + (m.ivantageLinesQuoted ?? 0);
  const dials = m.dials;
  const talk = m.talkTimeMinutes;

  // Path A — Production (either items ≥ 2 OR lines ≥ 8)
  const pathAHit = items >= 2 || linesQuoted >= 8;
  const pathAProgress = Math.min(Math.max(items / 2, linesQuoted / 8) * 100, 100);

  // Path B — Activity (BOTH must be met: 150 dials AND 210 min)
  const pathBHit = dials >= 150 && talk >= 210;
  const dialPct = Math.min(dials / 150, 1);
  const talkPct = Math.min(talk / 210, 1);
  // Progress = the minimum of the two (weakest link)
  const pathBProgress = Math.min(dialPct, talkPct) * 100;

  // Path C — Service Score (targets: 3 referrals, 5 saves, 3 reviews, 2 renewals)
  const referralPct = Math.min((m.proactiveReferrals ?? 0) / 3, 1);
  const savesPct = Math.min((m.customerSaves ?? 0) / 5, 1);
  const reviewsPct = Math.min((m.policyReviews ?? 0) / 3, 1);
  const renewalPct = Math.min((m.renewalReviews ?? 0) / 2, 1);
  const pathCScore = Math.round(((referralPct + savesPct + reviewsPct + renewalPct) / 4) * 100);
  const pathCHit = pathCScore >= 75;
  const pathCLabel = pathCScore >= 75 ? "On Target" : pathCScore >= 50 ? "Building" : "Needs Work";

  // Hero Color Logic
  let heroColor: "green" | "yellow" | "red";
  if (pathAHit || pathBHit || pathCHit) {
    heroColor = "green";
  } else if (pathAProgress >= 70 || pathBProgress >= 70 || pathCScore >= 50) {
    heroColor = "yellow";
  } else {
    heroColor = "red";
  }

  return {
    pathA: { hit: pathAHit, items, linesQuoted, progress: Math.round(pathAProgress) },
    pathB: { hit: pathBHit, talkTimeMinutes: talk, dials, progress: Math.round(pathBProgress) },
    pathC: { score: pathCScore, label: pathCLabel, hit: pathCHit },
    heroColor,
  };
}

// --- Live Metrics (Bundle Rate, Close Rate, Activity Progress, Lines/HH) ---
export function calculateLiveMetrics(m: DailyMetrics, clientLogs: ClientActivityLog[]): LiveMetrics {
  // Bundle Rate: % of today's activity logs with > 1 LOB
  const todayLogs = clientLogs.filter(l => l.date === m.date);
  const bundleRate = todayLogs.length > 0
    ? Math.round((todayLogs.filter(l => l.linesOfBusiness.length > 1).length / todayLogs.length) * 100)
    : 0;

  // Close Rate: binds / quotes
  const quotes = m.quotes > 0 ? m.quotes : (m.allstateLobQuoted ?? 0);
  const binds = m.binds > 0 ? m.binds : (m.allstatePoliciesBound ?? 0);
  const closeRate = quotes > 0 ? Math.round((binds / quotes) * 100) : 0;

  // Activity Progress: avg of (dials/150) and (talkTime/210)
  const dialProg = Math.min(m.dials / 150, 1) * 100;
  const talkProg = Math.min(m.talkTimeMinutes / 210, 1) * 100;
  const activityProgress = Math.round((dialProg + talkProg) / 2);

  // Lines per Household
  const households = m.quotedHouseholds ?? 0;
  const totalLines = (m.allstateLobQuoted ?? 0) + (m.ivantageLinesQuoted ?? 0);
  const linesPerHousehold = households > 0 ? parseFloat((totalLines / households).toFixed(1)) : 0;

  return { bundleRate, closeRate, activityProgress, linesPerHousehold };
}

