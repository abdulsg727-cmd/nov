import { useState, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Armchair, Info, Plus, Minus, Ticket, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";

const ROWS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
const SEATS_PER_ROW = 18;
const PREMIUM_ROWS = ["H", "I", "J"];
const AISLE_AFTER = [5, 12];

// Deterministic "taken" seats so the map looks realistic
const TAKEN = new Set([
  "A3", "A4", "A10", "B7", "B8", "C12", "C13", "D1", "D2", "E5", "E6", "E15", "F9", "F10", "G3", "G14", "H8", "I2", "I11", "J6", "J7",
]);

const PRICES = { standard: 35, premium: 55, couple: 75 };

function generateSeats() {
  return ROWS.map((row) => ({
    row,
    seats: Array.from({ length: SEATS_PER_ROW }, (_, i) => {
      const id = `${row}${i + 1}`;
      return {
        id,
        taken: TAKEN.has(id),
        type: PREMIUM_ROWS.includes(row) ? "premium" : "standard",
      };
    }),
  }));
}

function SeatMap({ seats, selected, onToggle }) {
  const { t } = useI18n();
  return (
    <div className="overflow-x-auto pb-4 -webkit-overflow-scrolling-touch">
      <div className="min-w-[460px] sm:min-w-[640px] mx-auto px-1">
        {/* Screen */}
        <div className="relative mx-auto mb-8 sm:mb-10 w-full max-w-[680px]">
          <div className="h-2 rounded-full bg-gradient-to-r from-transparent via-primary/60 to-transparent" />
          <div className="mx-auto mt-2 w-32 sm:w-40 h-6 bg-primary/20 rounded-b-3xl blur-sm" />
          <p className="text-center text-[10px] sm:text-xs text-muted-foreground mt-1 tracking-widest font-semibold">{t("screen")}</p>
        </div>

        {/* Seat Rows */}
        <div className="flex flex-col items-center gap-2 sm:gap-2.5">
          {seats.map((rowObj) => (
            <div key={rowObj.row} className="flex items-center gap-1 sm:gap-1.5">
              <span className="w-4 sm:w-5 text-center text-[10px] sm:text-xs font-bold text-muted-foreground">{rowObj.row}</span>
              <div className="flex gap-1 sm:gap-1.5">
                {rowObj.seats.map((seat, i) => {
                  const isAisle = AISLE_AFTER.includes(i);
                  const isSelected = selected.has(seat.id);
                  return (
                    <div key={seat.id} className="flex items-center">
                      <button
                        disabled={seat.taken}
                        onClick={() => onToggle(seat.id, seat.type)}
                        className={`w-5 h-5 sm:w-6 sm:h-6 rounded-t-lg rounded-b-sm flex items-center justify-center transition-all duration-200 active:scale-95 ${
                          seat.taken
                            ? "bg-muted/40 cursor-not-allowed"
                            : isSelected
                            ? "bg-primary text-primary-foreground scale-110 shadow-lg shadow-primary/40"
                            : seat.type === "premium"
                            ? "bg-accent/30 hover:bg-accent/60 border border-accent/40"
                            : "bg-card hover:bg-primary/30 border border-border"
                        }`}
                        title={`${seat.id} • ${seat.type} • QAR ${PRICES[seat.type]}`}
                      >
                        <Armchair className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      </button>
                      {isAisle && <span className="w-2 sm:w-3" />}
                    </div>
                  );
                })}
              </div>
              <span className="w-4 sm:w-5 text-center text-[10px] sm:text-xs font-bold text-muted-foreground">{rowObj.row}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Legend() {
  const { t } = useI18n();
  const items = [
    { label: t("available"), className: "bg-card border border-border" },
    { label: t("selected"), className: "bg-primary" },
    { label: t("taken"), className: "bg-muted/40" },
    { label: t("premium"), className: "bg-accent/30 border border-accent/40" },
  ];
  return (
    <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 mt-8">
      {items.map((it) => (
        <div key={it.label} className="flex items-center gap-2">
          <div className={`w-5 h-5 rounded-t-lg rounded-b-sm ${it.className}`} />
          <span className="text-xs text-muted-foreground font-medium">{it.label}</span>
        </div>
      ))}
    </div>
  );
}

function SummaryBar({ selected, seats, onClear, onProceed }) {
  const { t } = useI18n();
  const selectedList = useMemo(() => {
    return [...selected].map((id) => {
      const row = id[0];
      const num = parseInt(id.slice(1), 10);
      const type = PREMIUM_ROWS.includes(row) ? "premium" : "standard";
      return { id, row, num, type, price: PRICES[type] };
    }).sort((a, b) => a.row.localeCompare(b.row) || a.num - b.num);
  }, [selected]);

  const total = selectedList.reduce((sum, s) => sum + s.price, 0);

  return (
    <div className="bg-card border-t border-border sticky bottom-0 z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-5">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Ticket className="w-4 h-4 text-primary" />
              <h3 className="font-bold text-foreground text-sm">{t("selected_seats")}</h3>
              {selectedList.length > 0 && (
                <button onClick={onClear} className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1 ml-2">
                  <X className="w-3 h-3" /> {t("clear")}
                </button>
              )}
            </div>
            {selectedList.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("no_seats")}</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {selectedList.map((s) => (
                  <span key={s.id} className="inline-flex items-center gap-1.5 bg-primary/10 border border-primary/30 text-foreground text-xs font-semibold px-2.5 py-1 rounded-md">
                    {s.id} <span className="text-muted-foreground font-normal">• QAR {s.price}</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-4 lg:gap-6">
            <div className="text-right">
              <p className="text-xs text-muted-foreground font-medium">{t("total")}</p>
              <p className="text-2xl font-extrabold text-primary" style={{ fontFamily: "'Montserrat', sans-serif" }}>QAR {total}</p>
            </div>
            <Button
              disabled={selectedList.length === 0}
              onClick={onProceed}
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold px-8 py-6 rounded-full disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {t("proceed")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Booking() {
  const { t } = useI18n();
  const { id } = useParams();
  const navigate = useNavigate();
  const [seats] = useState(generateSeats);
  const [selected, setSelected] = useState(new Set());

  const toggleSeat = (seatId) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(seatId)) next.delete(seatId);
      else if (next.size < 10) next.add(seatId);
      return next;
    });
  };

  const selectedList = useMemo(() => {
    return [...selected].map((sid) => {
      const row = sid[0];
      const num = parseInt(sid.slice(1), 10);
      const type = PREMIUM_ROWS.includes(row) ? "premium" : "standard";
      return { id: sid, row, num, type, price: PRICES[type] };
    }).sort((a, b) => a.row.localeCompare(b.row) || a.num - b.num);
  }, [selected]);
  const total = selectedList.reduce((sum, s) => sum + s.price, 0);

  const goCheckout = () => {
    navigate(`/checkout/${id || ""}`, { state: { seats: selectedList, total, movie: { title: "El Gawahergy (Arabic)" } } });
  };

  return (
    <div className="bg-background min-h-screen flex flex-col">
      {/* Movie Info Bar */}
      <div className="bg-secondary border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <Link to={`/movies/${id || ""}`} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors mb-3">
            <ChevronLeft className="w-4 h-4" /> {t("back")}
          </Link>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-foreground" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                El Gawahergy (Arabic)
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mt-1 font-medium">
                <span>Mall of Qatar</span>
                <span className="text-border">•</span>
                <span>Screen 3</span>
                <span className="text-border">•</span>
                <span>Today, 10 Aug 2026</span>
                <span className="text-border">•</span>
                <span>07:20 PM</span>
                <span className="text-border">•</span>
                <span className="bg-primary text-primary-foreground px-1.5 py-0.5 rounded font-bold">2D</span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Info className="w-3.5 h-3.5" /> {t("max_seats")}
            </div>
          </div>
        </div>
      </div>

      {/* Seat Selection */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h2 className="text-center text-2xl font-bold text-foreground mb-2" style={{ fontFamily: "'Montserrat', sans-serif" }}>{t("select_seats")}</h2>
          <p className="text-center text-sm text-muted-foreground mb-10">{t("choose_seats")}</p>

          <SeatMap seats={seats} selected={selected} onToggle={toggleSeat} />
          <Legend />
        </motion.div>
      </div>

      <SummaryBar
        selected={selected}
        seats={seats}
        onClear={() => setSelected(new Set())}
        onProceed={goCheckout}
      />
    </div>
  );
}