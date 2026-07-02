import type { Rep, DailyMetrics, Contact } from "./types";

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateReps(): Rep[] {
  return [
    { id: "rep-tracy", name: "Tracy", role: "sales", team: "Manager", password: "password123" },
    { id: "rep-auna", name: "Auna", role: "sales", team: "Sales", password: "password123" },
    { id: "rep-jess", name: "Jess", role: "sales", team: "Sales", password: "password123" },
    { id: "rep-ashlee", name: "Ashlee", role: "sales", team: "Sales", password: "password123" },
    { id: "rep-jayden", name: "Jayden", role: "sales", team: "Sales", password: "password123" },
    { id: "rep-melissa", name: "Melissa", role: "service", team: "Service", password: "password123" },
    { id: "rep-jenn", name: "Jenn", role: "service", team: "Service", password: "password123" },
  ];
}

export function generateDailyMetrics(repId: string, role: Rep["role"], date: string, checkpoint: "midday" | "eod" = "eod"): DailyMetrics {
  const factor = checkpoint === "midday" ? 0.5 : 1;
  const variance = () => 0.6 + Math.random() * 0.8;

  const base = {
    sales: { dials: 80, contacts: 20, leads: 10, quotes: 8, binds: 3, premium: 3000, talkTime: 180, saves: 0, transfers: 0 },
    service: { dials: 40, contacts: 20, leads: 6, quotes: 5, binds: 2, premium: 1500, talkTime: 240, saves: 3, transfers: 5 },
    telemarketer: { dials: 120, contacts: 20, leads: 5, quotes: 0, binds: 0, premium: 0, talkTime: 120, saves: 0, transfers: 0 },
  }[role];

  const dials = Math.round(base.dials * factor * variance());
  const contacts = Math.min(dials, Math.round(base.contacts * factor * variance()));
  const leads = Math.min(contacts, Math.round(base.leads * factor * variance()));
  const quotes = Math.min(leads, Math.round(base.quotes * factor * variance()));
  const binds = Math.min(quotes, Math.round(base.binds * factor * variance()));

  return {
    id: `${repId}-${date}-${checkpoint}`,
    repId,
    date,
    checkpoint,
    dials,
    contacts,
    talkTimeMinutes: Math.round(base.talkTime * factor * variance()),
    leads,
    quotes,
    binds,
    premium: Math.round(base.premium * factor * variance()),
    endorsements: role === "service" ? rand(2, 6) : 0,
    retention: role === "service" ? rand(85, 98) : 0,
    crossSells: role === "service" ? rand(0, 3) : 0,
    saves: role === "service" ? rand(1, 5) : 0,
    transfers: role === "service" ? rand(2, 8) : 0,
    appointments: role === "telemarketer" ? rand(4, 12) : 0,
    shows: role === "telemarketer" ? rand(2, 8) : 0,
    itemsPerPolicy: role !== "telemarketer" ? +(1 + Math.random() * 2.5).toFixed(1) : 0,
    wentWell: factor === 1 ? ["Great engagement on cold calls.", "Closed a big auto bundle.", "Pipeline is looking solid."][rand(0, 2)] : "",
    struggled: factor === 1 ? ["Getting past gatekeepers.", "Price objections on home policies.", "Reached a lot of voicemails."][rand(0, 2)] : "",
    objection: factor === 1 ? ["'I just renewed yesterday'", "'Too expensive'", "'Send me an email'"][rand(0, 2)] : "",
    handled: factor === 1 ? ["Pivoted to value over price.", "Set a firm callback task.", "Offered a higher deductible option."][rand(0, 2)] : "",
    improveTomorrow: factor === 1 ? ["Make 20 more dials before 10 AM.", "Ask for referrals on every bind.", "Improve tonality on openers."][rand(0, 2)] : "",
  };
}

export function generateWeekData(rep: Rep): DailyMetrics[] {
  const days: DailyMetrics[] = [];
  const today = new Date();
  for (let i = 4; i >= 1; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    days.push(generateDailyMetrics(rep.id, rep.role, dateStr, "eod"));
  }
  return days;
}

export function generateContacts(repId: string, count: number): Contact[] {
  const fnames = ["John", "Sarah", "Michael", "Emma", "David", "Jessica", "James", "Emily", "Robert", "Olivia"];
  const lnames = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez"];
  
  const contacts: Contact[] = [];
  for (let i = 0; i < count; i++) {
    const statusRand = Math.random();
    const status = statusRand > 0.8 ? "Bound" : statusRand > 0.4 ? "Quoted" : "Contacted";
    const premium = status !== "Contacted" ? rand(400, 3500) : 0;
    
    contacts.push({
      id: `${repId}-contact-${i}`,
      repId,
      clientName: `${fnames[rand(0, 9)]} ${lnames[rand(0, 9)]}`,
      status,
      premium,
      date: new Date(Date.now() - rand(0, 7) * 86400000).toISOString().split("T")[0],
    });
  }
  return contacts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}
