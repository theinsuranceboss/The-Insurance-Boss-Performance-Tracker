import type { DailyMetrics, KPIs, ScoreBreakdown, PerformanceTier, Diagnosis, DiagnosisType, AlertLevel, RepRole, MultiPathStatus, LiveMetrics, ClientActivityLog, RoleBenchmarks, GlobalBenchmarks, CustomMetric } from "./types";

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
export const DEFAULT_BENCHMARKS: Record<RepRole, RoleBenchmarks> = {
  sales: { dials: 150, contacts: 25, quotes: 8, binds: 2, premium: 2500, talkTime: 210 },
  service: { dials: 30, contacts: 20, quotes: 1, binds: 1, premium: 1500, talkTime: 210, referrals: 2, emailsResolved: 10, policyReviews: 1, onboarding: 5, pivots: 2 },
  telemarketer: { dials: 180, contacts: 35, quotes: 0, binds: 0, premium: 0, talkTime: 120 },
  probation: { dials: 30, contacts: 20, quotes: 1, binds: 1, premium: 1500, talkTime: 210, referrals: 2, emailsResolved: 10, policyReviews: 1, onboarding: 5, pivots: 2 }
};

// --- Scoring Algorithm ---
export function calculateScore(
  m: DailyMetrics, 
  role: RepRole, 
  customBenchmarks?: GlobalBenchmarks, 
  multiplier: number = 1,
  customMetrics: CustomMetric[] = []
): ScoreBreakdown {
  const bBase = (customBenchmarks?.[role] || customBenchmarks?.sales || DEFAULT_BENCHMARKS[role] || DEFAULT_BENCHMARKS.sales);
  
  // Scale benchmarks by the number of days (multiplier)
  const b = {
    ...bBase,
    dials: bBase.dials * multiplier,
    contacts: bBase.contacts * multiplier,
    quotes: bBase.quotes * multiplier,
    binds: bBase.binds * multiplier,
    premium: bBase.premium * multiplier,
    talkTime: bBase.talkTime * multiplier,
    referrals: (bBase.referrals ?? 0) * multiplier,
    emailsResolved: (bBase.emailsResolved ?? 0) * multiplier,
    policyReviews: (bBase.policyReviews ?? 0) * multiplier,
    onboarding: (bBase.onboarding ?? 0) * multiplier,
    pivots: (bBase.pivots ?? 0) * multiplier,
  };

  // Filter custom metrics for this role
  const roleCustomMetrics = (customMetrics || []).filter(cm => cm.role === role);

  const getCustomScoreForCategory = (category: "activity" | "conversion" | "production") => {
    const cats = roleCustomMetrics.filter(cm => !cm.isDeleted && cm.categories.includes(category));
    if (cats.length === 0) return { sum: 0, count: 0 };
    let sum = 0;
    cats.forEach(cm => {
      const target = cm.target * multiplier;
      const val = m[cm.name] || 0;
      sum += target > 0 ? Math.min((val / target) * 100, 100) : 0;
    });
    return { sum, count: cats.length };
  };

  // Activity (0-100) -> 30% weight
  const dialScore = Math.min((m.dials / b.dials) * 100, 100);
  const contactScore = b.contacts > 0 ? Math.min((m.contacts / b.contacts) * 100, 100) : 0;
  const talkTimeScore = Math.min((m.talkTimeMinutes / b.talkTime) * 100, 100);
  
  const customAct = getCustomScoreForCategory("activity");
  const activityScore = (dialScore + contactScore + talkTimeScore + customAct.sum) / (3 + customAct.count);

  // Conversion (0-100) -> 30% weight
  let conversionScore = 0;
  const customConv = getCustomScoreForCategory("conversion");
  if (role !== "telemarketer") {
    const contactRate = m.dials > 0 ? m.contacts / m.dials : 0;
    const targetContactRate = b.contacts / b.dials;
    const crScore = targetContactRate > 0 ? Math.min((contactRate / targetContactRate) * 100, 100) : 0;

    const quoteToClose = m.quotes > 0 ? m.binds / m.quotes : 0;
    const targetQ2C = b.quotes > 0 ? b.binds / b.quotes : 0;
    const q2cScore = targetQ2C > 0 ? Math.min((quoteToClose / targetQ2C) * 100, 100) : 0;

    conversionScore = (crScore + q2cScore + customConv.sum) / (2 + customConv.count);
  } else {
    // Telemarketer conversion = show rate
    const showRate = m.appointments > 0 ? m.shows / m.appointments : 0;
    const baseShowScore = Math.min((showRate / 0.6) * 100, 100);
    conversionScore = (baseShowScore + customConv.sum) / (1 + customConv.count);
  }

  // Production (0-100) -> 40% weight
  let productionScore = 0;
  const customProd = getCustomScoreForCategory("production");
  if (role !== "telemarketer") {
    const bindScore = b.binds > 0 ? Math.min((m.binds / b.binds) * 100, 100) : 0;
    const premiumScore = b.premium > 0 ? Math.min((m.premium / b.premium) * 100, 100) : 0;
    productionScore = (bindScore + premiumScore + customProd.sum) / (2 + customProd.count);
  } else {
    const baseProdScore = Math.min((m.appointments / 8) * 100, 100);
    productionScore = (baseProdScore + customProd.sum) / (1 + customProd.count);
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
  if (score >= 90) return "elite";      // Green
  if (score >= 80) return "strong";     // Yellow-ish
  if (score >= 65) return "coaching";   // Yellow
  return "problem";                     // Red
}

// --- Diagnosis ---
export function diagnose(m: DailyMetrics, role: RepRole, customBenchmarks?: GlobalBenchmarks): Diagnosis[] {
  const b = (customBenchmarks?.[role] || customBenchmarks?.sales || DEFAULT_BENCHMARKS[role] || DEFAULT_BENCHMARKS.sales);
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
  coaching: { label: "AVERAGE", class: "status-warning" },
  problem: { label: "PROBLEM", class: "status-danger" },
};

// --- Multi-Path Achievement (Either/Or Production Rule) ---
// Path A (Production): 2 Items Sold OR 8 Lines Quoted → GREEN
// Path B (Activity):   210 min (3.5hr) talk time AND 150 dials → GREEN
// Path C (Service):    Avg of 4 service KPIs vs. targets → score 0-100
export function calculateMultiPath(m: DailyMetrics, role: RepRole, customBenchmarks?: GlobalBenchmarks, sourceDays?: DailyMetrics[], explicitMultiplier?: number, customMetrics: CustomMetric[] = []): MultiPathStatus {
  const bBase = (customBenchmarks?.[role] || customBenchmarks?.sales || DEFAULT_BENCHMARKS[role] || DEFAULT_BENCHMARKS.sales);
  
  // Determine multiplier
  const multiplier = explicitMultiplier || (sourceDays && sourceDays.length > 0 ? sourceDays.length : 1);
  
  // Scale benchmarks
  const b = {
    ...bBase,
    dials: bBase.dials * multiplier,
    contacts: bBase.contacts * multiplier,
    quotes: bBase.quotes * multiplier,
    binds: bBase.binds * multiplier,
    premium: bBase.premium * multiplier,
    talkTime: bBase.talkTime * multiplier,
    referrals: (bBase.referrals ?? 0) * multiplier,
    policyReviews: (bBase.policyReviews ?? 0) * multiplier,
    onboarding: (bBase.onboarding ?? 0) * multiplier,
    pivots: (bBase.pivots ?? 0) * multiplier,
  };
  const items = m.allstateItemsSold ?? 0;
  const linesQuoted = (m.allstateLobQuoted ?? 0) + (m.ivantageLinesQuoted ?? 0);
  const dials = m.dials;
  const talk = m.talkTimeMinutes;

  // Path A — Production (either items ≥ binds target OR lines ≥ quotes target)
  const pathAHit = items >= b.binds || linesQuoted >= b.quotes;
  const pathAProgress = Math.min(Math.max(items / b.binds, linesQuoted / b.quotes) * 100, 100);

  // Path B — Activity (BOTH must be met: dials target AND talkTime target)
  const pathBHit = dials >= b.dials && talk >= b.talkTime;
  const dialPct = Math.min(dials / b.dials, 1);
  const talkPct = Math.min(talk / b.talkTime, 1);
  // Progress = the minimum of the two (weakest link)
  const pathBProgress = Math.min(dialPct, talkPct) * 100;

  // Path C — Service Score (targets: referrals, customer saves (default 5), policy reviews, renewal reviews (default 2))
  const referralTarget = b.referrals ?? 3;
  const reviewTarget = b.policyReviews ?? 3;
  
  const referralPct = Math.min((m.proactiveReferrals ?? 0) / referralTarget, 1);
  const savesPct = Math.min((m.customerSaves ?? 0) / 5, 1);
  const reviewsPct = Math.min((m.policyReviews ?? 0) / reviewTarget, 1);
  const renewalPct = Math.min((m.renewalReviews ?? 0) / 2, 1);
  const pathCScore = Math.round(((referralPct + savesPct + reviewsPct + renewalPct) / 4) * 100);
  const pathCHit = pathCScore >= 75;
  const pathCLabel = pathCScore >= 75 ? "On Target" : pathCScore >= 50 ? "Building" : "Needs Work";

  // Hero Color Logic
  let heroColor: "green" | "yellow" | "red";
  if (multiplier === 1 || !sourceDays || sourceDays.length <= 1) {
    heroColor = isDayGreen(m, role, m.team) ? "green" : "red";
  } else {
    // Aggregated view
    let greenDays = 0;
    let workingDays = 0;
    sourceDays.forEach(day => {
      let dateObj;
      try {
        dateObj = typeof day.date === 'string' ? new Date(day.date + 'T00:00:00') : new Date(day.date);
      } catch {
        dateObj = new Date();
      }
      const dayOfWeek = dateObj.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        workingDays++;
        if (isDayGreen(day, role, day.team)) {
          greenDays++;
        }
      }
    });
    const percentage = workingDays > 0 ? (greenDays / workingDays) * 100 : 0;
    if (percentage >= 85) {
      heroColor = "green";
    } else if (percentage >= 60) {
      heroColor = "yellow";
    } else {
      heroColor = "red";
    }
  }

  return {
    pathA: { hit: pathAHit, items, linesQuoted, progress: Math.round(pathAProgress) },
    pathB: { hit: pathBHit, talkTimeMinutes: talk, dials, progress: Math.round(pathBProgress) },
    pathC: { score: pathCScore, label: pathCLabel, hit: pathCHit },
    heroColor,
  };
}

