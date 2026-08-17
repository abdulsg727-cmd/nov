import { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Star, Heart, Play, Clock, Calendar, Globe, Film, ChevronLeft, Moon, Info, User, Clapperboard, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";

const MovieEntity = base44.entities.Movie;

const AnimatedElement = ({ children, className, delay = 0 }) => {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) { setIsVisible(true); return; }
    const fallback = setTimeout(() => setIsVisible(true), 800 + delay);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { clearTimeout(fallback); setTimeout(() => setIsVisible(true), delay); observer.unobserve(el); }
    }, { threshold: 0.05, rootMargin: '0px 0px 150px 0px' });
    observer.observe(el);
    return () => { observer.disconnect(); clearTimeout(fallback); };
  }, [delay]);
  return (
    <div ref={ref} className={`transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'} ${className || ''}`}>
      {children}
    </div>
  );
};

const FALLBACK_MOVIES = {
  "el-gawahergy-arabic": {
    title: "El Gawahergy (Arabic)",
    image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/f44947e76_imagenovo_novocinemas_com_1785739297586_jydjr2xz_cropped-image_94b43735.jpg",
    backdrop_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/14b97a313_imagenovo_novocinemas_com_1785821334438_w9ky9r4q_350x530_b179c5b4.jpg",
    language: "Arabic",
    genre: "Comedy",
    rating: "15+",
    duration: "1h 50m",
    release_date: "06 Aug 2026",
    interested_count: 144,
    star_rating: 0,
    advance_booking: false,
    description: "After being caught one too many times, Seif, a famous jeweler with a weakness for women, is forced to put his traditional male pride aside. When his strong-willed wife Yasmine insists on building a healthier and more balanced life together, the couple turns to a relationship counselor and embarks on an unconventional therapy program to save their marriage. Instead of bringing them closer, each step unleashes a new wave of hilarious chaos, turning their attempt to fix their relationship into a series of escalating disasters.",
    director: "Ram Imam",
    cast: ["Mohamed Henedy", "Mona Zaki", "Islam Khairy", "Ahmed El Saadany"],
    subtitle: "Arabic",
    trailer_url: "https://www.youtube.com/embed/muUx1UIGq2Q",
  },
};

const CINEMAS = [
  { name: "The Pearl", showtimes: [{ time: "04:40 PM", type: "2D", night: false }, { time: "07:00 PM", type: "2D", night: false }, { time: "08:45 PM", type: "2D", night: false }, { time: "10:00 PM", type: "2D", night: false }, { time: "11:00 PM", type: "2D", night: false }, { time: "12:15 AM", type: "2D", night: true }, { time: "01:20 AM", type: "2D", night: true }] },
  { name: "Souq Waqif - Doha", showtimes: [{ time: "05:00 PM", type: "2D", night: false }, { time: "09:55 PM", type: "2D", night: false }, { time: "12:10 AM", type: "2D", night: true }] },
  { name: "Msheireb Galleria", showtimes: [{ time: "05:30 PM", type: "2D", night: false }, { time: "07:45 PM", type: "2D", night: false }, { time: "09:00 PM", type: "7 Star 2D", night: false, badge: "Premium" }, { time: "10:00 PM", type: "2D", night: false }, { time: "11:40 PM", type: "7 Star 2D", night: false, badge: "Premium" }, { time: "12:15 AM", type: "2D", night: true }] },
  { name: "Mall of Qatar", showtimes: [{ time: "05:45 PM", type: "7 Star 2D", night: false, badge: "Premium" }, { time: "06:20 PM", type: "2D", night: false }, { time: "07:20 PM", type: "2D", night: false }, { time: "08:00 PM", type: "7 Star 2D", night: false, badge: "Premium" }, { time: "08:45 PM", type: "2D", night: false }, { time: "09:45 PM", type: "2D", night: false }, { time: "11:00 PM", type: "2D", night: false }, { time: "11:30 PM", type: "7 Star 2D", night: false, badge: "Premium" }, { time: "12:15 AM", type: "2D", night: true }] },
  { name: "Tawar Mall", showtimes: [{ time: "05:45 PM", type: "2D", night: false }, { time: "08:00 PM", type: "2D", night: false }, { time: "10:15 PM", type: "2D", night: false }, { time: "10:40 PM", type: "7 Star 2D", night: false, badge: "Premium" }, { time: "11:40 PM", type: "2D", night: false }] },
  { name: "Place Vendôme", showtimes: [{ time: "06:30 PM", type: "2D", night: false }, { time: "07:15 PM", type: "2D", night: false }, { time: "07:30 PM", type: "7 Star 2D", night: false, badge: "Premium" }, { time: "08:55 PM", type: "2D", night: false, badge: "Fast selling" }, { time: "09:30 PM", type: "7 Star 2D", night: false, badge: "Premium" }, { time: "11:20 PM", type: "2D", night: false }, { time: "11:20 PM", type: "Majlis/ 7 Star", night: false }] },
  { name: "Doha Oasis", showtimes: [{ time: "06:45 PM", type: "2D", night: false }, { time: "09:00 PM", type: "2D", night: false }, { time: "10:15 PM", type: "7 Star 2D", night: false, badge: "Premium" }, { time: "11:15 PM", type: "2D", night: false }, { time: "11:30 PM", type: "7 Star 2D", night: false, badge: "Premium" }] },
  { name: "Centro", showtimes: [{ time: "06:55 PM", type: "2D", night: false }, { time: "07:30 PM", type: "2D", night: false }, { time: "08:15 PM", type: "2D", night: false }, { time: "09:20 PM", type: "2D", night: false }, { time: "11:45 PM", type: "2D", night: false }, { time: "12:00 AM", type: "2D", night: true }] },
  { name: "01 Mall", showtimes: [{ time: "07:00 PM", type: "2D", night: false }, { time: "09:40 PM", type: "2D", night: false }, { time: "11:15 PM", type: "7 Star 2D", night: false, badge: "Premium" }, { time: "11:55 PM", type: "2D", night: false }] },
];

