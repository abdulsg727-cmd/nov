import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import { Zap, ChevronLeft, ChevronRight, Star, Heart, Play, ChevronDown, Smartphone } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import FeaturedCarousel from "@/components/FeaturedCarousel";

const MovieEntity = base44.entities.Movie;
const PromotionEntity = base44.entities.Promotion;
const FoodItemEntity = base44.entities.FoodItem;
const ExperienceEntity = base44.entities.Experience;

const AnimatedElement = ({ children, className = "", delay = 0 }) => {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    
    // Quick visibility check for items already in viewport on mount
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) { 
      setIsVisible(true); 
      return; 
    }
    
    const fallback = setTimeout(() => setIsVisible(true), 1500 + delay); // Safety fallback
    
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { 
        clearTimeout(fallback); 
        setTimeout(() => setIsVisible(true), delay); 
        observer.unobserve(el); 
      }
    }, { threshold: 0.1, rootMargin: '0px 0px 50px 0px' });
    
    observer.observe(el);
    return () => { observer.disconnect(); clearTimeout(fallback); };
  }, [delay]);

  return (
    <div ref={ref} className={`transition-all duration-1000 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'} ${className}`}>
      {children}
    </div>
  );
};

const HERO_SLIDES = [
  {
    titleKey: "hero1_title",
    descKey: "hero1_desc",
    image: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/6450d9385_imagenovo_novocinemas_com_1785825230524_s6qmu9ac_web_slider_eng_799e6c95.jpg",
  },
  {
    titleKey: "hero2_title",
    descKey: "hero2_desc",
    image: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/776110729_imagenovo_novocinemas_com_1785048610137_w8xl5diy_SMBND_2940x1418_6df0860a.jpg",
  },
  {
    titleKey: "hero3_title",
    descKey: "hero3_desc",
    image: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/3b95fdc24_imagenovo_novocinemas_com_1784185754722_vqtuq1xe_2940x1418_d4407cf8.jpg",
  },
  {
    titleKey: "hero4_title",
    descKey: "hero4_desc",
    image: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/bf9b2bafc_imagenovo_novocinemas_com_1782907909498_ugwj3tqs_CENTRO__HPSB_ENG_2940x1418_80b90201.jpg",
  },
];