// --- Live Metrics (Bundle Rate, Close Rate, Activity Progress, Lines/HH) ---
export function calculateLiveMetrics(m: DailyMetrics, clientLogs: ClientActivityLog[], role: RepRole, customBenchmarks?: GlobalBenchmarks): LiveMetrics {
  const b = (customBenchmarks?.[role] || customBenchmarks?.sales || DEFAULT_BENCHMARKS[role] || DEFAULT_BENCHMARKS.sales);
  // Bundle Rate: % of today's activity logs with > 1 LOB
  const todayLogs = clientLogs.filter(l => l.date === m.date);
  const bundleRate = todayLogs.length > 0
    ? Math.round((todayLogs.filter(l => l.linesOfBusiness.length > 1).length / todayLogs.length) * 100)
    : 0;

  // Close Rate: binds / quotes
  const quotes = m.quotes > 0 ? m.quotes : (m.allstateLobQuoted ?? 0);
  const binds = m.binds > 0 ? m.binds : (m.allstatePoliciesBound ?? 0);
  const closeRate = quotes > 0 ? Math.round((binds / quotes) * 100) : 0;

  // Activity Progress: avg of (dials/target) and (talkTime/target)
  const dialProg = Math.min(m.dials / b.dials, 1) * 100;
  const talkProg = Math.min(m.talkTimeMinutes / b.talkTime, 1) * 100;
  const activityProgress = Math.round((dialProg + talkProg) / 2);

  // Lines per Household
  const households = m.quotedHouseholds ?? 0;
  const totalLines = (m.allstateLobQuoted ?? 0) + (m.ivantageLinesQuoted ?? 0);
  const linesPerHousehold = households > 0 ? parseFloat((totalLines / households).toFixed(1)) : 0;

  return { bundleRate, closeRate, activityProgress, linesPerHousehold };
}

