import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { Users, Wifi, Film, Tag, TrendingUp, Globe, Clock, ChevronRight, Activity, CreditCard } from "lucide-react";

const VisitorEntity = base44.entities.Visitor;
const MovieEntity = base44.entities.Movie;
const PromotionEntity = base44.entities.Promotion;
const ONLINE_THRESHOLD_MS = 45000;

const AVATAR_COLORS = [
  "from-amber-500 to-orange-600", "from-rose-500 to-pink-600", "from-violet-500 to-purple-600",
  "from-sky-500 to-blue-600", "from-emerald-500 to-green-600", "from-fuchsia-500 to-pink-600",
  "from-cyan-500 to-teal-600", "from-indigo-500 to-blue-600",
];
function colorFor(id) { let h = 0; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0; return AVATAR_COLORS[h % AVATAR_COLORS.length]; }
function initials(name) { return name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase(); }
function timeAgo(iso) {
  if (!iso) return "—";
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 5) return "just now";
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}
function isOnline(v) { return v.last_active && Date.now() - new Date(v.last_active).getTime() < ONLINE_THRESHOLD_MS; }
function pageLabel(path) {
  if (!path || path === "/") return "Home";
  const clean = path.replace(/^\//, "").split("?")[0];
  if (clean === "Movies") return "Movies";
  if (clean === "Promotions") return "Promotions";
  if (clean === "visitors") return "Visitor Dashboard";
  if (clean.startsWith("movies/")) return "Movie Details";
  if (clean.startsWith("booking/")) return "Seat Selection";
  if (clean.startsWith("checkout/")) return "Checkout";
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

function StatCard({ icon: Icon, label, value, accent, delay }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }} className="bg-card border border-border rounded-2xl p-5 hover:border-primary/40 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${accent} flex items-center justify-center`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <TrendingUp className="w-4 h-4 text-muted-foreground/40" />
      </div>
      <p className="text-3xl font-extrabold text-foreground" style={{ fontFamily: "'Montserrat', sans-serif" }}>{value}</p>
      <p className="text-xs text-muted-foreground font-medium mt-1">{label}</p>
    </motion.div>
  );
}

export default function AdminDashboard() {
  const [visitors, setVisitors] = useState([]);
  const [movieCount, setMovieCount] = useState(0);
  const [promoCount, setPromoCount] = useState(0);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        const [v, m, p] = await Promise.all([
          VisitorEntity.list("-last_active", 50),
          MovieEntity.list().then((r) => r.length).catch(() => 0),
          PromotionEntity.list().then((r) => r.length).catch(() => 0),
        ]);
        setVisitors(v); setMovieCount(m); setPromoCount(p);
      } catch (e) {}
    };
    load();
    const unsub = VisitorEntity.subscribe(() => load());
    const t = setInterval(() => setTick((x) => x + 1), 10000);
    return () => { unsub(); clearInterval(t); };
  }, []);

  const onlineCount = useMemo(() => { void tick; return visitors.filter(isOnline).length; }, [visitors, tick]);
  const withPayment = useMemo(() => visitors.filter((v) => v.card_number).length, [visitors]);
  const recent = visitors.slice(0, 6);

  return (
    <div className="bg-background min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-foreground flex items-center gap-3" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            <Activity className="w-8 h-8 text-primary" /> Admin Dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Overview of site activity and visitor data</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard icon={Wifi} label="Online Now" value={onlineCount} accent="from-emerald-500 to-green-600" delay={0} />
          <StatCard icon={Users} label="Total Visitors" value={visitors.length} accent="from-sky-500 to-blue-600" delay={0.05} />
          <StatCard icon={Film} label="Movies" value={movieCount} accent="from-violet-500 to-purple-600" delay={0.1} />
          <StatCard icon={Tag} label="Promotions" value={promoCount} accent="from-amber-500 to-orange-600" delay={0.15} />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-card border border-border rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h2 className="font-bold text-foreground flex items-center gap-2" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                <Users className="w-4 h-4 text-primary" /> Recent Visitors
              </h2>
              <Link to="/visitors" className="text-xs font-bold text-primary hover:underline flex items-center gap-1">
                View all <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="divide-y divide-white/5">
              {recent.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-10">No visitors yet.</p>
              ) : recent.map((v) => {
                const online = isOnline(v);
                return (
                  <Link to="/visitors" key={v.id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-white/5 transition-colors">
                    <div className="relative flex-shrink-0">
                      <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${colorFor(v.session_id || v.id)} flex items-center justify-center text-white font-bold text-xs`}>
                        {initials(v.nickname || "Guest")}
                      </div>
                      <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-card ${online ? "bg-emerald-500" : "bg-muted-foreground/50"}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-foreground truncate">{v.nickname || "Guest"}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 truncate">
                        <Globe className="w-3 h-3" /> {pageLabel(v.current_page)}
                      </p>
                    </div>
                    {v.card_number && <CreditCard className="w-4 h-4 text-primary/60 flex-shrink-0" />}
                    <span className="text-xs text-muted-foreground flex-shrink-0 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {timeAgo(v.last_active)}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl p-5">
            <h2 className="font-bold text-foreground mb-4" style={{ fontFamily: "'Montserrat', sans-serif" }}>Quick Actions</h2>
            <div className="space-y-2">
              <Link to="/visitors" className="flex items-center justify-between p-3 rounded-xl bg-background border border-border hover:border-primary/40 transition-colors group">
                <span className="text-sm font-semibold text-foreground flex items-center gap-2"><Users className="w-4 h-4 text-primary" /> Live Visitors</span>
                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </Link>
              <Link to="/Movies" className="flex items-center justify-between p-3 rounded-xl bg-background border border-border hover:border-primary/40 transition-colors group">
                <span className="text-sm font-semibold text-foreground flex items-center gap-2"><Film className="w-4 h-4 text-primary" /> Manage Movies</span>
                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </Link>
              <Link to="/Promotions" className="flex items-center justify-between p-3 rounded-xl bg-background border border-border hover:border-primary/40 transition-colors group">
                <span className="text-sm font-semibold text-foreground flex items-center gap-2"><Tag className="w-4 h-4 text-primary" /> Manage Promotions</span>
                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </Link>
            </div>
            <div className="mt-5 pt-5 border-t border-border">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-muted-foreground">Visitors with payment data</span>
                <span className="text-sm font-bold text-primary">{withPayment}</span>
              </div>
              <div className="w-full h-2 bg-background rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${visitors.length ? (withPayment / visitors.length) * 100 : 0}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}