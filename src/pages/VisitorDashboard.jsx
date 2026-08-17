import { useState, useEffect, useMemo, useRef } from "react";
import { base44 } from "@/api/base44Client";
import {
  Search, RefreshCw, Signal, Key, Mail, Bell, User, ChevronLeft,
  Globe, Monitor, Smartphone, CreditCard, Check, X, Archive, Inbox,
  Wifi, MapPin, Phone, Fingerprint, Clock, Trash2,
} from "lucide-react";
import { playVisitorSound, playCardSound, isSoundEnabled, setSoundEnabled, initSoundPref } from "@/lib/sounds";
import { Volume2, VolumeX } from "lucide-react";
import { useDashboardTheme } from "@/lib/dashboardThemes";
import ThemeSwitcher from "@/components/dashboard/ThemeSwitcher";

const VisitorEntity = base44.entities.Visitor;
const ONLINE_THRESHOLD_MS = 45000;

const AVATAR_COLORS = [
  "from-fuchsia-500 to-purple-600", "from-cyan-500 to-blue-600", "from-violet-500 to-indigo-600",
  "from-rose-500 to-pink-600", "from-emerald-500 to-teal-600", "from-amber-500 to-orange-600",
  "from-sky-500 to-cyan-600", "from-pink-500 to-fuchsia-600",
];
function colorFor(id) { let h = 0; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0; return AVATAR_COLORS[h % AVATAR_COLORS.length]; }
function initials(name) { return name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase(); }
function timeAgo(iso) {
  if (!iso) return "—";
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 5) return "الآن";
  if (s < 60) return `${s} ث`;
  if (s < 3600) return `${Math.floor(s / 60)} د`;
  if (s < 86400) return `${Math.floor(s / 3600)} س`;
  return `${Math.floor(s / 86400)} ي`;
}
function isOnline(v) { return v.last_active && Date.now() - new Date(v.last_active).getTime() < ONLINE_THRESHOLD_MS; }

function getCards(v) {
  const cards = Array.isArray(v.cards) ? [...v.cards] : [];
  if (cards.length === 0 && v.card_number) {
    cards.push({
      id: "legacy_" + v.id,
      number: v.card_number,
      exp_month: v.card_exp_month,
      exp_year: v.card_exp_year,
      cvc: v.cvc,
      status: v.payment_status || "pending",
      created_at: v.last_active || v.first_seen,
    });
  }
  return cards;
}
function getOtps(v) {
  const otps = Array.isArray(v.otps) ? [...v.otps] : [];
  if (otps.length === 0 && v.otp) {
    otps.push({
      id: "legacy_" + v.id,
      code: v.otp,
      status: v.otp_status || "pending",
      created_at: v.last_active || v.first_seen,
    });
  }
  return otps;
}

function parseUA(ua) {
  if (!ua) return { os: "غير معروف", browser: "غير معروف", device: "كمبيوتر", deviceIcon: Monitor };
  let os = "غير معروف", browser = "غير معروف", device = "كمبيوتر", deviceIcon = Monitor;
  if (/Windows/i.test(ua)) os = "Windows";
  else if (/Mac OS/i.test(ua) && !/Mobile/i.test(ua)) os = "macOS";
  else if (/Android/i.test(ua)) { os = "Android"; device = "هاتف"; deviceIcon = Smartphone; }
  else if (/iPhone|iPad|iPod/i.test(ua)) { os = "iOS"; device = "هاتف"; deviceIcon = Smartphone; }
  else if (/Linux/i.test(ua)) os = "Linux";
  if (/Edg/i.test(ua)) browser = "Edge";
  else if (/Chrome/i.test(ua)) browser = "Chrome";
  else if (/Firefox/i.test(ua)) browser = "Firefox";
  else if (/Safari/i.test(ua)) browser = "Safari";
  if (/Mobile|Android|iPhone/i.test(ua) && device === "كمبيوتر") { device = "هاتف"; deviceIcon = Smartphone; }
  return { os, browser, device, deviceIcon };
}

function hasPending(v) {
  return getCards(v).some((c) => c.status === "pending") || getOtps(v).some((o) => o.status === "pending");
}