// --- Aggregate Metrics (for MTD) ---
export function aggregateMetrics(metrics: DailyMetrics[], customMetrics: CustomMetric[] = []): DailyMetrics {
  const initial: DailyMetrics = {
    id: "aggregate",
    repId: metrics[0]?.repId || "",
    date: "MTD",
    checkpoint: "eod",
    dials: 0,
    contacts: 0,
    talkTimeMinutes: 0,
    leads: 0,
    quotes: 0,
    binds: 0,
    premium: 0,
    endorsements: 0,
    retention: 0,
    crossSells: 0,
    appointments: 0,
    shows: 0,
    itemsPerPolicy: 0,
    saves: 0,
    transfers: 0,
    allstateItemsSold: 0,
    allstatePoliciesBound: 0,
    quotedHouseholds: 0,
    allstateLobQuoted: 0,
    ivantageLinesQuoted: 0,
    proactiveReferrals: 0,
    pivots: 0,
    onboarding: 0,
    customerSaves: 0,
    policyReviews: 0,
    renewalReviews: 0,
    inboundCalls: 0,
    outboundCalls: 0,
    emailsResolved: 0,
    googleReviews: 0,
    lifeReferrals: 0,
    allstateQuotedHHs: 0,
    splQuoted: 0,
    splItems: 0,
    ricochetCalls: 0,
    ricochetTalkTime: 0,
    ivantageSold: 0,
    inboundTransfer: 0,
  };

  const summed = metrics.reduce((acc, m) => ({
    ...acc,
    dials: acc.dials + (m.dials || 0),
    contacts: acc.contacts + (m.contacts || 0),
    talkTimeMinutes: acc.talkTimeMinutes + (m.talkTimeMinutes || 0),
    leads: acc.leads + (m.leads || 0),
    quotes: acc.quotes + (m.quotes || 0),
    binds: acc.binds + (m.binds || 0),
    premium: acc.premium + (m.premium || 0),
    endorsements: acc.endorsements + (m.endorsements || 0),
    crossSells: acc.crossSells + (m.crossSells || 0),
    appointments: acc.appointments + (m.appointments || 0),
    shows: acc.shows + (m.shows || 0),
    saves: acc.saves + (m.saves || 0),
    transfers: acc.transfers + (m.transfers || 0),
    allstateItemsSold: acc.allstateItemsSold + (m.allstateItemsSold || 0),
    allstatePoliciesBound: acc.allstatePoliciesBound + (m.allstatePoliciesBound || 0),
    quotedHouseholds: acc.quotedHouseholds + (m.quotedHouseholds || 0),
    allstateLobQuoted: acc.allstateLobQuoted + (m.allstateLobQuoted || 0),
    ivantageLinesQuoted: acc.ivantageLinesQuoted + (m.ivantageLinesQuoted || 0),
    proactiveReferrals: acc.proactiveReferrals + (m.proactiveReferrals || 0),
    pivots: (acc.pivots || 0) + (m.pivots || 0),
    onboarding: (acc.onboarding || 0) + (m.onboarding || 0),
    customerSaves: acc.customerSaves + (m.customerSaves || 0),
    policyReviews: acc.policyReviews + (m.policyReviews || 0),
    renewalReviews: acc.renewalReviews + (m.renewalReviews || 0),
    inboundCalls: acc.inboundCalls + (m.inboundCalls || 0),
    outboundCalls: acc.outboundCalls + (m.outboundCalls || 0),
    emailsResolved: acc.emailsResolved + (m.emailsResolved || 0),
    googleReviews: acc.googleReviews + (m.googleReviews || 0),
    lifeReferrals: acc.lifeReferrals + (m.lifeReferrals || 0),
    allstateQuotedHHs: acc.allstateQuotedHHs + (m.allstateQuotedHHs || 0),
    splQuoted: acc.splQuoted + (m.splQuoted || 0),
    splItems: acc.splItems + (m.splItems || 0),
    neglectedTodos: (acc.neglectedTodos || 0) + (m.neglectedTodos || 0),
    cancelRewritePolicies: (acc.cancelRewritePolicies || 0) + (m.cancelRewritePolicies || 0),
    successDay: (acc.successDay as any || 0) + (m.successDay ? 1 : 0),
    googleReviewObtained: (acc.googleReviewObtained as any || 0) + (m.googleReviewObtained ? 1 : 0),
    clientReferralReceived: (acc.clientReferralReceived as any || 0) + (m.clientReferralReceived ? 1 : 0),
    lifeRetirementReferralMade: (acc.lifeRetirementReferralMade as any || 0) + (m.lifeRetirementReferralMade ? 1 : 0),
    sgOppsCreated: (acc.sgOppsCreated || 0) + (m.sgOppsCreated || 0),
    sgLifeReferralsSent: (acc.sgLifeReferralsSent || 0) + (m.sgLifeReferralsSent || 0),
    sgTotalQuotedHHs: (acc.sgTotalQuotedHHs || 0) + (m.sgTotalQuotedHHs || 0),
    sgCrossSellQuotedHHs: (acc.sgCrossSellQuotedHHs || 0) + (m.sgCrossSellQuotedHHs || 0),
    sgCrossSellQuotedByOthers: (acc.sgCrossSellQuotedByOthers || 0) + (m.sgCrossSellQuotedByOthers || 0),
    sgOutboundGrossSellsBySelf: (acc.sgOutboundGrossSellsBySelf || 0) + (m.sgOutboundGrossSellsBySelf || 0),
    sgInboundGrossSellsBySelf: (acc.sgInboundGrossSellsBySelf || 0) + (m.sgInboundGrossSellsBySelf || 0),
    sgReferralHHs: (acc.sgReferralHHs || 0) + (m.sgReferralHHs || 0),
    sgReferralsQuotedBySelf: (acc.sgReferralsQuotedBySelf || 0) + (m.sgReferralsQuotedBySelf || 0),
    sgReferralsQuotedByOthers: (acc.sgReferralsQuotedByOthers || 0) + (m.sgReferralsQuotedByOthers || 0),
    sgOutboundQuotedHHs: (acc.sgOutboundQuotedHHs || 0) + (m.sgOutboundQuotedHHs || 0),
    sgOutboundNewProspectQuotedByOthers: (acc.sgOutboundNewProspectQuotedByOthers || 0) + (m.sgOutboundNewProspectQuotedByOthers || 0),
    ivantageSold: (acc.ivantageSold || 0) + (m.ivantageSold || 0),
    inboundTransfer: (acc.inboundTransfer || 0) + (m.inboundTransfer || 0),
  }), initial);

  // Add custom metrics aggregation
  (customMetrics || []).filter(cm => !cm.isDeleted).forEach(cm => {
    summed[cm.name] = metrics.reduce((acc, m) => acc + (m[cm.name] || 0), 0);
  });

  // Averages/Ratios
  summed.itemsPerPolicy = summed.allstatePoliciesBound > 0
    ? parseFloat((summed.allstateItemsSold / summed.allstatePoliciesBound).toFixed(1))
    : 0;

  if (metrics.length > 0) {
    summed.retention = metrics.reduce((acc, m) => acc + (m.retention || 0), 0) / metrics.length;
  }

  return summed;
}