function HeroSection() {
  const { t } = useI18n();
  const [index, setIndex] = useState(0);
  
  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % HERO_SLIDES.length), 7000);
    return () => clearInterval(t);
  }, []);
  
  const slide = HERO_SLIDES[index];
  const next = () => setIndex((i) => (i + 1) % HERO_SLIDES.length);
  const prev = () => setIndex((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);

  return (
    <section className="relative bg-background w-full">
      {/* QUICK BOOK Floating Banner */}
      <Link to="/Movies" className="absolute top-0 left-0 z-40 bg-primary text-primary-foreground font-extrabold text-[11px] sm:text-sm tracking-wider px-6 sm:px-10 py-3 rounded-br-3xl flex items-center gap-2 shadow-[0_5px_20px_rgba(255,204,0,0.4)] transition-transform hover:scale-105 origin-top-left cursor-pointer">
        <Zap className="w-4 h-4 fill-current animate-pulse" />
        {t("quick_book")}
      </Link>

      <div className="relative w-full h-[70dvh] sm:h-[85dvh] min-h-[500px] overflow-hidden">
        {/* Background Layer with crossfade */}
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
            className="absolute inset-0 bg-cover bg-top"
            style={{ backgroundImage: `url('${slide.image}')` }}
          />
        </AnimatePresence>

        {/* Gradient Overlays for Readability and Depth */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/40 to-transparent w-full sm:w-2/3" />

        {/* Floating Decorative Orbs */}
        <div className="absolute top-20 -right-20 w-[400px] h-[400px] bg-primary/10 rounded-full blur-[100px] pointer-events-none" style={{ animation: 'floatA 10s ease-in-out infinite' }} />
        <div className="absolute -bottom-32 -left-32 w-[500px] h-[500px] bg-accent/10 rounded-full blur-[120px] pointer-events-none" style={{ animation: 'floatB 8s ease-in-out 2s infinite' }} />

        <div className="relative z-10 max-w-[1600px] mx-auto px-6 sm:px-12 h-full flex flex-col justify-end pb-16 sm:pb-24">
          <motion.div
            key={`content-${index}`}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
            className="max-w-2xl"
          >
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-foreground mb-4 leading-[1.1] drop-shadow-lg" style={{ fontFamily: "'Montserrat', sans-serif" }}>
              {t(slide.titleKey)}
            </h1>
            <p className="text-sm sm:text-base md:text-lg text-foreground/80 max-w-xl mb-8 line-clamp-3 font-medium drop-shadow-md">
              {t(slide.descKey)}
            </p>

            <div className="flex flex-wrap items-center gap-5">
              <Link to="/booking/el-gawahergy-arabic">
                <Button className="relative overflow-hidden bg-primary text-primary-foreground hover:bg-primary/90 font-bold px-8 py-6 text-base rounded-full shadow-[0_0_30px_rgba(255,204,0,0.3)] hover:scale-105 hover:shadow-[0_0_40px_rgba(255,204,0,0.5)] transition-all duration-300">
                  <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-[shimmer_3s_ease-in-out_infinite] bg-[length:200%_100%]" />
                  <span className="relative">{t("book_now")}</span>
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Navigation Controls */}
          <div className="absolute right-6 sm:right-12 bottom-12 z-20 flex items-center gap-4">
             <button onClick={prev} className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all duration-300 backdrop-blur-sm group">
              <ChevronLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
            </button>
            <button onClick={next} className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all duration-300 backdrop-blur-sm group">
              <ChevronRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
            </button>
            <div className="w-12 text-center text-lg font-bold text-foreground">
              {index + 1} <span className="text-muted-foreground font-normal text-sm">/ {HERO_SLIDES.length}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function MovieGridSection() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [movies, setMovies] = useState([]);
  const [tab, setTab] = useState("now_showing");
  
  useEffect(() => { 
    MovieEntity.list().then(setMovies).catch(() => {}); 
  }, []);

  const staticFallback = [
    { title: "The End Of Oak Street", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/14b97a313_imagenovo_novocinemas_com_1785821334438_w9ky9r4q_350x530_b179c5b4.jpg", language: "English", genre: "Action, Adventure", rating: "PG15", status: "now_showing", interested_count: 188, star_rating: 0, advance_booking: true },
    { title: "Paw Patrol: The Dino Movie", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/1daabf74d_imagenovo_novocinemas_com_1783954193560_553nfq23_cropped-image_c0844727.jpg", language: "English", genre: "Adventure, Animation", rating: "PG", status: "coming_soon", interested_count: 40, star_rating: 0, advance_booking: true },
    { title: "El Gawahergy (Arabic)", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/f44947e76_imagenovo_novocinemas_com_1785739297586_jydjr2xz_cropped-image_94b43735.jpg", language: "Arabic", genre: "Comedy", rating: "15+", status: "now_showing", interested_count: 144, star_rating: 0, advance_booking: false },
    { title: "Spider-Man: Brand New Day", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/884469bf7_imagenovo_novocinemas_com_1785391488594_4ica4e70_SMBND_350x530_3eb13173.jpg", language: "English", genre: "Action, Adventure", rating: "PG13", status: "now_showing", interested_count: 3296, star_rating: 4.8, advance_booking: false },
    { title: "The Odyssey", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/3b95fdc24_imagenovo_novocinemas_com_1784185754722_vqtuq1xe_2940x1418_d4407cf8.jpg", language: "English", genre: "Action, Drama", rating: "15+", status: "now_showing", interested_count: 2467, star_rating: 4.7, advance_booking: false },
    { title: "khali balak min nafsik (Arabic)", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/f4573fcea_imagenovo_novocinemas_com_1784721340208_fyyijmf1_cropped-image_291337a4.jpg", language: "Arabic", genre: "Comedy, Romance", rating: "18+", status: "coming_soon", interested_count: 387, star_rating: 0, advance_booking: false },
    { title: "Moana", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/6450d9385_imagenovo_novocinemas_com_1785825230524_s6qmu9ac_web_slider_eng_799e6c95.jpg", language: "English", genre: "Animation, Adventure", rating: "PG", status: "now_showing", interested_count: 651, star_rating: 0, advance_booking: false },
    { title: "Panda Plan 2: The Magical Tribe", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/9895438b6_imagenovo_novocinemas_com_1786252874734_xc4ha3zf_cropped-image_b1a35d2e.jpg", language: "English", genre: "Animation, Comedy", rating: "PG13", status: "coming_soon", interested_count: 23, star_rating: 0, advance_booking: false },
  ];
  
  const items = movies.length > 0 ? movies : staticFallback;
  const filtered = items.filter((m) => (m.status || "now_showing") === tab);
  const nowCount = items.filter((m) => (m.status || "now_showing") === "now_showing").length;
  const soonCount = items.filter((m) => m.status === "coming_soon").length;

  return (
    <section className="bg-background relative py-16 sm:py-24 overflow-hidden border-t border-white/5">
      {/* Decorative Background Element */}
      <div className="absolute top-0 inset-x-0 h-[500px] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/5 via-background to-background pointer-events-none" />

      <div className="relative max-w-[1600px] mx-auto px-4 sm:px-6">
        
        <AnimatedElement>
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 mb-12">
            
            {/* Tabs matching screenshot */}
            <div className="inline-flex items-center bg-card rounded-full p-1 border border-white/10 shadow-inner">
              <button
                onClick={() => setTab("now_showing")}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-sm transition-all duration-300 ${tab === "now_showing" ? "bg-white/10 text-foreground shadow-md" : "text-muted-foreground hover:text-foreground"}`}
              >
                {t("now_showing")} <span className={`flex items-center justify-center w-6 h-6 rounded-full text-[11px] ${tab === "now_showing" ? "bg-primary text-primary-foreground" : "bg-white/5"}`}>{nowCount}</span>
              </button>
              <button
                onClick={() => setTab("coming_soon")}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-sm transition-all duration-300 ${tab === "coming_soon" ? "bg-white/10 text-foreground shadow-md" : "text-muted-foreground hover:text-foreground"}`}
              >
                {t("coming_soon")} <span className={`flex items-center justify-center w-6 h-6 rounded-full text-[11px] ${tab === "coming_soon" ? "bg-primary text-primary-foreground" : "bg-white/5"}`}>{soonCount}</span>
              </button>
            </div>

            {/* Dropdown Filters */}
            <div className="flex flex-wrap gap-3 w-full lg:w-auto">
              {[["Cinema","filter_cinema"],["Experience","filter_experience"],["Language","filter_language"],["Genre","filter_genre"]].map(([f, key]) => (
                <button key={f} className="flex-1 lg:flex-none flex items-center justify-between lg:justify-start gap-3 bg-card border border-white/10 rounded-full px-5 py-2.5 text-sm font-semibold text-card-foreground/80 hover:text-foreground hover:border-primary/50 transition-all shadow-sm">
                  {t(key)} <ChevronDown className="w-4 h-4 opacity-50" />
                </button>
              ))}
            </div>
          </div>
        </AnimatedElement>

        {/* Grid matching screenshot tall cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6 lg:gap-8">
          {filtered.map((movie, i) => (
            <AnimatedElement key={movie.id || movie.title} delay={i * 80}>
              <Link to={`/movies/${(movie.title || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`} className="group relative rounded-2xl overflow-hidden bg-card/40 border border-white/10 transition-all duration-500 hover:-translate-y-3 hover:shadow-[0_20px_40px_-15px_rgba(255,204,0,0.2)] hover:bg-card hover:border-primary/30 flex flex-col h-full">
                
                {/* Image Area with badges */}
                <div className="relative aspect-[2/3] overflow-hidden rounded-t-2xl">
                  {movie.advance_booking && (
                    <div className="absolute top-0 left-0 z-10 bg-primary text-primary-foreground text-[10px] font-extrabold px-3 py-1.5 rounded-br-xl shadow-md uppercase tracking-wider transform origin-top-left group-hover:scale-105 transition-transform">
                      {t("advance_booking")}
                    </div>
                  )}
                  {movie.star_rating > 0 && (
                    <div className="absolute top-3 right-3 z-10 flex items-center gap-1 bg-background/80 backdrop-blur-md border border-white/10 text-foreground text-[11px] font-bold px-2 py-1 rounded-lg">
                      <Star className="w-3.5 h-3.5 fill-primary text-primary" /> {movie.star_rating}
                    </div>
                  )}
                  
                  <img 
                    src={movie.image_url} 
                    alt={movie.title} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent opacity-80" />
                  
                  {/* Hover Play Action */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                     <button className="w-12 h-12 rounded-full bg-primary/90 text-primary-foreground flex items-center justify-center backdrop-blur-sm transform scale-75 group-hover:scale-100 transition-transform duration-500 shadow-lg">
                        <Play className="w-5 h-5 fill-current ml-1" />
                     </button>
                  </div>
                </div>

                {/* Content Area */}
                <div className="p-4 flex flex-col flex-1">
                  <div className="flex justify-between items-start gap-2 mb-1">
                    <h4 className="font-extrabold text-sm sm:text-base text-foreground leading-tight line-clamp-2" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                      {movie.title}
                    </h4>
                    <button className="flex-shrink-0 text-muted-foreground hover:text-red-500 transition-colors mt-0.5">
                      <Heart className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <p className="text-[11px] sm:text-xs text-muted-foreground mb-4 font-medium tracking-wide">
                    {movie.genre}
                  </p>
                  
                  <div className="mt-auto flex items-center justify-between border-t border-white/5 pt-3">
                    <span className="text-[10px] font-bold bg-white/5 border border-white/10 rounded px-2 py-0.5 text-foreground/80">
                      {movie.rating}
                    </span>
                    {tab === "now_showing" ? (
                      <button
                        onClick={(e) => { e.preventDefault(); navigate(`/booking/${(movie.title || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`); }}
                        className="text-[11px] font-bold bg-primary text-primary-foreground rounded-full px-3 py-1 hover:bg-primary/90 transition-colors"
                      >
                        {t("book_now")}
                      </button>
                    ) : (
                      <span className="text-[11px] text-muted-foreground font-medium">
                        {movie.interested_count} <span className="opacity-70">{t("interested")}</span>
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            </AnimatedElement>
          ))}
        </div>

        <AnimatedElement className="flex justify-center mt-16" delay={300}>
          <a href="#">
            <Button variant="outline" className="border-white/20 text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary gap-2 rounded-full px-8 py-6 font-bold shadow-sm transition-all duration-300">
              {t("explore_more")} <ChevronDown className="w-4 h-4" />
            </Button>
          </a>
        </AnimatedElement>
      </div>
    </section>
  );
}

function PromotionsSection() {
  const { t } = useI18n();
  const [promotions, setPromotions] = useState([]);
  
  useEffect(() => { 
    PromotionEntity.list().then(setPromotions).catch(() => {}); 
  }, []);
  
  const staticFallback = [
    { title: "Movie Magic", description: "Family Movie for QAR 20", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/5ae6c07dc_imagenovo_novocinemas_com_1780581086972_eze7c7aq_5b9a546e.jpg" },
    { title: "Jetour G700 Draw", description: "Enjoy the ultimate movie experience and stand a chance to drive away in a brand-new Jetour G700!", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/de8bbcb01_imagenovo_novocinemas_com_1782907863080_ji6kcm7n_CENTRO__Preview_Image-_ENG_414_x_295_698de564.jpg" },
    { title: "QNB x 1 Million Life Rewards Points", description: "Your next movie night could be worth 1 Million Life Rewards Points.", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/79c3a732a_imagenovo_novocinemas_com_1782991841405_8vxnyu1o_QNB_1M_414_EN_1e0a9ce2.jpg" },
  ];
  
  const items = promotions.length > 0 ? promotions : staticFallback;
  const [scrollIdx, setScrollIdx] = useState(0);
  const visible = items.slice(scrollIdx, scrollIdx + 3);

  return (
    <section className="bg-[#0f0f11] relative overflow-hidden py-20 border-t border-white/5">
      <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[150px] pointer-events-none" />
      
      <div className="relative max-w-[1600px] mx-auto px-4 sm:px-6">
        <AnimatedElement className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-10">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            {t("offers_promotions")}
          </h2>
          
          <div className="flex items-center gap-4">
            <div className="flex gap-2">
              <button 
                onClick={() => setScrollIdx((i) => Math.max(0, i - 1))} 
                className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-foreground hover:text-primary hover:border-primary transition-colors disabled:opacity-30"
                disabled={scrollIdx === 0}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button 
                onClick={() => setScrollIdx((i) => Math.min(items.length - 3, i + 1))} 
                className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-foreground hover:text-primary hover:border-primary transition-colors disabled:opacity-30"
                disabled={scrollIdx >= items.length - 3}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
            <div className="w-px h-6 bg-white/10 hidden sm:block"></div>
            <Link to="/Promotions" className="text-sm font-bold text-foreground hover:text-primary transition-colors flex items-center gap-1 group">
              {t("discover_more")} <span className="group-hover:translate-x-1 transition-transform">→</span>
            </Link>
          </div>
        </AnimatedElement>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {visible.map((p, i) => (
            <AnimatedElement key={p.id || p.title} delay={i * 100}>
              <div className="group rounded-2xl overflow-hidden bg-background border border-white/5 hover:border-primary/30 transition-all duration-500 hover:-translate-y-2 shadow-lg hover:shadow-[0_15px_40px_-10px_rgba(255,204,0,0.15)] flex flex-col h-full">
                <div className="aspect-[4/2.5] overflow-hidden relative">
                  <img src={p.image_url} alt={p.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="font-extrabold text-lg text-foreground mb-2 line-clamp-1 group-hover:text-primary transition-colors" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                    {p.title}
                  </h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 font-medium">
                    {p.description}
                  </p>
                </div>
              </div>
            </AnimatedElement>
          ))}
        </div>
      </div>
    </section>
  );
}

function ExperiencesSection() {
  const [experiences, setExperiences] = useState([]);
  useEffect(() => { ExperienceEntity.list().then(setExperiences).catch(() => {}); }, []);
  
  const staticFallback = [
    { name: "Novo MX4D", logo_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/11664ba04_imagenovo_novocinemas_com_70268ec5-5eeb-45e2-b2cf-7f47f6d7041f_8d2dd8fc.png" },
    { name: "Novo 3D", logo_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/fc8a2ca09_imagenovo_novocinemas_com_28362ee3-4643-45d9-9859-3bccd932b740_a2fcf592.png" },
    { name: "Novo Cool", logo_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/3862d07d0_imagenovo_novocinemas_com_c5cf1505-e6e8-4add-b4df-af5d5c62f204_dfc56438.png" },
    { name: "Novo Dolby", logo_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/8620af55d_imagenovo_novocinemas_com_40fce8a2-0628-47dc-af16-aa7a185cff40_8d9f7a1f.png" },
  ];
  const items = experiences.length > 0 ? experiences : staticFallback;

  return (
    <section className="bg-[#101311] relative py-20 border-t border-white/5">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6">
        <AnimatedElement className="flex items-center justify-between mb-10">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            Novo Experiences
          </h2>
          <div className="flex gap-2">
            <button className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-foreground hover:text-primary hover:border-primary transition-colors">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-foreground hover:text-primary hover:border-primary transition-colors">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </AnimatedElement>
        
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
          {items.map((exp, i) => (
            <AnimatedElement key={exp.id || exp.name} delay={i * 100}>
              <div className="group flex items-center justify-center bg-card/40 backdrop-blur-sm border border-white/5 rounded-2xl p-6 sm:p-10 h-32 sm:h-40 hover:border-primary/40 hover:-translate-y-2 hover:bg-card transition-all duration-500 shadow-sm hover:shadow-[0_10px_30px_rgba(255,204,0,0.1)]">
                <img 
                  src={exp.logo_url} 
                  alt={exp.name} 
                  className="max-h-12 sm:max-h-16 w-auto object-contain opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500 filter drop-shadow-md" 
                />
              </div>
            </AnimatedElement>
          ))}
        </div>
      </div>
    </section>
  );
}

function TrendingSection() {
  const [foodItems, setFoodItems] = useState([]);
  useEffect(() => { FoodItemEntity.list().then(setFoodItems).catch(() => {}); }, []);
  
  const staticFallback = [
    { name: "Nachos regular", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/7ea78d63d_nbg1_your-objectstorage_com_1785834239253_ip6tm1x9_Nachos_17c5b0cf.gif" },
    { name: "Crispy chicken fillet...", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/ebc8f0e4b_nbg1_your-objectstorage_com_1784726260934_rejwx0sd_Crispy_Chicken_Fillet_Burger__Generic_Version__5f707e05.gif" },
  ];
  const items = foodItems.length > 0 ? foodItems : staticFallback;

  return (
    <section className="bg-background relative py-20 overflow-hidden border-t border-white/5">
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="relative max-w-[1600px] mx-auto px-4 sm:px-6">
        <AnimatedElement>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-foreground mb-10" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            Trending at Novo
          </h2>
        </AnimatedElement>
        
        <div className="flex flex-wrap gap-6">
          {items.map((food, i) => (
            <AnimatedElement key={food.id || food.name} delay={i * 100} className="w-[180px] sm:w-[220px]">
              <div className="group bg-card/20 border border-white/10 rounded-2xl overflow-hidden hover:border-primary/40 hover:-translate-y-2 transition-all duration-500 shadow-md hover:shadow-xl hover:shadow-primary/10">
                <div className="aspect-square overflow-hidden bg-black relative">
                  <img src={food.image_url} alt={food.name} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
                <div className="p-4 bg-card/90 backdrop-blur-sm border-t border-white/5">
                  <p className="text-sm font-bold text-foreground text-center line-clamp-1 group-hover:text-primary transition-colors">
                    {food.name}
                  </p>
                </div>
              </div>
            </AnimatedElement>
          ))}
        </div>
      </div>
    </section>
  );
}

function AppDownloadSection() {
  return (
    <section className="bg-background relative overflow-hidden py-24 border-t border-white/5">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-primary/5 rounded-full blur-[150px] pointer-events-none" />
      
      <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6">
        <AnimatedElement>
          <div className="rounded-[2.5rem] overflow-hidden bg-gradient-to-br from-[#0a0a0c] to-[#121214] border border-white/10 grid md:grid-cols-2 items-center shadow-2xl relative">
            
            {/* Background texture/pattern */}
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03] pointer-events-none mix-blend-overlay"></div>

            <div className="p-10 sm:p-16 md:p-20 relative z-10">
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-foreground mb-3 leading-tight" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                Download <span className="text-primary">Novo</span> App!
              </h2>
              <p className="text-lg text-muted-foreground mb-10 font-medium">Easy Booking</p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <a href="https://play.google.com/store/apps/details?id=com.grandcinema.gcapp.screens" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 border border-white/20 rounded-xl px-5 py-3 hover:border-primary/80 hover:bg-white/5 transition-all duration-300 group">
                  <Smartphone className="w-8 h-8 text-foreground group-hover:text-primary transition-colors" />
                  <div className="text-left">
                    <div className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Get it on</div>
                    <div className="text-base font-bold text-foreground group-hover:text-primary transition-colors">Google Play</div>
                  </div>
                </a>
                <a href="https://apps.apple.com/in/app/novo-cinemas/id363121411" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 border border-white/20 rounded-xl px-5 py-3 hover:border-primary/80 hover:bg-white/5 transition-all duration-300 group">
                  <Smartphone className="w-8 h-8 text-foreground group-hover:text-primary transition-colors" />
                  <div className="text-left">
                    <div className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Download on the</div>
                    <div className="text-base font-bold text-foreground group-hover:text-primary transition-colors">App Store</div>
                  </div>
                </a>
              </div>
            </div>
            
            <div className="relative h-80 md:h-full w-full flex items-center justify-center md:justify-end pr-0 md:pr-10 overflow-hidden bg-[#0f0f12]">
              {/* Image from screenshot showing app on phone */}
              <img 
                src="https://media.base44.com/images/public/6a79d5131882645d2925ec8f/1daabf74d_imagenovo_novocinemas_com_1783954193560_553nfq23_cropped-image_c0844727.jpg" 
                alt="App Preview" 
                className="absolute inset-0 w-full h-full object-cover opacity-20 filter blur-sm scale-110" 
              />
              <div className="relative z-10 w-[220px] sm:w-[260px] h-[450px] sm:h-[520px] bg-black rounded-[2.5rem] border-8 border-[#222] flex flex-col items-center justify-center shadow-[0_20px_50px_rgba(0,0,0,0.5)] transform translate-y-16 md:translate-y-24 group-hover:-translate-y-4 transition-transform duration-1000 ease-out">
                 <div className="absolute top-0 w-32 h-6 bg-[#222] rounded-b-xl z-20"></div>
                 <div className="w-full h-full bg-[#0a0a0a] rounded-[1.8rem] flex flex-col items-center justify-center overflow-hidden relative">
                    <img src="https://media.base44.com/images/public/6a79d5131882645d2925ec8f/9ce56d6f7_backend_novocinemas_com_1746115207497_logo_f2bd0639.svg" alt="Novo" className="w-32 opacity-80" />
                    <div className="absolute bottom-10 text-[10px] text-primary/50 tracking-[0.2em]">NOVO CINEMAS</div>
                 </div>
              </div>
            </div>
            
          </div>
        </AnimatedElement>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="bg-background min-h-screen font-sans selection:bg-primary selection:text-primary-foreground">
      
      {/* Global Style Injection for Keyframes */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes floatA { 
          0%, 100% { transform: translateY(0) rotate(0deg) scale(1); } 
          50% { transform: translateY(-20px) rotate(3deg) scale(1.05); } 
        }
        @keyframes floatB { 
          0%, 100% { transform: translateY(0) rotate(0deg) scale(1); } 
          50% { transform: translateY(-15px) rotate(-2deg) scale(0.95); } 
        }
        @keyframes shimmer {
          100% { transform: translateX(100%); }
        }
      `}} />

      <HeroSection />
      <MovieGridSection />
      <PromotionsSection />
      <FeaturedCarousel />
      <ExperiencesSection />
      <TrendingSection />
      <AppDownloadSection />
    </div>
  );
}