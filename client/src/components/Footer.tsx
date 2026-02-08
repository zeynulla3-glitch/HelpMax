import { useI18n } from "@/lib/i18n";
import { Heart } from "lucide-react";
import { Link } from "wouter";

export default function Footer() {
  const { t } = useI18n();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-muted/50 border-t border-border/50 mt-auto">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-hope flex items-center justify-center">
                <Heart className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-lg">HelpBridge</span>
            </div>
            <p className="text-sm text-muted-foreground max-w-md leading-relaxed">
              {t("footer_about")}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-sm mb-4">{t("footer_links")}</h4>
            <div className="flex flex-col gap-2">
              <Link href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">{t("nav_home")}</Link>
              <Link href="/browse" className="text-sm text-muted-foreground hover:text-foreground transition-colors">{t("nav_browse")}</Link>
              <Link href="/how-it-works" className="text-sm text-muted-foreground hover:text-foreground transition-colors">{t("nav_how_it_works")}</Link>
              <Link href="/create" className="text-sm text-muted-foreground hover:text-foreground transition-colors">{t("nav_create")}</Link>
            </div>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold text-sm mb-4">{t("footer_legal")}</h4>
            <div className="flex flex-col gap-2">
              <span className="text-sm text-muted-foreground">{t("footer_privacy")}</span>
              <span className="text-sm text-muted-foreground">{t("footer_terms")}</span>
              <span className="text-sm text-muted-foreground">{t("footer_contact")}</span>
            </div>
          </div>
        </div>

        <div className="border-t border-border/50 mt-8 pt-6 text-center">
          <p className="text-xs text-muted-foreground">
            &copy; {year} {t("footer_copyright")}
          </p>
        </div>
      </div>
    </footer>
  );
}
