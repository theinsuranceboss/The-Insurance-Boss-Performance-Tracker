import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import {
  Activity, ArrowRight, BarChart3, Users, ShieldCheck,
  CheckCircle, TrendingUp, ClipboardList, Target, Award,
  Phone, MessageSquare, DollarSign, Zap, Eye, Lock,
  ChevronRight
} from "lucide-react";
import { useAppStore } from "@/lib/useAppStore";

const PRIMARY = "#0033a0";
const ACCENT = "#45bce5";

/* ── Animated orb background ── */
function AnimatedBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none">
      {/* Base gradient */}
      <div className="absolute inset-0" style={{
        background: "linear-gradient(135deg, #e8f0ff 0%, #f0faff 40%, #e0f5ff 70%, #eef4ff 100%)"
      }} />

      {/* Large blurred orbs */}
      <div className="animate-orb-1 absolute -top-32 -left-32 w-[600px] h-[600px] rounded-full opacity-30"
        style={{ background: `radial-gradient(circle, ${ACCENT} 0%, transparent 70%)`, filter: "blur(60px)" }} />
      <div className="animate-orb-2 absolute -bottom-40 -right-20 w-[700px] h-[700px] rounded-full opacity-25"
        style={{ background: `radial-gradient(circle, ${PRIMARY} 0%, transparent 70%)`, filter: "blur(80px)" }} />
      <div className="animate-orb-3 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full opacity-20"
        style={{ background: `radial-gradient(circle, ${ACCENT} 0%, transparent 70%)`, filter: "blur(50px)" }} />

      {/* Floating particles */}
      {Array.from({ length: 18 }).map((_, i) => (
        <div
          key={i}
          className="absolute rounded-full"
          style={{
            width: `${4 + (i % 5) * 3}px`,
            height: `${4 + (i % 5) * 3}px`,
            left: `${(i * 17 + 5) % 95}%`,
            top: `${(i * 23 + 10) % 90}%`,
            background: i % 2 === 0 ? PRIMARY : ACCENT,
            opacity: 0.12 + (i % 4) * 0.06,
            animation: `drift-up ${6 + (i % 5) * 2}s ease-in-out ${i * 0.8}s infinite`,
          }}
        />
      ))}

      {/* Subtle grid overlay */}
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: `linear-gradient(${PRIMARY} 1px, transparent 1px), linear-gradient(90deg, ${PRIMARY} 1px, transparent 1px)`,
        backgroundSize: "60px 60px"
      }} />
    </div>
  );
}

