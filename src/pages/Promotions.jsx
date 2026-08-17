import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Tag, Sparkles, Mail } from "lucide-react";
import { useI18n } from "@/lib/i18n";

const PromotionEntity = base44.entities.Promotion;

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
  { title: "Dukhan Bank Offer", description: "Elevate your movie experiences with Dukhan Bank's Visa Infinite Card!", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/1da692ff0_imagenovo_novocinemas_com_1760255909055_584muavc_7f300905.jpg" },
  { title: "HSBC Offer", description: "Use your HSBC Premier Credit Card to buy a 2D Cool or 7-Star ticket and get a second one, absolutely free.", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/0ca7469c5_imagenovo_novocinemas_com_1762439136986_dy5kfs3i_7157be54.jpg" },
  { title: "Movie Magic", description: "Family Movie for QAR 20", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/5ae6c07dc_imagenovo_novocinemas_com_1780581086972_eze7c7aq_5b9a546e.jpg" },
  { title: "Jetour G700 Draw", description: "Enjoy the ultimate movie experience and stand a chance to drive away in a brand-new Jetour G700!", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/de8bbcb01_imagenovo_novocinemas_com_1782907863080_ji6kcm7n_CENTRO__Preview_Image-_ENG_414_x_295_698de564.jpg" },
  { title: "QNB x 1 Million Life Rewards Points", description: "Your next movie night could be worth 1 Million Life Rewards Points.", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/79c3a732a_imagenovo_novocinemas_com_1782991841405_8vxnyu1o_QNB_1M_414_EN_1e0a9ce2.jpg" },
  { title: "QNB x 50% F&B | Harrods Visa Card", description: "Enjoy 50% OFF on selected F&B items when you pay with your QNB Visa Harrods Card", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/aaddaed82_imagenovo_novocinemas_com_1782990289545_bnt2rdd9_Harrods_414x295_EN_e4b5ab9c.jpg" },
  { title: "QNB | 5X Life Rewards Points + 50% Off Selected F&B", description: "Enjoy 5X Life Rewards Points and 50% off selected Food & Beverages.", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/855065fa1_imagenovo_novocinemas_com_1782991416624_4mpl35mp_QNB_5X_50OFF_414x295_EN_4b9fe9c6.jpg" },
  { title: "Asian Ticket — QAR 35", description: "Big stories, unforgettable characters, and your favorite Asian movies all for just QAR 35", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/e7b9cf658_imagenovo_novocinemas_com_1785917529041_d5nh6z6f_Asia414_8f3d6ad6.jpg" },
  { title: "Earn Avios with Novo Cinemas", description: "Watch more. Earn more. Fly further.", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/89fd3c5c0_imagenovo_novocinemas_com_1759410365077_sh1nt976_29bb51a1.png" },
  { title: "CBQ Offer", description: "Unlock the ultimate movie experience with your CBQ Mastercard Titanium, Mastercard Platinum, Sadara Visa Infinite, Limited Edition World Elite Mastercard.", image_url: "https://media.base44.com/images/public/6a79d5131882645d2925ec8f/c04c69dc0_imagenovo_novocinemas_com_1773305629546_9twl5dv9_efa4a8b7.jpg" },
];

function PromotionsHero() {
  const { t } = useI18n();
  return (
    <section className="relative bg-secondary min-h-[40dvh] flex items-center">
      <div className="absolute top-0 right-10 w-96 h-96 bg-primary/15 rounded-full blur-[110px] pointer-events-none" style={{ animation: 'floatA 8s ease-in-out infinite' }} />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/10 rounded-full blur-[90px] pointer-events-none" style={{ animation: 'floatC 9s ease-in-out 3s infinite' }} />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 w-full">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: "easeOut" }}>
          <div className="flex items-center gap-2 text-primary font-semibold text-sm mb-3">
            <Tag className="w-4 h-4" /> {t("deals_rewards")}
          </div>
          <h1 className="text-4xl sm:text-6xl font-bold text-foreground mb-4" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            {t("offers_promotions").split(" & ")[0]} & <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-gradient-x">{t("offers_promotions").split(" & ")[1]}</span>
          </h1>
          <p className="text-muted-foreground max-w-xl">{t("promotions_hero_desc")}</p>
        </motion.div>
      </div>
    </section>
  );
}

function FeaturedPromotion({ promo }) {
  const { t } = useI18n();
  if (!promo) return null;
  return (
    <AnimatedElement>
      <div className="relative rounded-2xl overflow-hidden bg-card border border-border grid sm:grid-cols-2 items-center mb-10">
        <div className="aspect-[4/3] sm:aspect-auto sm:h-full overflow-hidden">
          <img src={promo.image_url} alt={promo.title} className="w-full h-full object-cover" />
        </div>
        <div className="p-8">
          <div className="flex items-center gap-2 text-primary font-semibold text-xs mb-3">
            <Sparkles className="w-3.5 h-3.5" /> {t("featured")}
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-3" style={{ fontFamily: "'Montserrat', sans-serif" }}>{promo.title}</h2>
          <p className="text-sm text-muted-foreground mb-6">{promo.description}</p>
          <Button className="relative overflow-hidden bg-primary text-primary-foreground hover:bg-primary/90 font-bold px-6">
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-primary-foreground/20 to-transparent animate-[shimmer_3s_ease-in-out_infinite] bg-[length:200%_100%]" />
            <span className="relative">{t("claim_offer")}</span>
          </Button>
        </div>
      </div>
    </AnimatedElement>
  );
}

function PromotionsGrid() {
  const { t } = useI18n();
  const [promotions, setPromotions] = useState([]);
  useEffect(() => { PromotionEntity.list().then(setPromotions).catch(() => {}); }, []);
  const items = promotions.length > 0 ? promotions : staticFallback;
  const [featured, ...rest] = items;

  return (
    <section className="bg-background relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <FeaturedPromotion promo={featured} />
        <AnimatedElement>
          <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-6" style={{ fontFamily: "'Montserrat', sans-serif" }}>{t("all_offers")}</h2>
        </AnimatedElement>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {rest.map((p, i) => (
            <AnimatedElement key={p.id || p.title} delay={i * 80}>
              <div className="group rounded-xl overflow-hidden bg-card border border-border hover:border-primary/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10">
                <div className="aspect-[4/3] overflow-hidden">
                  <img src={p.image_url} alt={p.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-foreground mb-1 line-clamp-1">{p.title}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{p.description}</p>
                  <a href="#" className="text-xs font-semibold text-primary hover:underline">{t("view_details")}</a>
                </div>
              </div>
            </AnimatedElement>
          ))}
        </div>
      </div>
    </section>
  );
}

function NewsletterSection() {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const handleSubmit = (e) => {
    e.preventDefault();
    if (email) setSubmitted(true);
  };
  return (
    <section className="bg-secondary relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[250px] bg-primary/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="relative max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <AnimatedElement>
          <div className="flex items-center justify-center gap-2 text-primary font-semibold text-sm mb-3">
            <Mail className="w-4 h-4" /> {t("stay_updated")}
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-3" style={{ fontFamily: "'Montserrat', sans-serif" }}>
            {t("footer_signup_title")}
          </h2>
          <p className="text-muted-foreground mb-8">{t("newsletter_desc")}</p>
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("footer_email_placeholder")}
              className="flex-1 bg-card border border-border rounded-md px-4 py-3 text-sm text-card-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
            />
            <Button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold px-6">
              {submitted ? t("subscribed") : t("signup_btn")}
            </Button>
          </form>
        </AnimatedElement>
      </div>
    </section>
  );
}

export default function Promotions() {
  return (
    <div className="bg-background">
      <PromotionsHero />
      <PromotionsGrid />
      <NewsletterSection />
    </div>
  );
}