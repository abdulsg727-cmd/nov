import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Star, Heart, ChevronDown, Film, Search } from "lucide-react";
import { Link } from "react-router-dom";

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
    }, { threshold: 0.05, rootMargin: '0px 0px 200px 0px' });
    observer.observe(el);
    return () => { observer.disconnect(); clearTimeout(fallback); };
  }, [delay]);
  return (
    <div ref={ref} className={`transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'} ${className || ''}`}>
      {children}
    </div>
  );
};

const staticFallback = [
  { title: "The End Of Oak Street", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/14b97a313_imagenovo_novocinemas_com_1785821334438_w9ky9r4q_350x530_b179c5b4.jpg", language: "English", genre: "Action, Adventure", rating: "PG15", status: "coming_soon", interested_count: 188, star_rating: 0, advance_booking: true },
  { title: "Paw Patrol: The Dino Movie", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/1daabf74d_imagenovo_novocinemas_com_1783954193560_553nfq23_cropped-image_c0844727.jpg", language: "English", genre: "Adventure, Animation", rating: "PG", status: "coming_soon", interested_count: 40, star_rating: 0, advance_booking: true },
  { title: "El Gawahergy (Arabic)", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/f44947e76_imagenovo_novocinemas_com_1785739297586_jydjr2xz_cropped-image_94b43735.jpg", language: "Arabic", genre: "Comedy", rating: "15+", status: "now_showing", interested_count: 144, star_rating: 0, advance_booking: false },
  { title: "Spider-Man: Brand New Day", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/884469bf7_imagenovo_novocinemas_com_1785391488594_4ica4e70_SMBND_350x530_3eb13173.jpg", language: "English", genre: "Action, Adventure", rating: "PG13", status: "now_showing", interested_count: 3296, star_rating: 4.8, advance_booking: false },
  { title: "The Odyssey", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/c2f0bd6e4_imagenovo_novocinemas_com_1778397941070_5efkjyed_cdc0fead.jpg", language: "English", genre: "Action", rating: "15+", status: "now_showing", interested_count: 2467, star_rating: 4.7, advance_booking: false },
  { title: "khali balak min nafsik (Arabic)", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/060c602fd_imagenovo_novocinemas_com_1784456911838_trkq9ecz_cropped-image_b16ad591.jpg", language: "Arabic", genre: "Comedy", rating: "18+", status: "now_showing", interested_count: 387, star_rating: 0, advance_booking: false },
  { title: "Moana", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/f12f0b1d1_imagenovo_novocinemas_com_1778398148085_89hlye8e_8d6694be.jpg", language: "English", genre: "Action, Adventure, Comedy", rating: "PG", status: "now_showing", interested_count: 661, star_rating: 0, advance_booking: false },
  { title: "Panda Plan 2: The Magical Tribe", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/09d550f35_imagenovo_novocinemas_com_1785675680264_8edbw8a9_cropped-image_0a67db3b.jpg", language: "English", genre: "Action, Comedy", rating: "PG13", status: "now_showing", interested_count: 23, star_rating: 0, advance_booking: false },
  { title: "Minions & Monsters", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/c7e465f4b_imagenovo_novocinemas_com_1782819785511_vjbdwh55_350x530_b1f0af2e.jpg", language: "English", genre: "Adventure, Animation", rating: "PG", status: "now_showing", interested_count: 576, star_rating: 5, advance_booking: false },
  { title: "Thudakkam (Malayalam)", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/e4ed332e6_imagenovo_novocinemas_com_1785667707256_46hp0r7i_cropped-image_985bbf70.jpg", language: "Malayalam", genre: "Thriller, Crime", rating: "PG15", status: "now_showing", interested_count: 32, star_rating: 0, advance_booking: false },
  { title: "Sakr W Canaria (Arabic)", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/a75d025fe_imagenovo_novocinemas_com_1780901064182_9xk859e5_c9fae3a3.jpg", language: "Arabic", genre: "Action, Comedy", rating: "15+", status: "now_showing", interested_count: 446, star_rating: 0, advance_booking: false },
  { title: "Toy Story 5", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/92664c4fe_imagenovo_novocinemas_com_1778397987933_8dc6bils_f71757a9.jpg", language: "English", genre: "Adventure, Comedy, Animation", rating: "G", status: "now_showing", interested_count: 1213, star_rating: 0, advance_booking: false },
];

function MoviesHero() {
  return (
    <section className="relative bg-secondary min-h-[40dvh] flex items-center">
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/15 rounded-full blur-[110px] pointer-events-none" style={{ animation: 'floatA 8s ease-in-out infinite' }} />
      <div className="absolute bottom-0 left-10 w-64 h-64 bg-accent/10 rounded-full blur-[90px] pointer-events-none" style={{ animation: 'floatB 7s ease-in-out 1.5s infinite' }} />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 w-full">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: "easeOut" }}>
          <div className="flex items-center gap-2 text-primary font-semibold text-sm mb-3">
            <Film className="w-4 h-4" /> ALL MOVIES
          </div>
          <h1 className="text-4xl sm:text-6xl font-bold text-foreground mb-4" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            Now Showing & <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-gradient-x">Coming Soon</span>
          </h1>
          <p className="text-muted-foreground max-w-xl">Catch the latest blockbusters and get advance tickets for upcoming releases across all Novo Cinemas locations.</p>
        </motion.div>
      </div>
    </section>
  );
}

function FiltersBar({ search, setSearch, tab, setTab, genreFilter, setGenreFilter, genres, counts }) {
  return (
    <AnimatedElement>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div className="flex gap-3">
          <button
            onClick={() => setTab("now_showing")}
            className={`flex items-center gap-2 px-4 py-2 rounded-md font-semibold text-sm transition-all ${tab === "now_showing" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground border border-border"}`}
          >
            Now Showing <span className="bg-background/20 rounded px-1.5 text-xs">{counts.now}</span>
          </button>
          <button
            onClick={() => setTab("coming_soon")}
            className={`flex items-center gap-2 px-4 py-2 rounded-md font-semibold text-sm transition-all ${tab === "coming_soon" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground border border-border"}`}
          >
            Coming Soon <span className="bg-background/20 rounded px-1.5 text-xs">{counts.soon}</span>
          </button>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search movies..."
              className="bg-card border border-border rounded-md pl-9 pr-3 py-2 text-sm text-card-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors w-48"
            />
          </div>
          <select
            value={genreFilter}
            onChange={(e) => setGenreFilter(e.target.value)}
            className="bg-card border border-border rounded-md px-3 py-2 text-sm text-card-foreground focus:outline-none focus:border-primary transition-colors"
          >
            <option value="">All Genres</option>
            {genres.map((g) => (<option key={g} value={g}>{g}</option>))}
          </select>
        </div>
      </div>
    </AnimatedElement>
  );
}

function MoviesGrid() {
  const [movies, setMovies] = useState([]);
  const [tab, setTab] = useState("now_showing");
  const [search, setSearch] = useState("");
  const [genreFilter, setGenreFilter] = useState("");

  useEffect(() => { MovieEntity.list().then(setMovies).catch(() => {}); }, []);

  const items = movies.length > 0 ? movies : staticFallback;
  const genres = [...new Set(items.flatMap((m) => (m.genre || "").split(",").map((g) => g.trim())).filter(Boolean))];

  const filtered = items.filter((m) => {
    const statusMatch = (m.status || "now_showing") === tab;
    const searchMatch = m.title?.toLowerCase().includes(search.toLowerCase());
    const genreMatch = !genreFilter || (m.genre || "").includes(genreFilter);
    return statusMatch && searchMatch && genreMatch;
  });

  const counts = {
    now: items.filter((m) => (m.status || "now_showing") === "now_showing").length,
    soon: items.filter((m) => m.status === "coming_soon").length,
  };

  return (
    <section className="bg-background relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <FiltersBar search={search} setSearch={setSearch} tab={tab} setTab={setTab} genreFilter={genreFilter} setGenreFilter={setGenreFilter} genres={genres} counts={counts} />

        <div className={filtered.length === 0 ? "hidden" : "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6"}>
          {filtered.map((movie, i) => (
            <AnimatedElement key={movie.id || movie.title} delay={i * 60}>
              <Link to={`/movies/${(movie.title || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`} className="group relative block rounded-xl overflow-hidden bg-card border border-border transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_60px_-15px_hsl(var(--primary)/0.3)]">
                {movie.advance_booking && (
                  <span className="absolute top-2 left-2 z-10 bg-primary text-primary-foreground text-[10px] font-bold px-2 py-1 rounded">ADVANCE BOOKING</span>
                )}
                {movie.star_rating > 0 && (
                  <span className="absolute top-2 right-2 z-10 flex items-center gap-1 bg-card/80 text-card-foreground text-[10px] font-bold px-2 py-1 rounded">
                    <Star className="w-3 h-3 fill-primary text-primary" /> {movie.star_rating}
                  </span>
                )}
                <div className="aspect-[3/4] overflow-hidden">
                  <img src={movie.image_url} alt={movie.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="p-3">
                  <div className="flex justify-between items-start gap-2 mb-1">
                    <h4 className="font-bold text-sm text-foreground leading-tight line-clamp-2">{movie.title}</h4>
                    <button className="flex-shrink-0 text-muted-foreground hover:text-primary transition-colors">
                      <Heart className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground mb-1 line-clamp-1">{movie.language}</p>
                  <p className="text-xs text-muted-foreground mb-2 line-clamp-1">{movie.genre}</p>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-bold border border-border rounded px-1.5 py-0.5 text-muted-foreground">{movie.rating}</span>
                    <span className="text-[10px] text-muted-foreground">{movie.interested_count} Interested</span>
                  </div>
                  <Button size="sm" className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold text-xs">Book Now</Button>
                </div>
              </Link>
            </AnimatedElement>
          ))}
        </div>

        {filtered.length === 0 && (
          <AnimatedElement className="text-center py-16">
            <p className="text-muted-foreground">No movies match your search.</p>
          </AnimatedElement>
        )}
      </div>
    </section>
  );
}

function GenreExploreSection() {
  const genres = ["Action", "Comedy", "Animation", "Thriller", "Adventure", "Crime"];
  return (
    <section className="bg-secondary relative overflow-hidden">
      <div className="absolute -bottom-24 right-1/4 w-80 h-80 bg-primary/10 rounded-full blur-[110px] pointer-events-none" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <AnimatedElement>
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-8" style={{ fontFamily: "'Montserrat', sans-serif" }}>Browse by Genre</h2>
        </AnimatedElement>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {genres.map((g, i) => (
            <AnimatedElement key={g} delay={i * 70}>
              <a href="#" className="flex items-center justify-center h-20 rounded-xl bg-card border border-border text-card-foreground font-bold hover:border-primary hover:bg-primary hover:text-primary-foreground transition-all duration-300 hover:-translate-y-1">
                {g}
              </a>
            </AnimatedElement>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Movies() {
  return (
    <div className="bg-background">
      <MoviesHero />
      <MoviesGrid />
      <GenreExploreSection />
    </div>
  );
}