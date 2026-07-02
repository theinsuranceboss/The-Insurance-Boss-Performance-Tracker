import type { Rep, DailyMetrics, Contact } from "./types";

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateReps(): Rep[] {
  return [
    { id: "rep-jess", name: "Jess", role: "sales", team: "Sales", password: "password" },
    { id: "rep-melissa", name: "Melissa", role: "service", team: "Service", password: "password" },
    { id: "rep-jayden", name: "Jayden", role: "sales", team: "Sales", password: "password" },
    { id: "rep-ashlee", name: "Ashlee", role: "sales", team: "Sales", password: "password" },
    { id: "rep-auna", name: "Auna", role: "sales", team: "Sales", password: "password" },
    { id: "rep-jenn", name: "Jennifer", role: "service", team: "Service", password: "password" },
    { id: "rep-kiara", name: "Kiara", role: "service", team: "Service", password: "password" },
  ];
}

export function generateDailyMetrics(repId: string, role: Rep["role"], date: string, checkpoint: "midday" | "eod" = "eod"): DailyMetrics {
  const factor = checkpoint === "midday" ? 0.5 : 1;

  // Deterministic variance based on repId and date
  const seed = repId.split('').reduce((a, b) => a + b.charCodeAt(0), 0) + date.split('-').reduce((a, b) => a + parseInt(b), 0);
  const deterministicRandom = (offset: number) => {
    const x = Math.sin(seed + offset) * 10000;
    return x - Math.floor(x);
  };

  const variance = (offset: number) => 0.7 + deterministicRandom(offset) * 0.6;

  const benchmarks: any = {
    sales: { dials: 80, contacts: 20, leads: 10, quotes: 8, binds: 3, premium: 3000, talkTime: 180, saves: 0, transfers: 0 },
    service: { dials: 40, contacts: 20, leads: 6, quotes: 5, binds: 2, premium: 1500, talkTime: 240, saves: 3, transfers: 5 },
    telemarketer: { dials: 120, contacts: 20, leads: 5, quotes: 0, binds: 0, premium: 0, talkTime: 120, saves: 0, transfers: 0 },
  };
  const base = benchmarks[role] || benchmarks.sales;

  const dials = Math.round(base.dials * factor * variance(1));
  const contacts = Math.min(dials, Math.round(base.contacts * factor * variance(2)));
  const leads = Math.min(contacts, Math.round(base.leads * factor * variance(3)));
  const quotes = Math.min(leads, Math.round(base.quotes * factor * variance(4)));
  const binds = Math.min(quotes, Math.round(base.binds * factor * variance(5)));

  return {
    id: `${repId}-${date}-${checkpoint}`,
    repId,
    date,
    checkpoint,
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
    saves: 0,
    transfers: 0,
    appointments: 0,
    shows: 0,
    itemsPerPolicy: 0,
    wentWell: "",
    struggled: "",
    objection: "",
    handled: "",
    improveTomorrow: "",
  };
}

export function generateWeekData(rep: Rep): DailyMetrics[] {
  const days: DailyMetrics[] = [];
  const today = new Date();
  // Generate data for the 4 days PRIOR to today only
  for (let i = 4; i >= 1; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    days.push(generateDailyMetrics(rep.id, rep.role, dateStr, "eod"));
  }
  return days;
}

export function generateContacts(repId: string, count: number): Contact[] {
  return [];
}
