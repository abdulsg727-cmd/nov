import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Facebook, Youtube, Instagram, Twitter, MessageCircle, Phone, Mail, MapPin, Smartphone } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export default function Footer() {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email) setSubmitted(true);
  };

  return (
    <footer className="bg-secondary text-secondary-foreground border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-10">
          <div>
            <Link to="/" className="inline-flex items-center mb-4">
              <img
                src="https://media.base44.com/images/public/6a79d5131882645d2925ec8f/509121dd2_backend_novocinemas_com_1746115592548_NOVO_LOGO-01_0531cd8c.png"
                alt="Novo Cinemas"
                onError={(e) => { e.target.style.display = "none"; e.target.nextElementSibling.style.display = "inline"; }}
                className="h-10 w-auto object-contain"
              />
              <span className="font-bold text-2xl text-primary" style={{ display: "none", fontFamily: "'Montserrat', sans-serif" }}>NOVO</span>
            </Link>
            <p className="text-sm text-muted-foreground">{t("footer_tagline")}</p>
          </div>

          <div>
            <h4 className="font-bold text-foreground mb-4 text-sm">{t("footer_company")}</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-primary transition-colors">{t("footer_about")}</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">{t("footer_advertise")}</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">{t("footer_careers")}</a></li>
              <li><Link to="/Promotions" className="hover:text-primary transition-colors">{t("footer_promotions")}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-foreground mb-4 text-sm">{t("footer_support")}</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-primary transition-colors">{t("footer_contact")}</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">{t("footer_privacy")}</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">{t("footer_terms")}</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">{t("footer_faqs")}</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-foreground mb-2 text-sm">{t("footer_signup_title")}</h4>
            <p className="text-xs text-muted-foreground mb-4">{t("footer_signup_desc")}</p>
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("footer_email_placeholder")}
                className="flex-1 bg-card border border-border rounded-md px-3 py-2 text-xs text-card-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
              />
              <Button type="submit" size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold text-xs">
                {submitted ? t("footer_done") : t("signup_btn")}
              </Button>
            </form>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 pt-8 border-t border-border">
          <div>
            <h3 className="font-bold text-foreground mb-3 text-sm">{t("footer_ways")}</h3>
            <div className="flex gap-3">
              <a href="https://play.google.com/store/apps/details?id=com.grandcinema.gcapp.screens" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 border border-border rounded-md px-2 py-1.5 text-muted-foreground hover:text-primary hover:border-primary transition-colors">
                <Smartphone className="w-4 h-4" /> <span className="text-xs">Android</span>
              </a>
              <a href="https://apps.apple.com/in/app/novo-cinemas/id363121411" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 border border-border rounded-md px-2 py-1.5 text-muted-foreground hover:text-primary hover:border-primary transition-colors">
                <Smartphone className="w-4 h-4" /> <span className="text-xs">iOS</span>
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-foreground mb-3 text-sm">{t("footer_talk")}</h4>
            <a href="tel:44260777" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-1">
              <Phone className="w-3.5 h-3.5" /> 44260777
            </a>
            <a href="#" className="text-xs text-primary hover:underline">{t("footer_assistance")}</a>
          </div>

          <div>
            <h4 className="font-bold text-foreground mb-3 text-sm">{t("footer_email_us")}</h4>
            <a href="mailto:callcenterqatar@novocinemas.com" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors break-all">
              <Mail className="w-3.5 h-3.5 flex-shrink-0" /> callcenterqatar@novocinemas.com
            </a>
          </div>

          <div>
            <h4 className="font-bold text-foreground mb-3 text-sm">{t("footer_find")}</h4>
            <p className="flex items-start gap-2 text-sm text-muted-foreground">
              <MapPin className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              Floors 3-5, QDB Building B. Grand Hamad Street, PO Box 24953, Doha, Qatar
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 mt-8 border-t border-border">
          <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} {t("footer_rights")}</p>
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-foreground mr-2">{t("footer_connect")}</span>
            <a href="https://www.facebook.com/novocinemasQTR" target="_blank" rel="noopener noreferrer" className="p-2 rounded-full border border-border text-muted-foreground hover:text-primary hover:border-primary transition-colors">
              <Facebook className="w-4 h-4" />
            </a>
            <a href="https://www.youtube.com/@Novocinemas" target="_blank" rel="noopener noreferrer" className="p-2 rounded-full border border-border text-muted-foreground hover:text-primary hover:border-primary transition-colors">
              <Youtube className="w-4 h-4" />
            </a>
            <a href="https://www.instagram.com/novocinemas_qtr" target="_blank" rel="noopener noreferrer" className="p-2 rounded-full border border-border text-muted-foreground hover:text-primary hover:border-primary transition-colors">
              <Instagram className="w-4 h-4" />
            </a>
            <a href="https://x.com/novocinemas_qtr" target="_blank" rel="noopener noreferrer" className="p-2 rounded-full border border-border text-muted-foreground hover:text-primary hover:border-primary transition-colors">
              <Twitter className="w-4 h-4" />
            </a>
            <a href="https://api.whatsapp.com/send/?phone=97450308060" target="_blank" rel="noopener noreferrer" className="p-2 rounded-full border border-border text-muted-foreground hover:text-primary hover:border-primary transition-colors">
              <MessageCircle className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}