function MovieHero({ movie, onBook }) {
  const { t } = useI18n();
  const [liked, setLiked] = useState(false);
  const [showTrailer, setShowTrailer] = useState(false);
  return (
    <section className="relative bg-background overflow-hidden">
      {/* Backdrop */}
      <div className="absolute inset-0 h-[40vh] sm:h-[50vh]">
        <img src={movie.backdrop_url || movie.image_url} alt="" className="w-full h-full object-cover object-top opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/40" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/50 to-transparent" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-6">
        <Link to="/Movies" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors mb-6">
          <ChevronLeft className="w-4 h-4" /> {t("back_to_movies")}
        </Link>

        <div className="flex flex-col sm:flex-row gap-8">
          {/* Poster */}
          <AnimatedElement className="flex-shrink-0 mx-auto sm:mx-0">
            <div className="relative w-48 sm:w-56 rounded-xl overflow-hidden border border-border shadow-2xl group">
              <img src={movie.image_url} alt={movie.title} className="w-full aspect-[2/3] object-cover" />
              {movie.advance_booking && (
                <span className="absolute top-0 left-0 bg-primary text-primary-foreground text-[10px] font-bold px-2 py-1 rounded-br-lg">{t("advance_booking")}</span>
              )}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                <div className="w-12 h-12 rounded-full bg-primary/90 flex items-center justify-center">
                  <Play className="w-5 h-5 fill-primary-foreground text-primary-foreground ml-1" />
                </div>
              </div>
            </div>
          </AnimatedElement>

          {/* Info */}
          <AnimatedElement delay={100} className="flex-1 flex flex-col justify-end">
            <h1 className="text-3xl sm:text-5xl font-extrabold text-foreground mb-4 leading-tight" style={{ fontFamily: "'Montserrat', sans-serif" }}>
              {movie.title}
            </h1>

            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mb-4 font-medium">
              <span className="flex items-center gap-1"><Globe className="w-4 h-4" /> {movie.language}</span>
              <span className="text-border">•</span>
              <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {movie.duration}</span>
              <span className="text-border">•</span>
              <span className="bg-primary text-primary-foreground px-2 py-0.5 rounded text-xs font-bold">{movie.rating}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mb-6 font-medium">
              <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {t("release_date_label")} {movie.release_date}</span>
              <span className="text-border">•</span>
              <span className="flex items-center gap-1"><Film className="w-4 h-4" /> {movie.genre}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={onBook} className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold px-8 rounded-full">
                {t("book_now")}
              </Button>

      {showTrailer && movie.trailer_url && (
        <div className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowTrailer(false)}>
          <div className="relative w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setShowTrailer(false)} className="absolute -top-11 right-0 text-foreground hover:text-primary flex items-center gap-1 text-sm font-semibold">
              {t("close")} <X className="w-5 h-5" />
            </button>
            <div className="aspect-video w-full rounded-xl overflow-hidden border border-white/10 shadow-2xl">
              <iframe
                src={`${movie.trailer_url}?autoplay=1`}
                title={`${movie.title} Trailer`}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
              <Button variant="outline" onClick={() => setShowTrailer(true)} disabled={!movie.trailer_url} className="border-border text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary font-bold px-6 rounded-full gap-2 disabled:opacity-40">
                <Play className="w-4 h-4 fill-current" /> {t("watch_trailer")}
              </Button>
              <button
                onClick={() => setLiked((l) => !l)}
                className={`flex items-center gap-2 text-sm font-semibold transition-colors ${liked ? "text-red-500" : "text-muted-foreground hover:text-foreground"}`}
              >
                <Heart className={`w-5 h-5 ${liked ? "fill-red-500" : ""}`} /> {movie.interested_count} {t("interested")}
              </button>
            </div>
          </AnimatedElement>
        </div>
      </div>
    </section>
  );
}

function AboutSection({ movie }) {
  const { t } = useI18n();
  return (
    <section className="bg-background border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2">
          <AnimatedElement>
            <h2 className="text-2xl font-bold text-foreground mb-4" style={{ fontFamily: "'Montserrat', sans-serif" }}>{t("about_movie")}</h2>
            <p className="text-muted-foreground leading-relaxed">{movie.description}</p>
          </AnimatedElement>

          {movie.subtitle && (
            <AnimatedElement delay={100} className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
              <Globe className="w-4 h-4 text-primary" /> {t("subtitle_label")} {movie.subtitle}
            </AnimatedElement>
          )}
        </div>

        <AnimatedElement delay={150}>
          <div className="bg-card border border-border rounded-xl p-6 space-y-4">
            <h3 className="font-bold text-foreground flex items-center gap-2"><Info className="w-4 h-4 text-primary" /> {t("movie_details")}</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {t("duration")}</span>
                <span className="text-foreground font-medium">{movie.duration}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {t("release_date")}</span>
                <span className="text-foreground font-medium">{movie.release_date}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground flex items-center gap-1.5"><Film className="w-3.5 h-3.5" /> {t("genre")}</span>
                <span className="text-foreground font-medium text-right">{movie.genre}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground flex items-center gap-1.5"><Globe className="w-3.5 h-3.5" /> {t("language")}</span>
                <span className="text-foreground font-medium">{movie.language}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground flex items-center gap-1.5"><Clapperboard className="w-3.5 h-3.5" /> {t("rating_label")}</span>
                <span className="bg-primary text-primary-foreground px-2 py-0.5 rounded text-xs font-bold">{movie.rating}</span>
              </div>
              {movie.director && (
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> {t("director")}</span>
                  <span className="text-foreground font-medium text-right">{movie.director}</span>
                </div>
              )}
            </div>
          </div>
        </AnimatedElement>
      </div>
    </section>
  );
}

function CastSection({ cast }) {
  const { t } = useI18n();
  if (!cast || cast.length === 0) return null;
  return (
    <section className="bg-secondary border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <AnimatedElement>
          <h2 className="text-2xl font-bold text-foreground mb-6" style={{ fontFamily: "'Montserrat', sans-serif" }}>{t("cast_crew")}</h2>
        </AnimatedElement>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {cast.map((name, i) => (
            <AnimatedElement key={name} delay={i * 80}>
              <div className="bg-card border border-border rounded-xl p-6 text-center hover:border-primary/50 transition-colors group">
                <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gradient-to-br from-primary/30 to-accent/20 flex items-center justify-center text-2xl font-bold text-primary group-hover:scale-110 transition-transform">
                  {name.charAt(0)}
                </div>
                <p className="font-semibold text-sm text-foreground">{name}</p>
              </div>
            </AnimatedElement>
          ))}
        </div>
      </div>
    </section>
  );
}

function ShowtimesSection({ movieId }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(0);
  const today = new Date();
  const dates = Array.from({ length: 10 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    return d;
  });
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  return (
    <section className="bg-background border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <AnimatedElement>
          <h2 className="text-2xl font-bold text-foreground mb-6" style={{ fontFamily: "'Montserrat', sans-serif" }}>{t("book_tickets")}</h2>
        </AnimatedElement>

        {/* Date Picker */}
        <AnimatedElement delay={50}>
          <div className="flex gap-2 overflow-x-auto pb-4 mb-8 -mx-1 px-1">
            {dates.map((d, i) => (
              <button
                key={i}
                onClick={() => setSelectedDate(i)}
                className={`flex-shrink-0 flex flex-col items-center justify-center w-20 h-24 rounded-xl border transition-all ${selectedDate === i ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20" : "bg-card border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"}`}
              >
                <span className="text-xs font-semibold">{i === 0 ? t("today") : dayNames[d.getDay()]}</span>
                <span className="text-2xl font-extrabold my-1">{String(d.getDate()).padStart(2, "0")}</span>
                <span className="text-xs">{monthNames[d.getMonth()]}</span>
              </button>
            ))}
          </div>
        </AnimatedElement>

        {/* Filters */}
        <AnimatedElement delay={100}>
          <div className="flex flex-wrap gap-3 mb-8">
            <select className="bg-card border border-border rounded-md px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary transition-colors">
              <option>{t("select_experience")}</option>
              <option>2D</option>
              <option>7 Star 2D</option>
              <option>Majlis</option>
            </select>
            <select className="bg-card border border-border rounded-md px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary transition-colors">
              <option>{t("all_cinemas")}</option>
              {CINEMAS.map((c) => <option key={c.name}>{c.name}</option>)}
            </select>
            <select className="bg-card border border-border rounded-md px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary transition-colors">
              <option>{t("any_timing")}</option>
              <option>{t("morning")}</option>
              <option>{t("afternoon")}</option>
              <option>{t("evening")}</option>
              <option>{t("night")}</option>
            </select>
          </div>
        </AnimatedElement>

        {/* Cinema Listings */}
        <div className="space-y-4">
          {CINEMAS.map((cinema, idx) => (
            <AnimatedElement key={cinema.name} delay={idx * 50}>
              <div className="bg-card border border-border rounded-xl p-5 hover:border-primary/30 transition-colors">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-muted-foreground" />
                    <h3 className="font-bold text-foreground">{cinema.name}</h3>
                  </div>
                  <button className="text-xs text-primary hover:underline flex items-center gap-1">
                    <Info className="w-3.5 h-3.5" /> {t("info")}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {cinema.showtimes.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => navigate(`/booking/${movieId || ""}`)}
                      className={`relative flex flex-col items-center px-4 py-2 rounded-lg border transition-all group ${s.badge === "Fast selling" ? "border-orange-500/50 bg-orange-500/10" : "border-border hover:border-primary hover:bg-primary hover:text-primary-foreground"}`}
                    >
                      {s.badge && s.badge !== "Premium" && (
                        <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-[9px] font-bold bg-orange-500 text-white px-1.5 py-0.5 rounded-full whitespace-nowrap">{s.badge}</span>
                      )}
                      <span className="flex items-center gap-1 text-sm font-bold">
                        {s.night && <Moon className="w-3 h-3 opacity-60" />}
                        {s.time}
                      </span>
                      <span className="text-[10px] text-muted-foreground group-hover:text-primary-foreground/80">{s.type}</span>
                    </button>
                  ))}
                </div>
              </div>
            </AnimatedElement>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function MovieDetail() {
  const { t } = useI18n();
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const slug = (id || "").toLowerCase();
    const fallback = FALLBACK_MOVIES[slug] || FALLBACK_MOVIES[Object.keys(FALLBACK_MOVIES)[0]];
    MovieEntity.list()
      .then((movies) => {
        const found = movies.find((m) => m.title?.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") === slug) ||
                      movies.find((m) => m.id === id);
        setMovie(found || fallback);
        setLoading(false);
      })
      .catch(() => { setMovie(fallback); setLoading(false); });
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-muted border-t-foreground rounded-full animate-spin" />
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">{t("movie_not_found")}</p>
        <Link to="/Movies"><Button className="bg-primary text-primary-foreground hover:bg-primary/90">{t("browse_movies")}</Button></Link>
      </div>
    );
  }

  return (
    <div className="bg-background">
      <MovieHero movie={movie} onBook={() => navigate(`/booking/${id || ""}`)} />
      <AboutSection movie={movie} />
      <CastSection cast={movie.cast} />
      <ShowtimesSection movieId={id} />
    </div>
  );
}