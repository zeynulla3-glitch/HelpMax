import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { useI18n, Language } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Heart, Menu, Globe, User, LogOut, Plus, LayoutDashboard } from "lucide-react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { useState } from "react";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { t, lang, setLang } = useI18n();
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/", label: t("nav_home") },
    { href: "/browse", label: t("nav_browse") },
    { href: "/how-it-works", label: t("nav_how_it_works") },
  ];

  const isActive = (href: string) => location === href;

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border/50"
    >
      <div className="container flex items-center justify-between h-16">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-hope flex items-center justify-center">
            <Heart className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg hidden sm:block text-foreground">HelpBridge</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map(link => (
            <Link key={link.href} href={link.href}>
              <span className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive(link.href)
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}>
                {link.label}
              </span>
            </Link>
          ))}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {/* Language Selector */}
          <Select value={lang} onValueChange={(v) => setLang(v as Language)}>
            <SelectTrigger className="w-auto gap-1 border-0 bg-transparent shadow-none h-9 px-2">
              <Globe className="w-4 h-4 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="en">EN</SelectItem>
              <SelectItem value="ru">RU</SelectItem>
              <SelectItem value="az">AZ</SelectItem>
            </SelectContent>
          </Select>

          {isAuthenticated ? (
            <>
              <Link href="/create">
                <Button size="sm" className="hidden sm:flex gap-1.5 bg-gradient-to-r from-primary to-hope hover:opacity-90 text-white">
                  <Plus className="w-4 h-4" />
                  {t("nav_create")}
                </Button>
              </Link>
              {user?.role === "admin" && (
                <Link href="/admin">
                  <Button variant="ghost" size="sm" className="hidden sm:flex gap-1.5">
                    <LayoutDashboard className="w-4 h-4" />
                    {t("nav_admin")}
                  </Button>
                </Link>
              )}
              <Link href="/my-listings">
                <Button variant="ghost" size="icon" className="h-9 w-9">
                  <User className="w-4 h-4" />
                </Button>
              </Link>
              <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => logout()}>
                <LogOut className="w-4 h-4" />
              </Button>
            </>
          ) : (
            <a href={getLoginUrl()}>
              <Button size="sm" className="bg-gradient-to-r from-primary to-hope hover:opacity-90 text-white">
                {t("nav_login")}
              </Button>
            </a>
          )}

          {/* Mobile Menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden h-9 w-9">
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <nav className="flex flex-col gap-2 mt-8">
                {navLinks.map(link => (
                  <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)}>
                    <span className={`block px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                      isActive(link.href) ? "bg-primary/10 text-primary" : "text-foreground hover:bg-muted"
                    }`}>
                      {link.label}
                    </span>
                  </Link>
                ))}
                {isAuthenticated && (
                  <>
                    <Link href="/create" onClick={() => setMobileOpen(false)}>
                      <span className="block px-4 py-3 rounded-lg text-sm font-medium text-foreground hover:bg-muted">
                        {t("nav_create")}
                      </span>
                    </Link>
                    <Link href="/my-listings" onClick={() => setMobileOpen(false)}>
                      <span className="block px-4 py-3 rounded-lg text-sm font-medium text-foreground hover:bg-muted">
                        {t("nav_my_listings")}
                      </span>
                    </Link>
                    {user?.role === "admin" && (
                      <Link href="/admin" onClick={() => setMobileOpen(false)}>
                        <span className="block px-4 py-3 rounded-lg text-sm font-medium text-foreground hover:bg-muted">
                          {t("nav_admin")}
                        </span>
                      </Link>
                    )}
                  </>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </motion.header>
  );
}
