import { useI18n } from "@/lib/i18n";
import { motion } from "framer-motion";
import { Heart, Shield, Globe, CheckCircle2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function HowItWorks() {
  const { t } = useI18n();

  const steps = [
    {
      number: 1,
      icon: Heart,
      title: t("how_step1_title"),
      desc: t("how_step1_desc"),
      details: [
        t("form_title"),
        t("form_category"),
        t("form_urgency"),
        t("form_description"),
        t("form_target_amount"),
      ],
    },
    {
      number: 2,
      icon: Shield,
      title: t("how_step2_title"),
      desc: t("how_step2_desc"),
      details: [
        t("form_id_upload"),
        t("form_selfie"),
        t("form_ngo_name"),
        t("admin_approve"),
      ],
    },
    {
      number: 3,
      icon: Globe,
      title: t("how_step3_title"),
      desc: t("how_step3_desc"),
      details: [
        t("detail_donate"),
        t("detail_share"),
        t("trust_transparency"),
        t("form_success_title"),
      ],
    },
  ];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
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
      {/* Header */}
      <section className="py-16 md:py-24">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center"
          >
            <h1 className="text-4xl md:text-5xl font-bold mb-6">{t("section_how_title")}</h1>
            <p className="text-lg text-muted-foreground mb-8">{t("section_how_desc")}</p>
          </motion.div>
        </div>
      </section>

      {/* Main Steps */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container">
          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="space-y-12"
          >
            {steps.map((step, idx) => (
              <motion.div key={idx} variants={item}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                  {/* Content */}
                  <div className={idx % 2 === 1 ? "md:order-2" : ""}>
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-hope flex items-center justify-center flex-shrink-0">
                        <step.icon className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <span className="text-sm font-semibold text-primary">
                          {t("form_step")} {step.number}
                        </span>
                        <h2 className="text-2xl md:text-3xl font-bold">{step.title}</h2>
                      </div>
                    </div>

                    <p className="text-muted-foreground text-lg mb-6 leading-relaxed">
                      {step.desc}
                    </p>

                    <div className="space-y-3">
                      {step.details.map((detail, i) => (
                        <div key={i} className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-hope flex-shrink-0 mt-0.5" />
                          <span className="text-foreground">{detail}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Visual */}
                  <div className={idx % 2 === 1 ? "md:order-1" : ""}>
                    <div className="bg-gradient-to-br from-primary/10 to-hope/10 rounded-2xl border border-primary/20 p-12 flex items-center justify-center h-96">
                      <div className="text-center">
                        <step.icon className="w-24 h-24 text-primary/30 mx-auto mb-4" />
                        <p className="text-sm text-muted-foreground">{t("section_how_desc")}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Arrow */}
                {idx < steps.length - 1 && (
                  <div className="flex justify-center my-12">
                    <ArrowRight className="w-6 h-6 text-primary/30 rotate-90" />
                  </div>
                )}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Trust & Safety */}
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
              { icon: CheckCircle2, title: t("trust_privacy"), desc: t("trust_privacy_desc") },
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

      {/* CTA */}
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
              <Link href="/create">
                <Button size="lg" variant="outline" className="px-8">
                  {t("hero_create")}
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
