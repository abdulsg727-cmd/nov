import { useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import { Play, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useI18n } from "@/lib/i18n";

const FEATURED_MOVIES = [
  {
    title: "Spider-Man: Brand New Day",
    image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/16775a311_imagenovo_novocinemas_com_1785391479496_d4ew0qkn_cropped-image_643f375c.jpg",
    date_en: "JULY 30",
    date_ar: "30 يوليو",
  },
  {
    title: "The Odyssey",
    image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/3b95fdc24_imagenovo_novocinemas_com_1784185754722_vqtuq1xe_2940x1418_d4407cf8.jpg",
    date_en: "16.07.26",
    date_ar: "16.07.26",
  },
  {
    title: "El Gawahergy",
    image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/f44947e76_imagenovo_novocinemas_com_1785739297586_jydjr2xz_cropped-image_94b43735.jpg",
    date_en: "AUG 20",
    date_ar: "20 أغسطس",
  },
  {
    title: "khali balak min nafsik",
    image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/f4573fcea_imagenovo_novocinemas_com_1784721340208_fyyijmf1_cropped-image_291337a4.jpg",
    date_en: "AUG 27",
    date_ar: "27 أغسطس",
  },
  {
    title: "Moana",
    image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/6450d9385_imagenovo_novocinemas_com_1785825230524_s6qmu9ac_web_slider_eng_799e6c95.jpg",
    date_en: "NOW SHOWING",
    date_ar: "يعرض الآن",
  },
];

const slug = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default function FeaturedCarousel() {
  const { t } = useI18n();
  const swiperRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const total = FEATURED_MOVIES.length;
  const progress = total > 1 ? (activeIndex + 1) / total : 1;

  return (
    <section className="bg-[#120A15] relative overflow-hidden py-16 sm:py-24 border-t border-white/5">
      {/* Background */}
      <div className="absolute inset-0">
        <img
          src="https://media.base44.com/images/public/6a79d5131882645d2925ec8f/3b95fdc24_imagenovo_novocinemas_com_1784185754722_vqtuq1xe_2940x1418_d4407cf8.jpg"
          alt=""
          className="w-full h-full object-cover opacity-20 blur-sm scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#120A15] via-[#120A15]/95 to-[#120A15]/70" />
      </div>

      <div className="relative max-w-[1600px] mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
          {/* Left: Static featured content */}
          <div className="relative z-10 order-2 lg:order-1">
            <p className="text-xs sm:text-sm text-foreground/60 uppercase tracking-[0.3em] font-medium mb-4">
              A FILM BY CHRISTOPHER NOLAN
            </p>
            <h2 className="text-5xl sm:text-6xl md:text-7xl font-extrabold text-foreground/80 mb-2 leading-none" style={{ fontFamily: "'Montserrat', sans-serif" }}>
              THE ODYSSEY
            </h2>
            <p className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-red-600 mb-4" style={{ fontFamily: "'Montserrat', sans-serif" }}>
              16.07.26
            </p>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-foreground mb-8" style={{ fontFamily: "'Montserrat', sans-serif" }}>
              The Odyssey
            </h3>
            <div className="flex items-center gap-6 flex-wrap">
              <Link to="/booking/the-odyssey">
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold px-8 py-6 rounded-full text-base shadow-[0_5px_20px_rgba(255,204,0,0.3)]">
                  {t("book_now")}
                </Button>
              </Link>
              <button className="flex items-center gap-2 text-foreground hover:text-primary transition-colors font-medium text-sm">
                <span className="w-8 h-8 rounded-full border border-white/30 flex items-center justify-center">
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </span>
                Watch Trailer
              </button>
            </div>
          </div>

          {/* Right: Swiper carousel */}
          <div className="relative z-10 order-1 lg:order-2">
            <Swiper
              modules={[Navigation]}
              slidesPerView={2.2}
              spaceBetween={16}
              onSwiper={(swiper) => { swiperRef.current = swiper; }}
              onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
              breakpoints={{
                640: { slidesPerView: 2.5, spaceBetween: 20 },
                1024: { slidesPerView: 2.8, spaceBetween: 24 },
              }}
              className="!pb-0"
            >
              {FEATURED_MOVIES.map((movie, i) => (
                <SwiperSlide key={i}>
                  <Link to={`/booking/${slug(movie.title)}`} className="block bg-[#2D2430] rounded-2xl p-2 hover:bg-[#3a2f3e] transition-colors">
                    <div className="aspect-[2/3] rounded-xl overflow-hidden relative">
                      <img src={movie.image_url} alt={movie.title} className="w-full h-full object-cover" loading="lazy" />
                      <div className="absolute bottom-0 inset-x-0 p-3 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
                        <p className="text-white text-sm font-extrabold tracking-wide" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                          {movie.date_en}
                        </p>
                        <p className="text-white/70 text-xs">{movie.date_ar}</p>
                      </div>
                    </div>
                  </Link>
                </SwiperSlide>
              ))}
            </Swiper>

            {/* Navigation: number, progress bar, arrows */}
            <div className="flex items-center gap-4 mt-6">
              <span className="text-white font-bold text-lg" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                {activeIndex + 1}
              </span>
              <div className="flex-1 h-0.5 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-500 ease-out"
                  style={{ width: `${progress * 100}%` }}
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => swiperRef.current?.slidePrev()}
                  className="w-10 h-10 rounded-full border border-white/30 flex items-center justify-center text-white hover:border-primary hover:text-primary transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => swiperRef.current?.slideNext()}
                  className="w-10 h-10 rounded-full border border-white/30 flex items-center justify-center text-white hover:border-primary hover:text-primary transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}