export default function Landing() {
  const mainAppLogo = useAppStore((state) => state.mainAppLogo);

  return (
    <div className="min-h-screen text-foreground selection:bg-primary/30 overflow-x-hidden">
      <AnimatedBackground />

      {/* ── Navigation ── */}
      <nav className="sticky top-0 z-50 bg-white/60 backdrop-blur-xl border-b border-white/50 shadow-sm px-6 md:px-12 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            {mainAppLogo ? (
              <img src={mainAppLogo} alt="Logo" className="w-10 h-10 object-contain rounded-full" />
            ) : (
              <Activity className="w-8 h-8" style={{ color: PRIMARY }} />
            )}
            <span className="text-lg font-black tracking-tight" style={{ color: PRIMARY }}>
              Dwyer <span className="text-foreground">Insurance Group</span>
            </span>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" asChild className="hidden sm:flex border-border bg-white/70 hover:bg-white">
              <Link to="/login">Login</Link>
            </Button>
            <Button asChild className="text-white font-bold shadow-lg" style={{ backgroundColor: PRIMARY }}>
              <Link to="/login">Access Dashboard <ArrowRight className="ml-1 w-4 h-4" /></Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="pt-28 pb-32 px-6 md:px-12 max-w-7xl mx-auto flex flex-col items-center text-center">
        {/* Live pill */}
        <div className="hero-section-anim inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-sm font-semibold mb-8 bg-white/60 backdrop-blur-sm shadow-sm"
          style={{ borderColor: `${ACCENT}60`, color: PRIMARY }}>
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: ACCENT }}></span>
            <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: ACCENT }}></span>
          </span>
          Built for Insurance Sales Teams
        </div>

        <h1 className="hero-section-anim-delay text-5xl md:text-7xl font-black tracking-tight max-w-5xl mb-4 leading-tight">
          The Performance Command Center
          <br />
          <span className="animate-shimmer-text">for Insurance Teams</span>
        </h1>

        <p className="hero-section-anim-delay2 text-xl text-muted-foreground max-w-2xl mb-10 leading-relaxed">
          Stop guessing. Start winning. Track every dial, contact, quote, and bind in real time —
          with automated scoring, leaderboards, and daily accountability reports that drive elite performance.
        </p>

        <div className="hero-section-anim-delay2 flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" asChild className="text-white font-bold px-10 text-lg shadow-xl hover:shadow-2xl transition-shadow" style={{ backgroundColor: PRIMARY }}>
            <Link to="/login">
              Access Dashboard <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
          </Button>
        </div>

        {/* Stat bar */}
        <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6 w-full max-w-3xl">
          {[
            { value: "3-Pillar", label: "Scoring System" },
            { value: "100%", label: "Accountability Driven" },
            { value: "Real-Time", label: "Dashboard Updates" },
            { value: "All Roles", label: "Sales, Service & More" },
          ].map((s) => (
            <div key={s.label} className="text-center bg-white/50 backdrop-blur-sm rounded-2xl py-5 px-4 border border-white/70 shadow-sm">
              <p className="text-2xl font-black" style={{ color: PRIMARY }}>{s.value}</p>
              <p className="text-xs text-muted-foreground mt-1 font-medium">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Feature Grid ── */}
      <section className="py-24 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm font-bold uppercase tracking-widest mb-3" style={{ color: ACCENT }}>Everything in one place</p>
            <h2 className="text-4xl font-black mb-4">Built to Eliminate Excuses</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Every feature exists for one reason — to make your team perform at their absolute highest level, every single day.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: <BarChart3 />, title: "Live Leaderboard", desc: "Every rep ranked by their weighted score in real time. Spot who's winning and who needs a coaching conversation instantly." },
              { icon: <ClipboardList />, title: "End-of-Day Reports", desc: "Reps log their numbers every evening. Submissions feed directly into the leaderboard and score. Zero spreadsheets." },
              { icon: <Target />, title: "3-Pillar Scoring", desc: "Activity (30%), Conversion (30%), and Production (40%) scored against benchmarks into one unambiguous daily score." },
              { icon: <TrendingUp />, title: "Weekly Trend Charts", desc: "7-day performance history visualized. Spot momentum, regressions, and patterns at a glance." },
              { icon: <Users />, title: "Team Analytics", desc: "Aggregate team stats — total dials, premium, contact rate — with automatic top/lowest performer highlights." },
              { icon: <Award />, title: "Performance Tiers", desc: "Elite, Strong, Average, Underperforming — every rep auto-classified daily so standards are never negotiable." },
            ].map((f) => (
              <div key={f.title} className="group p-7 rounded-2xl bg-white/60 backdrop-blur-sm border border-white/80 shadow-sm hover:shadow-xl hover:border-primary/30 hover:-translate-y-1 transition-all duration-300">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-5 text-white transition-transform group-hover:scale-110" style={{ backgroundColor: PRIMARY }}>
                  {f.icon}
                </div>
                <h3 className="text-lg font-bold mb-2">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── EOD Form Preview ── */}
      <section className="py-24 px-6 md:px-12">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest mb-4" style={{ color: ACCENT }}>End-of-Day Report</p>
            <h2 className="text-4xl font-black mb-6 leading-tight">
              Reps Log Their Own Numbers —<br />
              <span style={{ color: PRIMARY }}>You Hold Them to It</span>
            </h2>
            <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
              Every evening, each rep submits a structured report. Numbers auto-score and feed directly into the leaderboard. No manager data entry required.
            </p>
            <ul className="space-y-4">
              {[
                { icon: <Phone className="w-4 h-4" />, text: "Activity: Dials, Contacts, Contact Rate %, Talk Time" },
                { icon: <DollarSign className="w-4 h-4" />, text: "Production: Quotes, Binds, Quote-to-Close %, Premium" },
                { icon: <MessageSquare className="w-4 h-4" />, text: "Accountability: 5 qualitative questions for management review" },
                { icon: <Zap className="w-4 h-4" />, text: "Live score preview before submission" },
              ].map((item) => (
                <li key={item.text} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center text-white mt-0.5" style={{ backgroundColor: ACCENT }}>
                    {item.icon}
                  </div>
                  <span className="text-sm leading-relaxed text-foreground">{item.text}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Glassmorphism mock card */}
          <div className="bg-white/70 backdrop-blur-xl border border-white/80 rounded-3xl shadow-2xl p-8 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">EOD Report</h3>
              <span className="text-xs px-2.5 py-1 rounded-full text-white font-semibold" style={{ backgroundColor: ACCENT }}>Live Preview</span>
            </div>
            {[
              { label: "Number of Dials *", val: "100" },
              { label: "Number of Contacts *", val: "22" },
            ].map((f) => (
              <div key={f.label} className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">{f.label}</label>
                <div className="rounded-lg border border-border bg-white/80 px-3 py-2 text-sm text-foreground font-mono">{f.val}</div>
              </div>
            ))}
            <div className="rounded-xl border px-4 py-3 flex items-center justify-between" style={{ background: `${PRIMARY}10`, borderColor: `${PRIMARY}25` }}>
              <span className="text-xs font-semibold text-muted-foreground">Contact Rate (Auto-Calc)</span>
              <span className="font-mono font-black text-2xl" style={{ color: PRIMARY }}>22.0%</span>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">What went well today?</label>
              <div className="rounded-lg border border-border bg-white/80 px-3 py-2.5 text-sm text-muted-foreground italic min-h-[52px]">Closed a big auto bundle at end of day.</div>
            </div>
            <div className="w-full rounded-xl py-3 text-sm font-bold text-white text-center shadow-md" style={{ backgroundColor: PRIMARY }}>
              Submit EOD Report ✓
            </div>
          </div>
        </div>
      </section>

      {/* ── Roles ── */}
      <section className="py-24 px-6 md:px-12" style={{ background: "rgba(0,51,160,0.04)" }}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm font-bold uppercase tracking-widest mb-3" style={{ color: ACCENT }}>Every Role, One System</p>
            <h2 className="text-4xl font-black mb-4">Designed for Your Whole Team</h2>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              Different roles have different metrics. The Tracker adapts automatically.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { role: "Sales Reps", color: PRIMARY, metrics: ["Dials & Contacts", "Quotes & Binds", "Quote-to-Close %", "Premium Written ($)", "Contact Rate %"], desc: "Full pipeline from first dial to bound policy." },
              { role: "Service Reps", color: ACCENT, metrics: ["Inbound Contacts", "Saves & Retention", "Transfers to Sales", "Endorsements", "Cross-Sells"], desc: "Saves, retention wins, and transfers that fuel sales growth." },
              { role: "Managers", color: "#1e3a5f", metrics: ["Team Leaderboard", "Drill-Down Profiles", "Team Analytics", "Scoring Engine", "Accountability Review"], desc: "Bird's-eye command center to coach and elevate the whole team." },
            ].map((r) => (
              <div key={r.role} className="bg-white/65 backdrop-blur-sm border border-white/80 rounded-2xl p-7 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-10 h-10 rounded-xl mb-5 flex items-center justify-center text-white font-black text-sm" style={{ backgroundColor: r.color }}>{r.role[0]}</div>
                <h3 className="text-xl font-black mb-2">{r.role}</h3>
                <p className="text-sm text-muted-foreground mb-5 leading-relaxed">{r.desc}</p>
                <ul className="space-y-2">
                  {r.metrics.map((m) => (
                    <li key={m} className="flex items-center gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 flex-shrink-0" style={{ color: r.color }} /> {m}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 5 Accountability Questions ── */}
      <section className="py-24 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm font-bold uppercase tracking-widest mb-3" style={{ color: ACCENT }}>Culture of Accountability</p>
            <h2 className="text-4xl font-black mb-4">5 Questions That Change Everything</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Each rep answers five targeted questions every day. Managers review them in the drill-down. Patterns surface fast.
            </p>
          </div>
          <div className="grid md:grid-cols-5 gap-4">
            {[
              { q: "What went well today?", color: PRIMARY },
              { q: "What did you struggle with?", color: ACCENT },
              { q: "Biggest objection faced?", color: "#f87000" },
              { q: "How did you handle it?", color: PRIMARY },
              { q: "What will you improve tomorrow?", color: "#1e3a5f" },
            ].map((item, i) => (
              <div key={i} className="rounded-2xl p-5 bg-white/60 backdrop-blur-sm border-l-4 shadow-sm border border-white/80 hover:shadow-md transition-shadow"
                style={{ borderLeftColor: item.color }}>
                <span className="text-xs font-black uppercase mb-2 block" style={{ color: item.color }}>Q{i + 1}</span>
                <p className="text-sm font-semibold leading-snug">{item.q}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Manager Tools ── */}
      <section className="py-24 px-6 md:px-12" style={{ background: "rgba(69,188,229,0.06)" }}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm font-bold uppercase tracking-widest mb-3" style={{ color: ACCENT }}>Manager-First Design</p>
            <h2 className="text-4xl font-black mb-4">Absolute Oversight. Zero Guessing.</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              { icon: <Eye />, title: "Full Team Leaderboard", desc: "Every rep ranked by final score with tier badges. Drill into any rep with one click for the full breakdown." },
              { icon: <BarChart3 />, title: "Team Analytics Dashboard", desc: "Total dials, premium, contacts across the whole team. Top performer and coaching flag auto-identified daily." },
              { icon: <ShieldCheck />, title: "Accountability Review", desc: "Read each rep's daily answers — struggles, objections, improvement plan — without a single meeting." },
              { icon: <Lock />, title: "Role-Based Access", desc: "Managers see everything. Reps see only their own profile. Each role gets a precisely tailored experience." },
            ].map((f) => (
              <div key={f.title} className="flex gap-5 p-7 rounded-2xl bg-white/65 backdrop-blur-sm border border-white/80 shadow-sm hover:shadow-md hover:border-primary/30 transition-all">
                <div className="w-11 h-11 rounded-xl flex-shrink-0 flex items-center justify-center text-white" style={{ backgroundColor: PRIMARY }}>{f.icon}</div>
                <div>
                  <h3 className="font-bold text-lg mb-1">{f.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-28 px-6 md:px-12 text-center relative overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${PRIMARY} 0%, #0055cc 50%, ${PRIMARY} 100%)` }}>
        {/* CTA orbs */}
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-20 -translate-y-1/3 translate-x-1/3"
          style={{ background: `radial-gradient(circle, ${ACCENT}, transparent)`, filter: "blur(40px)" }} />
        <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full opacity-15 translate-y-1/3 -translate-x-1/3"
          style={{ background: `radial-gradient(circle, ${ACCENT}, transparent)`, filter: "blur(40px)" }} />
        <div className="relative max-w-3xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-black text-white mb-5 leading-tight">
            Ready to Transform Your Team's Performance?
          </h2>
          <p className="text-white/75 text-lg mb-10">
            Log in and start tracking what matters. The first team to embrace accountability wins.
          </p>
          <Button size="lg" asChild className="font-black px-10 text-lg bg-white hover:bg-white/90 shadow-2xl transition-shadow"
            style={{ color: PRIMARY }}>
            <Link to="/login">Access Dashboard <ChevronRight className="ml-1 w-5 h-5" /></Link>
          </Button>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="py-8 px-6 md:px-12 border-t border-border text-center text-sm text-muted-foreground bg-white/50 backdrop-blur-sm">
        <p>© 2025 Dwyer Insurance Group · Performance Tracker · All rights reserved.</p>
      </footer>
    </div>
  );
}