export function isDayGreen(m: any, role: string, team?: string): boolean {
  let effectiveRole = role;
  if (role === 'probation') {
    const isSalesTeam = team && team.toLowerCase().includes('sales');
    effectiveRole = isSalesTeam ? 'sales' : 'service';
  }

  if (effectiveRole === 'sales') {
    const items = m.binds || 0;
    const quotes = m.quotes || 0;
    const dials = m.dials || 0;
    const talkTime = m.talkTimeMinutes || 0;

    if (items >= 2) return true;
    if (quotes >= 8 && dials >= 150 && talkTime >= 210) return true;
    return false;
  } else {
    // CX-Pro / Service
    const talkTime = m.talkTimeMinutes || 0;
    const totalCalls = m.dials || 0;
    const emailsText = m.emailsResolved || 0;
    const pivots = m.proactiveReferrals || 0;

    let met = 0;
    if (talkTime >= 210) met++;
    if (totalCalls >= 30) met++;
    if (emailsText >= 10) met++;
    if (pivots >= 2) met++;

    return met >= 3;
  }
}

export function getGreenMetricsCount(m: any, role: string, team?: string) {
  let effectiveRole = role;
  if (role === 'probation') {
    const isSalesTeam = team && team.toLowerCase().includes('sales');
    effectiveRole = isSalesTeam ? 'sales' : 'service';
  }

  if (effectiveRole === 'sales') {
    const items = m.binds || 0;
    const quotes = m.quotes || 0;
    const dials = m.dials || 0;
    const talkTime = m.talkTimeMinutes || 0;

    const list = [
      { label: 'Items', met: items >= 2, val: items, target: 2 },
      { label: 'Quotes', met: quotes >= 8, val: quotes, target: 8 },
      { label: 'Talk Time (Min)', met: talkTime >= 210, val: talkTime, target: 210 },
      { label: 'Dials', met: dials >= 150, val: dials, target: 150 }
    ];

    const isGreen = items >= 2 || (quotes >= 8 && dials >= 150 && talkTime >= 210);

    return {
      met: isGreen ? 4 : list.filter(item => item.met).length,
      isGreen,
      total: 4,
      list
    };
  } else {
    // CX-Pro / Service
    const talkTime = m.talkTimeMinutes || 0;
    const totalCalls = m.dials || 0;
    const emailsText = m.emailsResolved || 0;
    const pivots = m.proactiveReferrals || 0;

    const list = [
      { label: 'Talk Time (Min)', met: talkTime >= 210, val: talkTime, target: 210 },
      { label: 'Total Calls', met: totalCalls >= 30, val: totalCalls, target: 30 },
      { label: 'Emails/Text Messages', met: emailsText >= 10, val: emailsText, target: 10 },
      { label: 'Pivots', met: pivots >= 2, val: pivots, target: 2 }
    ];

    const metCount = list.filter(item => item.met).length;
    const isGreen = metCount >= 3;

    return {
      met: metCount,
      isGreen,
      total: 4,
      list
    };
  }
}

