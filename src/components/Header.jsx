import { Link } from "react-router-dom";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu, Search, User, ChevronDown } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export default function Header() {
  const { lang, t, toggle } = useI18n();

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-xl border-b border-white/5 shadow-sm">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-20 gap-4">
          
          {/* Left: Lang Toggle (Hidden on mobile, in menu instead) */}
          <div className="hidden sm:flex items-center w-24">
             <button
                onClick={toggle}
                className="flex items-center gap-2 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors tracking-widest"
              >
                <span className={lang === "ar" ? "text-foreground" : ""}>العربية</span>
                <span className="w-px h-3 bg-border/50"></span>
                <span className={lang === "en" ? "text-foreground" : ""}>ENG</span>
              </button>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden sm:flex items-center justify-center flex-1 gap-6 lg:gap-10 text-[13px] font-semibold tracking-wide text-foreground/80">
            <div className="flex items-center gap-6 lg:gap-8">
              <a href="#" className="hover:text-primary transition-colors flex items-center gap-1">
                {t("nav_food")} <ChevronDown className="w-3 h-3 opacity-50" />
              </a>
              <Link to="/Promotions" className="hover:text-primary transition-colors whitespace-nowrap">
                {t("nav_offers")}
              </Link>
              <a href="#" className="hover:text-primary transition-colors whitespace-nowrap">
                {t("nav_experiences")}
              </a>
            </div>

            <Link to="/" className="flex items-center flex-shrink-0 mx-4 transition-transform hover:scale-105 duration-300">
              <img
                src="https://media.base44.com/images/public/6a79d5131882645d2925ec8f/9ce56d6f7_backend_novocinemas_com_1746115207497_logo_f2bd0639.svg"
                alt="Novo Cinemas"
                onError={(e) => { e.target.style.display = "none"; e.target.nextElementSibling.style.display = "inline"; }}
                className="h-10 w-auto object-contain drop-shadow-[0_0_15px_rgba(255,204,0,0.3)]"
              />
              <span className="font-bold text-2xl text-primary" style={{ display: "none", fontFamily: "'Montserrat', sans-serif" }}>NOVO</span>
            </Link>

            <div className="flex items-center gap-6 lg:gap-8">
              <a href="#" className="hover:text-primary transition-colors whitespace-nowrap">{t("nav_locations")}</a>
              <a href="#" className="hover:text-primary transition-colors whitespace-nowrap">{t("nav_private")}</a>
              <a href="#" className="hover:text-primary transition-colors whitespace-nowrap">{t("nav_premiere")}</a>
              <a href="#" className="hover:text-primary transition-colors whitespace-nowrap">{t("nav_bowling")}</a>
            </div>
          </nav>

          {/* Mobile Logo (visible only on small screens) */}
          <div className="sm:hidden flex-1 flex justify-center">
             <Link to="/" className="flex items-center flex-shrink-0">
              <img
                src="https://media.base44.com/images/public/6a79d5131882645d2925ec8f/9ce56d6f7_backend_novocinemas_com_1746115207497_logo_f2bd0639.svg"
                alt="Novo Cinemas"
                className="h-8 w-auto object-contain"
              />
            </Link>
          </div>

          {/* Right: Actions */}
          <div className="hidden sm:flex items-center justify-end gap-5 w-24">
            <button className="text-muted-foreground hover:text-primary transition-transform hover:scale-110 duration-200">
              <Search className="w-[18px] h-[18px]" />
            </button>
            <button className="text-muted-foreground hover:text-primary transition-transform hover:scale-110 duration-200">
              <User className="w-[18px] h-[18px]" />
            </button>
          </div>

          {/* Mobile Menu */}
          <Sheet>
            <SheetTrigger asChild className="sm:hidden">
              <Button variant="ghost" size="icon" className="text-foreground hover:bg-white/5">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="bg-background/95 backdrop-blur-xl border-border/20 w-80">
              <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
              <div className="flex justify-between items-center mt-6 mb-8 px-2">
                 <button
                  onClick={toggle}
                  className="flex items-center gap-2 text-sm font-bold text-muted-foreground"
                >
                  <span className={lang === "ar" ? "text-primary" : ""}>العربية</span>
                  <span className="w-px h-3 bg-border/50"></span>
                  <span className={lang === "en" ? "text-primary" : ""}>ENG</span>
                </button>
                <div className="flex gap-4">
                  <Search className="w-5 h-5 text-muted-foreground" />
                  <User className="w-5 h-5 text-muted-foreground" />
                </div>
              </div>
              <nav className="flex flex-col gap-6 px-2 text-foreground/90 font-medium tracking-wide">
                <Link to="/" className="hover:text-primary transition-colors text-lg">{t("nav_home")}</Link>
                <a href="#" className="hover:text-primary transition-colors text-lg">{t("nav_food")}</a>
                <Link to="/Promotions" className="hover:text-primary transition-colors text-lg">{t("nav_offers")}</Link>
                <a href="#" className="hover:text-primary transition-colors text-lg">{t("nav_experiences")}</a>
                <Link to="/Movies" className="hover:text-primary transition-colors text-lg">{t("nav_movies")}</Link>
                <a href="#" className="hover:text-primary transition-colors text-lg">{t("nav_locations")}</a>
                <a href="#" className="hover:text-primary transition-colors text-lg">{t("nav_private")}</a>
                <a href="#" className="hover:text-primary transition-colors text-lg">{t("nav_premiere")}</a>
                <a href="#" className="hover:text-primary transition-colors text-lg">{t("nav_bowling")}</a>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}