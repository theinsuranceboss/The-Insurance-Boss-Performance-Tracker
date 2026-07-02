import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Activity, ArrowRight } from "lucide-react";
import { useAppStore } from "@/lib/useAppStore";

const PRIMARY = "#0033a0";
const ACCENT = "#45bce5";

/* ── Animated orb background ── */
function AnimatedBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none">
      {/* Base gradient */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: "linear-gradient(135deg, #e8f0ff 0%, #f0faff 40%, #e0f5ff 70%, #eef4ff 100%)"
      }} />

      {/* Large blurred orbs */}
      <div className="animate-orb-1 absolute -top-32 -left-32 w-[600px] h-[600px] rounded-full opacity-30 pointer-events-none"
        style={{ background: `radial-gradient(circle, ${ACCENT} 0%, transparent 70%)`, filter: "blur(60px)" }} />
      <div className="animate-orb-2 absolute -bottom-40 -right-20 w-[700px] h-[700px] rounded-full opacity-25 pointer-events-none"
        style={{ background: `radial-gradient(circle, ${PRIMARY} 0%, transparent 70%)`, filter: "blur(80px)" }} />
      <div className="animate-orb-3 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full opacity-20 pointer-events-none"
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
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{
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
            {/* The Login button now just goes to the performance login, or maybe we can remove this and let them choose from the page */}
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 md:px-12 pt-12">
        {/* ── Hero ── */}
        <section className="pt-10 pb-32 flex flex-col items-center text-center relative z-10">


          <h1 className="hero-section-anim-delay text-5xl md:text-7xl font-black tracking-tight max-w-5xl mb-4 leading-tight">
            The Performance Command Center
            <br />
            <span className="animate-shimmer-text">for Insurance Teams</span>
          </h1>

          <p className="hero-section-anim-delay2 text-xl text-muted-foreground max-w-2xl mb-10 leading-relaxed">
            Track every dial, contact, quote, and bind in real time
            with automated scoring, leaderboards, and daily accountability reports that drive elite performance.
          </p>

          <div className="hero-section-anim-delay2 flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild className="text-white font-bold px-10 text-lg shadow-xl hover:shadow-2xl transition-shadow" style={{ backgroundColor: PRIMARY }}>
              <Link to="/login">
                Access Performance Dashboard <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            </Button>
          </div>


        </section>
      </div>


    </div>
  );
}