export function checkIncentiveStatus(logs: any[], role: string, team?: string, selectedDateStr?: string) {
  const refDate = selectedDateStr ? new Date(selectedDateStr + 'T00:00:00') : new Date();
  const year = refDate.getFullYear();
  const month = refDate.getMonth();
  
  // Calculate total working days in the month
  const lastDay = new Date(year, month + 1, 0).getDate();
  let totalWorkingDays = 0;
  for (let d = 1; d <= lastDay; d++) {
    const dayOfWeek = new Date(year, month, d).getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      totalWorkingDays++;
    }
  }

  // Count green days in logs for this month
  let greenDays = 0;
  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;
  
  logs.forEach(log => {
    if (log.date && log.date.startsWith(monthPrefix)) {
      const logDateObj = new Date(log.date + 'T00:00:00');
      const logDayOfWeek = logDateObj.getDay();
      if (logDayOfWeek !== 0 && logDayOfWeek !== 6) {
        if (isDayGreen(log, role, team)) {
          greenDays++;
        }
      }
    }
  });

  const percentage = totalWorkingDays > 0 ? (greenDays / totalWorkingDays) * 100 : 0;
  const qualified = percentage >= 85;

  return {
    greenDays,
    totalWorkingDays,
    percentage: Math.round(percentage * 10) / 10,
    qualified
  };
}


