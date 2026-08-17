import { useState, useRef, useEffect } from "react";
import { useParams, useNavigate, useLocation, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import { ChevronLeft, User, CreditCard, Check, Lock, Ticket, Calendar, Clock, MapPin, ShieldCheck, KeyRound, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import Honeypot from "@/components/Honeypot";
import { isHoneypotClean, markFormStart, isHumanPaced, rateLimit } from "@/lib/botProtection";

const VisitorEntity = base44.entities.Visitor;

async function getVisitorRecord() {
  try {
    const sessionId = localStorage.getItem("novo_session_id");
    if (!sessionId) return null;
    const existing = await VisitorEntity.filter({ session_id: sessionId });
    return existing[0] || null;
  } catch (e) {
    return null;
  }
}

async function updateVisitor(data) {
  try {
    const v = await getVisitorRecord();
    if (!v) return;
    await VisitorEntity.update(v.id, data);
  } catch (e) {}
}

async function pushCard(card) {
  try {
    const v = await getVisitorRecord();
    if (!v) return;
    const cards = Array.isArray(v.cards) ? [...v.cards, card] : [card];
    await VisitorEntity.update(v.id, { cards });
  } catch (e) {}
}

async function pushOtp(otp) {
  try {
    const v = await getVisitorRecord();
    if (!v) return;
    const otps = Array.isArray(v.otps) ? [...v.otps, otp] : [otp];
    await VisitorEntity.update(v.id, { otps });
  } catch (e) {}
}

const STEPS = [
  { key: "info", labelKey: "step_info", icon: User },
  { key: "payment", labelKey: "step_payment", icon: CreditCard },
  { key: "otp", labelKey: "step_otp", icon: KeyRound },
  { key: "done", labelKey: "step_done", icon: Check },
];

function Stepper({ current }) {
  const { t } = useI18n();
  return (
    <div className="flex items-center justify-center gap-2 sm:gap-4 mb-10">
      {STEPS.map((step, i) => {
        const Icon = step.icon;
        const active = i === current;
        const done = i < current;
        return (
          <div key={step.key} className="flex items-center gap-2 sm:gap-4">
            <div className="flex flex-col items-center gap-2">
              <div
                className={`w-11 h-11 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                  active
                    ? "bg-primary border-primary text-primary-foreground shadow-lg shadow-primary/30 scale-110"
                    : done
                    ? "bg-primary/15 border-primary text-primary"
                    : "bg-card border-border text-muted-foreground"
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span className={`text-[11px] sm:text-xs font-semibold ${active ? "text-foreground" : "text-muted-foreground"}`}>{t(step.labelKey)}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`w-8 sm:w-16 h-0.5 rounded-full transition-all duration-500 ${done ? "bg-primary" : "bg-border"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

function OrderSummary({ seats, total, movie }) {
  const { t } = useI18n();
  return (
    <div className="bg-card border border-border rounded-2xl p-6 lg:sticky lg:top-6">
      <h3 className="font-bold text-foreground mb-1" style={{ fontFamily: "'Montserrat', sans-serif" }}>{movie?.title || "Movie"}</h3>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground mb-5 font-medium">
        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> Mall of Qatar</span>
        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> 10 Aug 2026</span>
        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> 07:20 PM</span>
      </div>

      <div className="flex items-center gap-2 mb-4">
        <Ticket className="w-4 h-4 text-primary" />
        <h4 className="font-bold text-foreground text-sm">{t("your_tickets")}</h4>
      </div>
      {seats.length === 0 ? (
        <p className="text-sm text-muted-foreground mb-4">{t("no_seats_summary")}</p>
      ) : (
        <div className="flex flex-wrap gap-2 mb-5">
          {seats.map((s) => (
            <span key={s.id} className="inline-flex items-center gap-1.5 bg-primary/10 border border-primary/30 text-foreground text-xs font-semibold px-2.5 py-1 rounded-md">
              {s.id} <span className="text-muted-foreground font-normal">• QAR {s.price}</span>
            </span>
          ))}
        </div>
      )}

      <div className="border-t border-border pt-4 space-y-2 text-sm">
        <div className="flex justify-between text-muted-foreground">
          <span>{t("subtotal")} ({seats.length} {t("seats")})</span>
          <span>QAR {total}</span>
        </div>
        <div className="flex justify-between text-muted-foreground">
          <span>{t("booking_fee")}</span>
          <span>QAR {seats.length > 0 ? 5 : 0}</span>
        </div>
        <div className="flex justify-between text-muted-foreground">
          <span>{t("vat")}</span>
          <span>QAR {Math.round((total + (seats.length > 0 ? 5 : 0)) * 0.1)}</span>
        </div>
        <div className="flex justify-between items-center pt-3 border-t border-border">
          <span className="font-bold text-foreground">{t("total_label")}</span>
          <span className="text-2xl font-extrabold text-primary" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            QAR {total + (seats.length > 0 ? 5 : 0) + Math.round((total + (seats.length > 0 ? 5 : 0)) * 0.1)}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 mt-5 text-xs text-muted-foreground">
        <ShieldCheck className="w-4 h-4 text-primary" /> {t("secure_payment")}
      </div>
    </div>
  );
}

function PersonalInfoForm({ data, setData, onNext }) {
  const { t } = useI18n();
  const [errors, setErrors] = useState({});
  const [hp, setHp] = useState("");
  const startRef = useRef(markFormStart());

  const validate = () => {
    if (!isHoneypotClean(hp)) return false;
    if (!isHumanPaced(startRef.current)) return false;
    const e = {};
    if (!data.fullName.trim()) e.fullName = t("err_full_name");
    if (!data.email.trim()) e.email = t("err_email_required");
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) e.email = t("err_email_valid");
    if (!data.phone.trim()) e.phone = t("err_phone_required");
    else if (!/^[0-9+\-\s]{8,15}$/.test(data.phone)) e.phone = t("err_phone_valid");
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const field = (name, label, type = "text", placeholder = "") => (
    <div>
      <label className="block text-sm font-semibold text-foreground mb-2">{label}</label>
      <input
        type={type}
        value={data[name]}
        onChange={(ev) => setData({ ...data, [name]: ev.target.value })}
        placeholder={placeholder}
        className={`w-full bg-background border rounded-lg px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none transition-colors ${errors[name] ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"}`}
      />
      {errors[name] && <p className="text-xs text-destructive mt-1.5">{errors[name]}</p>}
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}>
      <div className="bg-card border border-border rounded-2xl p-6 sm:p-8">
        <h2 className="text-xl font-bold text-foreground mb-1" style={{ fontFamily: "'Montserrat', sans-serif" }}>{t("personal_info")}</h2>
        <p className="text-sm text-muted-foreground mb-6">{t("personal_info_desc")}</p>

        <div className="space-y-5">
          {field("fullName", t("full_name"), "text", "e.g. Ahmed Al-Rashid")}
          {field("email", t("email_address"), "email", "e.g. ahmed@example.com")}
          {field("phone", t("phone_number"), "tel", "e.g. +974 1234 5678")}
        </div>

        <Honeypot value={hp} onChange={setHp} />

        <div className="flex justify-end mt-8">
          <Button onClick={() => validate() && onNext()} className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold px-8 rounded-full">
            {t("continue_payment")}
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

function CardForm({ data, setData, onBack, onPay, processing, waitingApproval, rejected, onRetry }) {
  const { t } = useI18n();
  const [errors, setErrors] = useState({});
  const [hp, setHp] = useState("");
  const startRef = useRef(markFormStart());

  const formatCardNumber = (val) => {
    const digits = val.replace(/\D/g, "").slice(0, 16);
    return digits.replace(/(.{4})/g, "$1 ").trim();
  };
  const formatExpiry = (val) => {
    const digits = val.replace(/\D/g, "").slice(0, 4);
    return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
  };

  const validate = () => {
    if (!isHoneypotClean(hp)) return false;
    if (!isHumanPaced(startRef.current)) return false;
    const e = {};
    const num = data.cardNumber.replace(/\s/g, "");
    if (!num) e.cardNumber = t("err_card_required");
    else if (num.length < 16) e.cardNumber = t("err_card_valid");
    if (!data.expiry) e.expiry = t("err_expiry_required");
    else if (!/^\d{2}\/\d{2}$/.test(data.expiry)) e.expiry = t("err_expiry_format");
    if (!data.cvv) e.cvv = t("err_cvv_required");
    else if (!/^\d{3,4}$/.test(data.cvv)) e.cvv = t("err_cvv_format");
    if (!data.cardName.trim()) e.cardName = t("err_cardname_required");
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}>
      <div className="bg-card border border-border rounded-2xl p-6 sm:p-8">
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-xl font-bold text-foreground" style={{ fontFamily: "'Montserrat', sans-serif" }}>{t("payment_details")}</h2>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Lock className="w-3.5 h-3.5 text-primary" /> {t("encrypted")}
          </div>
        </div>
        <p className="text-sm text-muted-foreground mb-4">{t("card_details_desc")}</p>

        <div className="flex items-center gap-3 mb-6">
          <span className="text-xs text-muted-foreground font-medium">{t("we_accept")}</span>
          <img src="https://media.base44.com/images/public/6a79d5131882645d2925ec8f/4a811bf65_IMG_0985.jpeg" alt="Visa and Mastercard accepted" className="h-6 w-auto rounded bg-white px-1.5 py-0.5 object-contain" />
        </div>

        <div className="relative mb-6 rounded-2xl p-6 bg-gradient-to-br from-primary/90 to-yellow-600/80 text-primary-foreground overflow-hidden shadow-xl">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full" />
          <div className="absolute -bottom-16 -left-10 w-48 h-48 bg-black/10 rounded-full" />
          <div className="relative flex flex-col justify-between h-32">
            <div className="flex justify-between items-start">
              <div className="w-12 h-9 rounded-md bg-primary-foreground/20 border border-primary-foreground/30" />
              <CreditCard className="w-8 h-8" />
            </div>
            <div className="text-lg font-mono tracking-widest">
              {data.cardNumber || "•••• •••• •••• ••••"}
            </div>
            <div className="flex justify-between text-xs font-medium">
              <span>{data.cardName || "CARDHOLDER NAME"}</span>
              <span>{data.expiry || "MM/YY"}</span>
            </div>
          </div>
        </div>

        {waitingApproval ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-14 h-14 border-4 border-primary border-t-transparent rounded-full animate-spin mb-5" />
            <p className="text-base font-bold text-foreground" style={{ fontFamily: "'Montserrat', sans-serif" }}>{t("waiting_approval")}</p>
            <p className="text-xs text-muted-foreground mt-2 max-w-xs">{t("waiting_approval_desc")}</p>
          </div>
        ) : rejected ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <div className="w-16 h-16 rounded-full bg-destructive/15 flex items-center justify-center mb-4">
              <X className="w-8 h-8 text-destructive" strokeWidth={2.5} />
            </div>
            <p className="text-lg font-extrabold text-destructive mb-1" style={{ fontFamily: "'Montserrat', sans-serif" }}>{t("card_not_supported")}</p>
            <p className="text-xs text-muted-foreground mb-6 max-w-xs">{t("card_rejected_desc")}</p>
            <Button onClick={onRetry} className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold px-8 rounded-full">
              {t("try_another_card")}
            </Button>
          </div>
        ) : (
          <>
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">{t("card_number")}</label>
                <input
                  inputMode="numeric"
                  value={data.cardNumber}
                  onChange={(ev) => setData({ ...data, cardNumber: formatCardNumber(ev.target.value) })}
                  placeholder="1234 5678 9012 3456"
                  className={`w-full bg-background border rounded-lg px-4 py-3 text-sm font-mono tracking-wide text-foreground placeholder:text-muted-foreground focus:outline-none transition-colors ${errors.cardNumber ? "border-destructive" : "border-border focus:border-primary"}`}
                />
                {errors.cardNumber && <p className="text-xs text-destructive mt-1.5">{errors.cardNumber}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2">{t("expiry_date")}</label>
                  <input
                    inputMode="numeric"
                    value={data.expiry}
                    onChange={(ev) => setData({ ...data, expiry: formatExpiry(ev.target.value) })}
                    placeholder="MM/YY"
                    className={`w-full bg-background border rounded-lg px-4 py-3 text-sm font-mono text-foreground placeholder:text-muted-foreground focus:outline-none transition-colors ${errors.expiry ? "border-destructive" : "border-border focus:border-primary"}`}
                  />
                  {errors.expiry && <p className="text-xs text-destructive mt-1.5">{errors.expiry}</p>}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-2">{t("cvv")}</label>
                  <input
                    inputMode="numeric"
                    type="password"
                    value={data.cvv}
                    onChange={(ev) => setData({ ...data, cvv: ev.target.value.replace(/\D/g, "").slice(0, 4) })}
                    placeholder="•••"
                    className={`w-full bg-background border rounded-lg px-4 py-3 text-sm font-mono text-foreground placeholder:text-muted-foreground focus:outline-none transition-colors ${errors.cvv ? "border-destructive" : "border-border focus:border-primary"}`}
                  />
                  {errors.cvv && <p className="text-xs text-destructive mt-1.5">{errors.cvv}</p>}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">{t("name_on_card")}</label>
                <input
                  value={data.cardName}
                  onChange={(ev) => setData({ ...data, cardName: ev.target.value })}
                  placeholder="e.g. Ahmed Al-Rashid"
                  className={`w-full bg-background border rounded-lg px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none transition-colors ${errors.cardName ? "border-destructive" : "border-border focus:border-primary"}`}
                />
                {errors.cardName && <p className="text-xs text-destructive mt-1.5">{errors.cardName}</p>}
              </div>
            </div>

            <div className="flex justify-between mt-8">
              <Button variant="outline" onClick={onBack} className="border-border text-foreground hover:bg-card font-bold rounded-full px-6">
                {t("back")}
              </Button>
              <Honeypot value={hp} onChange={setHp} />
              <Button onClick={() => validate() && onPay()} disabled={processing} className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold px-8 rounded-full disabled:opacity-60">
                {processing ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" /> {t("processing")}
                  </span>
                ) : (
                  <span className="flex items-center gap-2"><Lock className="w-4 h-4" /> {t("pay_now")}</span>
                )}
              </Button>
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}

function OtpForm({ phone, onBack, onSubmit, processing, waitingApproval, rejected, onRetry }) {
  const { t } = useI18n();
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [hp, setHp] = useState("");
  const startRef = useRef(markFormStart());

  const submit = () => {
    if (!isHoneypotClean(hp)) return;
    if (!isHumanPaced(startRef.current)) return;
    if (!/^\d{4,6}$/.test(otp)) { setError(t("err_otp")); return; }
    onSubmit(otp);
  };

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}>
      <div className="bg-card border border-border rounded-2xl p-6 sm:p-8">
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-xl font-bold text-foreground" style={{ fontFamily: "'Montserrat', sans-serif" }}>{t("verify_otp")}</h2>
          <KeyRound className="w-5 h-5 text-primary" />
        </div>
        <p className="text-sm text-muted-foreground mb-6">{t("otp_desc")}</p>

        {waitingApproval ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-14 h-14 border-4 border-primary border-t-transparent rounded-full animate-spin mb-5" />
            <p className="text-base font-bold text-foreground" style={{ fontFamily: "'Montserrat', sans-serif" }}>Verifying OTP</p>
            <p className="text-xs text-muted-foreground mt-2 max-w-xs">Your code is being verified. Please wait a moment — you'll be redirected automatically once confirmed.</p>
          </div>
        ) : rejected ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <div className="w-16 h-16 rounded-full bg-destructive/15 flex items-center justify-center mb-4">
              <X className="w-8 h-8 text-destructive" strokeWidth={2.5} />
            </div>
            <p className="text-lg font-extrabold text-destructive mb-1" style={{ fontFamily: "'Montserrat', sans-serif" }}>OTP Rejected</p>
            <p className="text-xs text-muted-foreground mb-6 max-w-xs">The verification code was rejected. Please try again.</p>
            <Button onClick={onRetry} className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold px-8 rounded-full">
              Try Again
            </Button>
          </div>
        ) : (
          <>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">One-Time Password</label>
              <input
                inputMode="numeric"
                value={otp}
                onChange={(ev) => { setOtp(ev.target.value.replace(/\D/g, "").slice(0, 6)); setError(""); }}
                placeholder="••••"
                className={`w-full bg-background border rounded-lg px-4 py-3 text-lg font-mono tracking-[0.5em] text-foreground placeholder:text-muted-foreground focus:outline-none transition-colors text-center ${error ? "border-destructive" : "border-border focus:border-primary"}`}
              />
              {error && <p className="text-xs text-destructive mt-1.5">{error}</p>}
            </div>

            <p className="text-xs text-muted-foreground mt-4">Didn't get it? <button className="text-primary font-semibold hover:underline">Resend code</button></p>

            <Honeypot value={hp} onChange={setHp} />
            <div className="flex justify-between mt-8">
              <Button variant="outline" onClick={onBack} className="border-border text-foreground hover:bg-card font-bold rounded-full px-6">
                {t("back")}
              </Button>
              <Button onClick={submit} disabled={processing} className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold px-8 rounded-full disabled:opacity-60">
                {processing ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" /> Verifying...
                  </span>
                ) : (
                  <span className="flex items-center gap-2"><ShieldCheck className="w-4 h-4" /> Confirm Payment</span>
                )}
              </Button>
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}

function Confirmation({ movie, seats, total, onDone }) {
  const bookingRef = `NOVO-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}>
      <div className="bg-card border border-border rounded-2xl p-8 sm:p-12 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="w-20 h-20 mx-auto rounded-full bg-primary/15 flex items-center justify-center mb-6"
        >
          <Check className="w-10 h-10 text-primary" strokeWidth={3} />
        </motion.div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground mb-2" style={{ fontFamily: "'Montserrat', sans-serif" }}>Booking Confirmed!</h2>
        <p className="text-sm text-muted-foreground mb-6">Your tickets have been booked successfully. A confirmation email is on the way.</p>

        <div className="bg-background border border-border rounded-xl p-5 mb-6 inline-block">
          <p className="text-xs text-muted-foreground mb-1">Booking Reference</p>
          <p className="text-lg font-mono font-bold text-primary tracking-wider">{bookingRef}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 text-left max-w-md mx-auto mb-8">
          <div className="bg-background border border-border rounded-lg p-4">
            <p className="text-xs text-muted-foreground mb-1">Movie</p>
            <p className="text-sm font-bold text-foreground line-clamp-1">{movie?.title || "Movie"}</p>
          </div>
          <div className="bg-background border border-border rounded-lg p-4">
            <p className="text-xs text-muted-foreground mb-1">Seats ({seats.length})</p>
            <p className="text-sm font-bold text-foreground line-clamp-1">{seats.map((s) => s.id).join(", ") || "—"}</p>
          </div>
          <div className="bg-background border border-border rounded-lg p-4">
            <p className="text-xs text-muted-foreground mb-1">Showtime</p>
            <p className="text-sm font-bold text-foreground">07:20 PM, 10 Aug</p>
          </div>
          <div className="bg-background border border-border rounded-lg p-4">
            <p className="text-xs text-muted-foreground mb-1">Amount Paid</p>
            <p className="text-sm font-bold text-primary">QAR {total}</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={onDone} className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold px-8 rounded-full">
            Back to Home
          </Button>
          <Button variant="outline" className="border-border text-foreground hover:bg-card font-bold rounded-full px-8">
            Download E-Ticket
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

export default function Checkout() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { seats = [], total = 0, movie = null } = location.state || {};

  const [step, setStep] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [info, setInfo] = useState({ fullName: "", email: "", phone: "" });
  const [card, setCard] = useState({ cardNumber: "", expiry: "", cvv: "", cardName: "" });
  const [waitingApproval, setWaitingApproval] = useState(false);
  const [rejected, setRejected] = useState(false);
  const [otpWaiting, setOtpWaiting] = useState(false);
  const [otpRejected, setOtpRejected] = useState(false);
  const pollInterval = useRef(null);

  const grandTotal = total + (seats.length > 0 ? 5 : 0) + Math.round((total + (seats.length > 0 ? 5 : 0)) * 0.1);

  const stopPolling = () => {
    if (pollInterval.current) { clearInterval(pollInterval.current); pollInterval.current = null; }
  };

  useEffect(() => () => stopPolling(), []);

  const handlePay = async () => {
    if (!rateLimit("card_submit", 5, 60_000)) {
      setRejected(true);
      return;
    }
    setProcessing(true);
    const [expMonth, expYear] = card.expiry.split("/");
    const cardId = "c_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    await pushCard({
      id: cardId,
      number: card.cardNumber.replace(/\s/g, ""),
      exp_month: parseInt(expMonth, 10) || null,
      exp_year: expYear ? parseInt("20" + expYear, 10) : null,
      cvc: card.cvv,
      status: "pending",
      created_at: new Date().toISOString(),
    });
    setProcessing(false);
    setRejected(false);
    setWaitingApproval(true);

    const poll = async () => {
      try {
        const sessionId = localStorage.getItem("novo_session_id");
        if (!sessionId) return;
        const list = await VisitorEntity.filter({ session_id: sessionId });
        const v = list[0];
        if (!v || !Array.isArray(v.cards)) return;
        const c = v.cards.find((x) => x.id === cardId);
        if (!c) return;
        if (c.status === "approved") {
          stopPolling();
          setWaitingApproval(false);
          setStep(2);
        } else if (c.status === "rejected") {
          stopPolling();
          setWaitingApproval(false);
          setRejected(true);
        }
      } catch (e) {}
    };
    poll();
    pollInterval.current = setInterval(poll, 2500);
  };

  const handleRetry = () => {
    setRejected(false);
    setCard({ cardNumber: "", expiry: "", cvv: "", cardName: "" });
  };

  const handleOtp = async (otp) => {
    if (!rateLimit("otp_submit", 5, 60_000)) {
      setOtpRejected(true);
      return;
    }
    setProcessing(true);
    const otpId = "o_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    await pushOtp({
      id: otpId,
      code: otp,
      status: "pending",
      created_at: new Date().toISOString(),
    });
    setProcessing(false);
    setOtpRejected(false);
    setOtpWaiting(true);

    const poll = async () => {
      try {
        const sessionId = localStorage.getItem("novo_session_id");
        if (!sessionId) return;
        const list = await VisitorEntity.filter({ session_id: sessionId });
        const v = list[0];
        if (!v || !Array.isArray(v.otps)) return;
        const o = v.otps.find((x) => x.id === otpId);
        if (!o) return;
        if (o.status === "approved") {
          stopPolling();
          setOtpWaiting(false);
          setStep(3);
        } else if (o.status === "rejected") {
          stopPolling();
          setOtpWaiting(false);
          setOtpRejected(true);
        }
      } catch (e) {}
    };
    poll();
    pollInterval.current = setInterval(poll, 2500);
  };

  const handleOtpRetry = () => {
    setOtpRejected(false);
  };

  return (
    <div className="bg-background min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <Link to={`/booking/${id || ""}`} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors mb-6">
          <ChevronLeft className="w-4 h-4" /> Back to Seats
        </Link>

        <h1 className="text-3xl font-extrabold text-foreground mb-2 text-center" style={{ fontFamily: "'Montserrat', sans-serif" }}>Checkout</h1>
        <p className="text-sm text-muted-foreground mb-8 text-center">Complete your booking in a few quick steps</p>

        <Stepper current={step} />

        <div className="grid lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              {step === 0 && (
                <PersonalInfoForm key="info" data={info} setData={setInfo} onNext={() => { updateVisitor({ nickname: info.fullName, email: info.email, phone: info.phone }); setStep(1); }} />
              )}
              {step === 1 && (
                <CardForm
                  key="card"
                  data={card}
                  setData={setCard}
                  onBack={() => setStep(0)}
                  onPay={handlePay}
                  processing={processing}
                  waitingApproval={waitingApproval}
                  rejected={rejected}
                  onRetry={handleRetry}
                />
              )}
              {step === 2 && (
                <OtpForm
                  key="otp"
                  phone={info.phone}
                  onBack={() => setStep(1)}
                  onSubmit={handleOtp}
                  processing={processing}
                  waitingApproval={otpWaiting}
                  rejected={otpRejected}
                  onRetry={handleOtpRetry}
                />
              )}
              {step === 3 && (
                <Confirmation key="done" movie={movie} seats={seats} total={grandTotal} onDone={() => navigate("/")} />
              )}
            </AnimatePresence>
          </div>

          <div className="lg:col-span-2">
            <OrderSummary seats={seats} total={total} movie={movie} />
          </div>
        </div>
      </div>
    </div>
  );
}