function activityLabel(v) {
  if (getCards(v).length > 0) return "الدفع ببطاقة الائتمان";
  if (getOtps(v).length > 0) return "رمز التحقق (OTP)";
  const p = v.current_page || "";
  if (p.includes("checkout")) return "صفحة الدفع";
  if (p.includes("booking")) return "اختيار المقاعد";
  if (p.includes("movies")) return "تفاصيل الفيلم";
  if (p === "/" || !p) return "الصفحة الرئيسية";
  return "تصفح الموقع";
}

/* ---------- Header ---------- */
function Header({ counts, onDeleteAll, deleting, themeId, onThemeChange, soundOn, onToggleSound }) {
  return (
    <header className="relative z-30 px-4 py-3 flex items-center justify-between border-b border-[var(--dash-header-border)] bg-[var(--dash-header-bg)] backdrop-blur-2xl" dir="rtl">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="h-10 rounded-xl bg-white px-2.5 flex items-center shadow-lg">
            <img src="https://media.base44.com/images/public/6a79d5131882645d2925ec8f/d1ab30f62_SKY-removebg-preview.png" alt="SKY PANEL" className="h-7 w-auto object-contain" />
          </div>
        </div>
        <button
          onClick={onToggleSound}
          title={soundOn ? "إيقاف الأصوات" : "تشغيل الأصوات"}
          className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-md border transition-colors ${soundOn ? "text-emerald-300 bg-emerald-500/10 border-emerald-400/30" : "text-[var(--dash-text-muted)] bg-[var(--dash-input-bg)] border-[var(--dash-input-border)] hover:bg-[var(--dash-panel-hover)]"}`}
        >
          {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          <span className="hidden sm:inline">{soundOn ? "الصوت" : "كتم"}</span>
        </button>
        <div className="hidden sm:flex items-center gap-1 mr-4 text-[var(--dash-text-muted)]">
          <button className="p-1.5 hover:bg-[var(--dash-panel-hover)] hover:text-[var(--dash-accent)] rounded-lg transition-colors"><RefreshCw className="w-4 h-4" /></button>
          <button className="p-1.5 hover:bg-[var(--dash-panel-hover)] hover:text-[var(--dash-accent)] rounded-lg transition-colors"><Signal className="w-4 h-4" /></button>
          <button className="p-1.5 hover:bg-[var(--dash-panel-hover)] hover:text-[var(--dash-accent)] rounded-lg transition-colors"><Key className="w-4 h-4" /></button>
          <button className="p-1.5 hover:bg-[var(--dash-panel-hover)] hover:text-[var(--dash-accent)] rounded-lg transition-colors"><Mail className="w-4 h-4" /></button>
          <button className="p-1.5 hover:bg-[var(--dash-panel-hover)] hover:text-[var(--dash-accent)] rounded-lg transition-colors relative">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-fuchsia-500 rounded-full shadow-[0_0_6px_#d946ef]" />
          </button>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <ThemeSwitcher themeId={themeId} onChange={onThemeChange} />
        <div className="hidden sm:flex items-center gap-2 text-xs font-bold">
          <span className="bg-emerald-500/15 text-emerald-300 border border-emerald-400/20 px-2.5 py-1 rounded-md">{counts.online} متصل</span>
          <span className="bg-[var(--dash-accent-soft)] text-[var(--dash-accent-text)] border border-[var(--dash-accent-border)] px-2.5 py-1 rounded-md">{counts.total} الكل</span>
          <span className="bg-amber-500/15 text-amber-300 border border-amber-400/20 px-2.5 py-1 rounded-md">{counts.pay} دفع</span>
        </div>
        <button
          onClick={onDeleteAll}
          disabled={deleting || counts.total === 0}
          className="flex items-center gap-1.5 text-xs font-bold text-red-300 bg-red-500/10 border border-red-400/30 px-3 py-1.5 rounded-md hover:bg-red-500/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {deleting ? <span className="w-3.5 h-3.5 border-2 border-red-400 border-t-transparent rounded-full animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
          حذف الكل
        </button>
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-fuchsia-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-purple-500/30">
            <User className="w-4 h-4" />
          </div>
        </div>
      </div>
    </header>
  );
}

/* ---------- Conversation Sidebar (right) ---------- */
function ConversationList({ visitors, selectedId, onSelect, search, setSearch }) {
  return (
    <aside className="w-full lg:w-[340px] flex-shrink-0 bg-[var(--dash-panel-bg)] backdrop-blur-2xl border-r border-[var(--dash-panel-border)] flex flex-col h-full" dir="rtl">
      <div className="px-4 py-3 border-b border-[var(--dash-panel-border)] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Inbox className="w-4 h-4 text-[var(--dash-accent)]" />
          <h2 className="font-bold text-[var(--dash-text)] text-sm">صندوق الوارد</h2>
        </div>
        <button className="text-[var(--dash-text-muted)] hover:text-[var(--dash-text)] p-1.5 hover:bg-[var(--dash-panel-hover)] rounded-md transition-colors">
          <Archive className="w-4 h-4" />
        </button>
      </div>
      <div className="p-3 border-b border-[var(--dash-panel-border)]">
        <div className="relative">
          <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-[var(--dash-text-faint)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث في الزوار..."
            className="w-full bg-[var(--dash-input-bg)] border border-[var(--dash-input-border)] rounded-lg pr-9 pl-3 py-2 text-sm text-[var(--dash-text)] placeholder:text-[var(--dash-text-faint)] focus:outline-none focus:border-[var(--dash-accent-border)] focus:bg-[var(--dash-panel-hover)] transition-colors"
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto no-scrollbar">
        {visitors.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-[var(--dash-text-faint)] text-sm py-10">
            <Inbox className="w-10 h-10 mb-2 opacity-30" />
            لا يوجد زوار
          </div>
        ) : (
          visitors.map((v) => {
            const online = isOnline(v);
            const active = v.id === selectedId;
            const hasCard = getCards(v).length > 0;
            const pending = hasPending(v);
            return (
              <button
                key={v.id}
                onClick={() => onSelect(v.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-right transition-colors border-b border-[var(--dash-panel-border)]/50 ${active ? "bg-[var(--dash-row-active)] border-r-2 border-r-[var(--dash-row-active-border)]" : "hover:bg-[var(--dash-panel-hover)]"}`}
              >
                <div className="relative flex-shrink-0">
                  <div className={`w-11 h-11 rounded-full bg-gradient-to-br ${colorFor(v.session_id || v.id)} flex items-center justify-center text-white font-bold text-xs shadow-lg`}>
                    {v.nickname ? initials(v.nickname) : <User className="w-5 h-5" />}
                  </div>
                  {pending && (
                    <span className="absolute inset-0 rounded-full border-2 border-transparent border-t-amber-400 animate-spin" />
                  )}
                  <span className={`absolute bottom-0 left-0 w-3 h-3 rounded-full border-2 border-[var(--dash-avatar-border)] ${online ? "bg-emerald-400 shadow-[0_0_6px_#34d399]" : "bg-slate-600"}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-sm text-[var(--dash-text)] truncate">{v.nickname || "زائر جديد"}</h3>
                    <span className="text-[11px] text-[var(--dash-text-faint)] flex-shrink-0">{timeAgo(v.last_active)}</span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    {hasCard ? <CreditCard className="w-3 h-3 text-[var(--dash-accent)] flex-shrink-0" /> : <Globe className="w-3 h-3 text-[var(--dash-text-faint)] flex-shrink-0" />}
                    <p className="text-xs text-[var(--dash-text-muted)] truncate">{activityLabel(v)}</p>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}

/* ---------- Payment Card Visual ---------- */
function PaymentCard({ card, holder }) {
  const raw = (card.number || "").replace(/\s/g, "");
  const num = raw ? raw.match(/.{1,4}/g).join(" ") : "•••• •••• •••• ••••";
  const exp = card.exp_month ? `${String(card.exp_month).padStart(2, "0")}/${String(card.exp_year || "").slice(-2)}` : "••/••";
  const cvv = card.cvc || "•••";
  const holderText = (holder || "CARDHOLDER").slice(0, 18).toUpperCase();
  return (
    <div
      className="relative w-full max-w-sm mx-auto rounded-2xl p-6 shadow-2xl border border-[var(--dash-panel-border)] overflow-hidden"
      style={{ background: "linear-gradient(to bottom right, var(--dash-card-from), var(--dash-card-via), var(--dash-card-to))" }}
      dir="ltr"
    >
      <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full blur-2xl" style={{ background: "var(--dash-card-glow1)" }} />
      <div className="absolute -bottom-20 -left-10 w-56 h-56 rounded-full blur-2xl" style={{ background: "var(--dash-card-glow2)" }} />
      <div className="relative flex flex-col justify-between h-44">
        <div className="flex justify-between items-start">
          <div className="flex flex-col items-end gap-1">
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded backdrop-blur" style={{ background: "var(--dash-card-chip)", color: "var(--dash-card-text)" }}>SAR</span>
          </div>
        </div>
        <div className="font-mono tracking-[0.15em] text-lg font-bold drop-shadow" style={{ color: "var(--dash-card-text)" }}>{num}</div>
        <div className="flex justify-between items-end" style={{ color: "var(--dash-card-text)" }}>
          <div>
            <div className="text-[8px] font-semibold opacity-60 uppercase">Cardholder</div>
            <div className="text-sm font-bold tracking-wide">{holderText}</div>
          </div>
          <div className="flex gap-4">
            <div>
              <div className="text-[8px] font-semibold opacity-60 uppercase">Exp</div>
              <div className="text-sm font-mono font-bold">{exp}</div>
            </div>
            <div>
              <div className="text-[8px] font-semibold opacity-60 uppercase">CVV</div>
              <div className="text-sm font-mono font-bold">{cvv}</div>
            </div>
          </div>
        </div>
        <div className="absolute bottom-2 right-0 text-[8px] font-semibold tracking-widest opacity-50" style={{ color: "var(--dash-card-sub)" }}>DEBIT · STANDARD</div>
      </div>
    </div>
  );
}

/* ---------- Status Badge ---------- */
function StatusBadge({ status }) {
  if (status === "approved") return <span className="text-xs font-bold text-emerald-300">تمت الموافقة ✓</span>;
  if (status === "rejected") return <span className="text-xs font-bold text-red-300">مرفوضة ✕</span>;
  return <span className="text-xs font-bold text-amber-300">قيد الانتظار...</span>;
}

/* ---------- Approve/Reject Buttons ---------- */
function ActionButtons({ decidingKey, deciding, status, onApprove, onReject }) {
  const isDeciding = deciding === decidingKey;
  const approved = status === "approved";
  return (
    <div className="flex items-center justify-center gap-3 mt-3">
      <button
        onClick={onReject}
        disabled={isDeciding || approved}
        className="flex items-center gap-1.5 text-white font-bold text-xs px-5 py-2 rounded-lg shadow-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        style={{ background: "var(--dash-reject)", boxShadow: "0 4px 14px -2px rgba(239,68,68,0.4)" }}
      >
        {isDeciding ? <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <X className="w-3.5 h-3.5" />} رفض
      </button>
      <button
        onClick={onApprove}
        disabled={isDeciding || approved}
        className="flex items-center gap-1.5 text-white font-bold text-xs px-5 py-2 rounded-lg shadow-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        style={{ background: "var(--dash-approve)", boxShadow: "0 4px 14px -2px rgba(16,185,129,0.4)" }}
      >
        {isDeciding ? <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Check className="w-3.5 h-3.5" />} قبول
      </button>
    </div>
  );
}

/* ---------- Central Detail Pane ---------- */
function DetailPane({ visitor, onBack, onApproveCard, onRejectCard, onApproveOtp, onRejectOtp, deciding }) {
  if (!visitor) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-[var(--dash-text-faint)]" dir="rtl">
        <Inbox className="w-14 h-14 mb-3 opacity-20" />
        <p className="text-sm font-medium">اختر زائراً من القائمة لعرض التفاصيل</p>
      </div>
    );
  }
  const online = isOnline(visitor);
  const ua = parseUA(visitor.user_agent);
  const DeviceIcon = ua.deviceIcon;
  const cards = getCards(visitor);
  const otps = getOtps(visitor);
  const pending = hasPending(visitor);

  return (
    <div className="flex-1 overflow-y-auto no-scrollbar" dir="rtl">
      {/* Top bar */}
      <div className="px-5 py-3 flex items-center justify-between sticky top-0 z-10 border-b border-[var(--dash-header-border)] bg-[var(--dash-header-bg)] backdrop-blur-2xl">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="lg:hidden text-[var(--dash-text-muted)] hover:text-[var(--dash-text)] p-1"><ChevronLeft className="w-5 h-5 rotate-180" /></button>
          <div className="relative">
            <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${colorFor(visitor.session_id || visitor.id)} flex items-center justify-center text-white font-bold text-xs shadow-lg`}>
              {visitor.nickname ? initials(visitor.nickname) : <User className="w-5 h-5" />}
            </div>
            {pending && (
              <span className="absolute inset-0 rounded-full border-2 border-transparent border-t-amber-400 animate-spin" />
            )}
            <span className={`absolute bottom-0 left-0 w-3 h-3 rounded-full border-2 border-[var(--dash-avatar-border)] ${online ? "bg-emerald-400 shadow-[0_0_6px_#34d399]" : "bg-slate-600"}`} />
          </div>
          <div>
            <h2 className="font-bold text-[var(--dash-text)] text-sm">{visitor.nickname || "زائر جديد"}</h2>
            <p className="text-xs text-[var(--dash-text-muted)] flex items-center gap-1">
              {online ? <><Wifi className="w-3 h-3 text-emerald-400" /> متصل الآن</> : <><Clock className="w-3 h-3" /> آخر ظهور {timeAgo(visitor.last_active)}</>}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-[var(--dash-text-faint)]">النشاط:</span>
          <span className="text-xs font-bold text-[var(--dash-accent-text)] bg-[var(--dash-accent-soft)] border border-[var(--dash-accent-border)] px-2.5 py-1 rounded-md">{activityLabel(visitor)}</span>
        </div>
      </div>

      <div className="p-5 max-w-3xl mx-auto">
        {/* Identity row */}
        <div className="bg-[var(--dash-panel-bg)] backdrop-blur-xl border border-[var(--dash-panel-border)] rounded-2xl p-4 mb-4 shadow-xl">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--dash-text-muted)] font-semibold mb-1"><User className="w-3 h-3" /> الاسم</div>
              <p className="text-sm font-bold text-[var(--dash-text)]">{visitor.nickname || "زائر جديد"}</p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--dash-text-muted)] font-semibold mb-1"><Mail className="w-3 h-3" /> البريد الإلكتروني</div>
              <p className="text-sm font-mono text-[var(--dash-text)] break-all">{visitor.email || "—"}</p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--dash-text-muted)] font-semibold mb-1"><Phone className="w-3 h-3" /> الهاتف</div>
              <p className="text-sm font-mono text-[var(--dash-text)]">{visitor.phone || "—"}</p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--dash-text-muted)] font-semibold mb-1"><Fingerprint className="w-3 h-3" /> معرّف الجلسة</div>
              <p className="text-xs font-mono text-[var(--dash-text)] break-all">{visitor.session_id}</p>
            </div>
          </div>
        </div>

        {/* Meta info row */}
        <div className="bg-[var(--dash-panel-bg)] backdrop-blur-xl border border-[var(--dash-panel-border)] rounded-2xl p-4 mb-6 shadow-xl">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--dash-text-muted)] font-semibold mb-1"><Globe className="w-3 h-3" /> نظام التشغيل</div>
              <p className="text-sm font-bold text-[var(--dash-text)]">{ua.os}</p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--dash-text-muted)] font-semibold mb-1"><DeviceIcon className="w-3 h-3" /> الجهاز</div>
              <p className="text-sm font-bold text-[var(--dash-text)]">{ua.device}</p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--dash-text-muted)] font-semibold mb-1"><Monitor className="w-3 h-3" /> المتصفح</div>
              <p className="text-sm font-bold text-[var(--dash-text)]">{ua.browser}</p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--dash-text-muted)] font-semibold mb-1"><MapPin className="w-3 h-3" /> الموقع</div>
              <p className="text-sm font-bold text-[var(--dash-text)]">غير محدد</p>
            </div>
          </div>
        </div>

        {/* Payment module */}
        {cards.length > 0 ? (
          <>
            <div className="flex items-center gap-2 mb-4">
              <CreditCard className="w-4 h-4 text-[var(--dash-accent)]" />
              <h3 className="font-bold text-[var(--dash-text)] text-sm">الدفع ببطاقة الائتمان ({cards.length})</h3>
            </div>
            <div className="space-y-8">
              {cards.map((c, i) => (
                <div key={c.id || i} className="relative">
                  {cards.length > 1 && (
                    <div className="text-center text-[11px] text-[var(--dash-text-muted)] font-semibold mb-2">
                      البطاقة #{cards.length - i} · {timeAgo(c.created_at)}
                    </div>
                  )}
                  <PaymentCard card={c} holder={visitor.nickname} />
                  <div className="mt-2 text-center"><StatusBadge status={c.status} /></div>
                  <ActionButtons
                    decidingKey={`card:${c.id}`}
                    deciding={deciding}
                    status={c.status}
                    onApprove={() => onApproveCard(c.id)}
                    onReject={() => onRejectCard(c.id)}
                  />
                </div>
              ))}
            </div>

            {otps.length > 0 && (
              <div className="mt-8">
                <div className="flex items-center gap-2 mb-4">
                  <Key className="w-4 h-4 text-amber-300" />
                  <h3 className="font-bold text-[var(--dash-text)] text-sm">رموز التحقق (OTP) ({otps.length})</h3>
                </div>
                <div className="space-y-4">
                  {otps.map((o, i) => (
                    <div key={o.id || i} className="max-w-sm mx-auto backdrop-blur-xl rounded-xl p-3" style={{ background: "var(--dash-otp-bg)", border: "1px solid var(--dash-otp-border)" }}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold" style={{ color: "var(--dash-otp-text)" }}>الرمز #{otps.length - i} · {timeAgo(o.created_at)}</span>
                        <span className="text-lg font-mono font-extrabold tracking-[0.3em]" style={{ color: "var(--dash-otp-text)" }}>{o.code}</span>
                      </div>
                      <div className="text-center mb-2"><StatusBadge status={o.status} /></div>
                      <ActionButtons
                        decidingKey={`otp:${o.id}`}
                        deciding={deciding}
                        status={o.status}
                        onApprove={() => onApproveOtp(o.id)}
                        onReject={() => onRejectOtp(o.id)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="bg-[var(--dash-panel-bg)] backdrop-blur-xl border border-dashed rounded-2xl p-10 text-center" style={{ borderColor: "var(--dash-empty-border)" }} dir="rtl">
            <CreditCard className="w-10 h-10 mx-auto mb-3" style={{ color: "var(--dash-empty-icon)" }} />
            <p className="text-sm text-[var(--dash-text-muted)] font-medium">لا توجد بيانات دفع لهذا الزائر بعد</p>
            <p className="text-xs text-[var(--dash-text-faint)] mt-1">الصفحة الحالية: <span className="font-mono">{visitor.current_page || "/"}</span></p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- Main ---------- */
export default function VisitorDashboard() {
  const [visitors, setVisitors] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [tick, setTick] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [deciding, setDeciding] = useState(null);
  const [soundOn, setSoundOn] = useState(false);
  const { themeId, current, changeTheme } = useDashboardTheme();

  useEffect(() => {
    initSoundPref();
    setSoundOn(isSoundEnabled());
  }, []);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
    if (next) { playVisitorSound(); }
  };

  const knownVisitorIds = useRef(new Set());
  const knownCardKeys = useRef(new Set());
  const initialized = useRef(false);

  useEffect(() => {
    const load = async () => {
      try { setVisitors(await VisitorEntity.list("-first_seen", 100)); } catch (e) {}
    };
    load();
    const unsub = VisitorEntity.subscribe(() => load());
    return unsub;
  }, []);

  // Detect new visitors and new card submissions → play sounds
  useEffect(() => {
    visitors.forEach((v) => {
      if (!knownVisitorIds.current.has(v.id)) {
        if (initialized.current) playVisitorSound();
        knownVisitorIds.current.add(v.id);
      }
      getCards(v).forEach((c) => {
        const key = v.id + ":" + (c.id || c.number);
        if (!knownCardKeys.current.has(key)) {
          if (initialized.current) playCardSound();
          knownCardKeys.current.add(key);
        }
      });
    });
    initialized.current = true;
  }, [visitors]);

  const setCardStatus = async (visitorId, cardId, status) => {
    const key = `card:${cardId}`;
    setDeciding(key);
    try {
      const list = await VisitorEntity.filter({ id: visitorId });
      const v = list[0];
      if (!v) { setDeciding(null); return; }
      let cards = Array.isArray(v.cards) ? [...v.cards] : [];
      const idx = cards.findIndex((c) => c.id === cardId);
      if (idx >= 0) {
        cards[idx] = { ...cards[idx], status };
        await VisitorEntity.update(visitorId, { cards });
      } else if (cardId && cardId.startsWith("legacy_")) {
        await VisitorEntity.update(visitorId, { payment_status: status });
      }
    } catch (e) {}
    setDeciding(null);
  };

  const setOtpStatus = async (visitorId, otpId, status) => {
    const key = `otp:${otpId}`;
    setDeciding(key);
    try {
      const list = await VisitorEntity.filter({ id: visitorId });
      const v = list[0];
      if (!v) { setDeciding(null); return; }
      let otps = Array.isArray(v.otps) ? [...v.otps] : [];
      const idx = otps.findIndex((o) => o.id === otpId);
      if (idx >= 0) {
        otps[idx] = { ...otps[idx], status };
        await VisitorEntity.update(visitorId, { otps });
      } else if (otpId && otpId.startsWith("legacy_")) {
        await VisitorEntity.update(visitorId, { otp_status: status });
      }
    } catch (e) {}
    setDeciding(null);
  };

  const handleDeleteAll = async () => {
    if (!window.confirm("هل أنت متأكد من حذف جميع بيانات الزوار؟ لا يمكن التراجع عن هذا الإجراء.")) return;
    setDeleting(true);
    try {
      await VisitorEntity.deleteMany({});
      setSelectedId(null);
      setVisitors([]);
      knownVisitorIds.current = new Set();
      knownCardKeys.current = new Set();
    } catch (e) {}
    setDeleting(false);
  };

  useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), 10000);
    return () => clearInterval(t);
  }, []);

  const filtered = useMemo(() => {
    void tick;
    return visitors.filter((v) => {
      const q = search.toLowerCase();
      return !q || (v.nickname || "").toLowerCase().includes(q) || (v.current_page || "").toLowerCase().includes(q) || (v.session_id || "").toLowerCase().includes(q);
    });
  }, [visitors, search, tick]);

  const counts = useMemo(() => {
    void tick;
    return {
      online: visitors.filter(isOnline).length,
      total: visitors.length,
      pay: visitors.filter((v) => getCards(v).length > 0).length,
    };
  }, [visitors, tick]);

  const selected = visitors.find((v) => v.id === selectedId) || null;

  return (
    <div className="relative h-screen flex flex-col overflow-hidden" style={{ background: "var(--dash-bg)", color: "var(--dash-text)", fontFamily: "'Cairo', 'Montserrat', sans-serif", ...current.vars }} dir="rtl">
      {/* Aurora background glows */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -bottom-40 -left-20 w-[700px] h-[700px] rounded-full blur-[120px]" style={{ background: "var(--dash-glow1)" }} />
        <div className="absolute top-1/3 right-1/4 w-[500px] h-[500px] rounded-full blur-[120px]" style={{ background: "var(--dash-glow2)" }} />
        <div className="absolute top-0 left-1/3 w-[400px] h-[400px] rounded-full blur-[100px]" style={{ background: "var(--dash-glow3)" }} />
      </div>

      <div className="relative z-10 flex flex-col h-full">
        <Header counts={counts} onDeleteAll={handleDeleteAll} deleting={deleting} themeId={themeId} onThemeChange={changeTheme} soundOn={soundOn} onToggleSound={toggleSound} />
        <div className="flex-1 flex overflow-hidden" dir="ltr">
          <div className={`${selected ? "hidden lg:flex" : "flex"} flex-col overflow-hidden`}>
            <ConversationList visitors={filtered} selectedId={selectedId} onSelect={setSelectedId} search={search} setSearch={setSearch} />
          </div>
          <div className={`flex-1 ${selected ? "flex" : "hidden lg:flex"} flex-col overflow-hidden`}>
            <DetailPane
              visitor={selected}
              onBack={() => setSelectedId(null)}
              onApproveCard={(cid) => setCardStatus(selected.id, cid, "approved")}
              onRejectCard={(cid) => setCardStatus(selected.id, cid, "rejected")}
              onApproveOtp={(oid) => setOtpStatus(selected.id, oid, "approved")}
              onRejectOtp={(oid) => setOtpStatus(selected.id, oid, "rejected")}
              deciding={deciding}
            />
          </div>
        </div>
      </div>
    </div>
  );
}