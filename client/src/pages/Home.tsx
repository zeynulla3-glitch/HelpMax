import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import ListingCard from "@/components/ListingCard";
import ListingCardSkeleton from "@/components/ListingCardSkeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { Heart, Shield, Zap, Globe, ArrowRight, CheckCircle2 } from "lucide-react";
import SwipeableListings from "@/components/SwipeableListings";

export default function Home() {
  const { t } = useI18n();
  const { isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: urgentData, isLoading: urgentLoading } = trpc.listings.urgent.useQuery();
  const { data: successData, isLoading: successLoading } = trpc.listings.successStories.useQuery();
  const { data: approvedData, isLoading: approvedLoading } = trpc.listings.approved.useQuery();

  const urgentListings = urgentData ?? [];
  const successListings = successData ?? [];
  const approvedListings = approvedData ?? [];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Hero Section */}
      <section className="relative py-16 md:py-24 overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 right-10 w-72 h-72 bg-hope/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-10 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        </div>

        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center"
          >
            <div className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
              <Heart className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">{t("section_urgent")}</span>
            </div>

            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              {t("hero_title")}
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground mb-8 leading-relaxed max-w-2xl mx-auto">
              {t("hero_subtitle")}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center mb-12">
              <Link href="/browse">
                <Button size="lg" className="bg-gradient-to-r from-primary to-hope hover:opacity-90 text-white px-8">
                  {t("hero_cta")}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              {isAuthenticated ? (
                <Link href="/create">
                  <Button size="lg" variant="outline" className="px-8">
                    {t("hero_create")}
                  </Button>
                </Link>
              ) : (
                <a href={getLoginUrl()}>
                  <Button size="lg" variant="outline" className="px-8">
                    {t("hero_create")}
                  </Button>
                </a>
              )}
            </div>

            {/* Search Bar */}
            <div className="relative max-w-md mx-auto">
              <Input
                placeholder={t("hero_search_placeholder")}
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="h-12 pl-4 pr-12 rounded-full border-2 border-primary/20 focus:border-primary"
              />
              <button className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-gradient-to-r from-primary to-hope flex items-center justify-center text-white hover:opacity-90">
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Urgent Cases Section */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <div className="flex items-center gap-3 mb-2">
              <Zap className="w-5 h-5 text-destructive" />
              <span className="text-sm font-semibold text-destructive">{t("section_urgent")}</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-3">{t("section_urgent")}</h2>
            <p className="text-muted-foreground">{t("section_urgent_desc")}</p>
          </motion.div>

          <SwipeableListings listings={urgentListings} isLoading={urgentLoading} />

          <div className="text-center mt-12">
            <Link href="/browse">
              <Button variant="outline" size="lg">
                {t("nav_browse")}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Approved Listings Section */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <div className="flex items-center gap-3 mb-2">
              <CheckCircle2 className="w-5 h-5 text-hope" />
              <span className="text-sm font-semibold text-hope">{t("section_approved")}</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-3">{t("section_approved")}</h2>
            <p className="text-muted-foreground">{t("section_approved_desc")}</p>
          </motion.div>

          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {approvedLoading ? (
              [...Array(3)].map((_, i) => <ListingCardSkeleton key={i} />)
            ) : approvedListings.length > 0 ? (
              approvedListings.map((listing, idx) => (
                <motion.div key={listing.id} variants={item}>
                  <ListingCard listing={listing} index={idx} />
                </motion.div>
              ))
            ) : (
              <div className="col-span-full text-center py-12 text-muted-foreground">
                {t("no_results")}
              </div>
            )}
          </motion.div>

          <div className="text-center mt-12">
            <Link href="/browse">
              <Button variant="outline" size="lg">
                {t("nav_browse")}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Success Stories Section */}
      <section className="py-16 md:py-24">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <div className="flex items-center gap-3 mb-2">
              <CheckCircle2 className="w-5 h-5 text-hope" />
              <span className="text-sm font-semibold text-hope">{t("section_success")}</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-3">{t("section_success")}</h2>
            <p className="text-muted-foreground">{t("section_success_desc")}</p>
          </motion.div>

          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {successLoading ? (
              [...Array(3)].map((_, i) => <ListingCardSkeleton key={i} />)
            ) : successListings.length > 0 ? (
              successListings.map((listing, idx) => (
                <motion.div key={listing.id} variants={item}>
                  <ListingCard listing={listing} index={idx} />
                </motion.div>
              ))
            ) : (
              <div className="col-span-full text-center py-12 text-muted-foreground">
                {t("no_results")}
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-3">{t("section_how_title")}</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">{t("section_how_desc")}</p>
          </motion.div>

          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {[
              { icon: Heart, title: t("how_step1_title"), desc: t("how_step1_desc") },
              { icon: Shield, title: t("how_step2_title"), desc: t("how_step2_desc") },
              { icon: Globe, title: t("how_step3_title"), desc: t("how_step3_desc") },
            ].map((step, idx) => (
              <motion.div key={idx} variants={item} className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-hope/20 flex items-center justify-center mx-auto mb-4">
                  <step.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{step.title}</h3>
                <p className="text-muted-foreground">{step.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Trust & Safety Section */}
      <section className="py-16 md:py-24">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-3">{t("section_trust_title")}</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">{t("section_trust_desc")}</p>
          </motion.div>

          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 gap-8"
          >
            {[
              { icon: Shield, title: t("trust_verification"), desc: t("trust_verification_desc") },
              { icon: Globe, title: t("trust_transparency"), desc: t("trust_transparency_desc") },
              { icon: Heart, title: t("trust_safety"), desc: t("trust_safety_desc") },
              { icon: Zap, title: t("trust_privacy"), desc: t("trust_privacy_desc") },
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                variants={item}
                className="bg-card rounded-2xl border border-border/60 p-6 hover:border-primary/40 transition-colors"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">{feature.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24 bg-gradient-to-r from-primary/10 to-hope/10 border-t border-border/50">
        <div className="container text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-6">{t("hero_title")}</h2>
            <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">{t("hero_subtitle")}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/browse">
                <Button size="lg" className="bg-gradient-to-r from-primary to-hope hover:opacity-90 text-white px-8">
                  {t("hero_cta")}
                </Button>
              </Link>
              {isAuthenticated ? (
                <Link href="/create">
                  <Button size="lg" variant="outline" className="px-8">
                    {t("hero_create")}
                  </Button>
                </Link>
              ) : (
                <a href={getLoginUrl()}>
                  <Button size="lg" variant="outline" className="px-8">
                    {t("hero_create")}
                  </Button>
                </a>
              )}
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
