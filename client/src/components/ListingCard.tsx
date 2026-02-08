import { useI18n } from "@/lib/i18n";
import { formatCurrency, getProgressPercent, timeAgo } from "@/lib/utils-format";
import { CATEGORIES, URGENCY_LEVELS, VERIFICATION_LEVELS } from "@shared/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { MapPin, Clock, ShieldCheck, Heart, Eye, AlertTriangle, Image as ImageIcon } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";

interface ListingCardProps {
  listing: {
    id: number;
    title: string;
    category: string;
    urgency: string;
    country: string;
    city: string;
    targetAmount: string;
    collectedAmount: string;
    currency: string;
    verificationLevel: string;
    personName?: string | null;
    personAge?: number | null;
    backgroundStory?: string | null;
    description: string;
    viewCount: number;
    createdAt: Date | string;
    isSuccess?: boolean;
    mediaUrls?: string[];
  };
  index?: number;
}

export default function ListingCard({ listing, index = 0 }: ListingCardProps) {
  const { t } = useI18n();
  const progress = getProgressPercent(listing.collectedAmount, listing.targetAmount);
  const urgency = URGENCY_LEVELS.find(u => u.value === listing.urgency);
  const category = CATEGORIES.find(c => c.value === listing.category);
  const verification = VERIFICATION_LEVELS.find(v => v.value === listing.verificationLevel);
  const isVerified = listing.verificationLevel !== "unverified";
  const imageUrl = listing.mediaUrls?.[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08, ease: "easeOut" }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="group"
    >
      <Link href={`/listing/${listing.id}`}>
        <div className="bg-card rounded-2xl border border-border/60 overflow-hidden shadow-sm hover:shadow-lg transition-shadow duration-300">
          {/* Top gradient bar based on urgency */}
          <div className={`h-1 ${
            listing.urgency === "critical" ? "bg-gradient-to-r from-red-500 to-red-400" :
            listing.urgency === "urgent" ? "bg-gradient-to-r from-amber-500 to-amber-400" :
            "bg-gradient-to-r from-primary to-hope"
          }`} />

          {/* Main content: Image and Info side by side */}
          <div className="flex flex-col sm:flex-row">
            {/* Image section - left side */}
            <div className="w-full sm:w-40 h-40 sm:h-auto flex-shrink-0 bg-muted relative overflow-hidden">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={listing.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-muted to-muted-foreground/10">
                  <ImageIcon className="w-8 h-8 text-muted-foreground/40" />
                </div>
              )}
              {/* Urgency badge overlay */}
              {listing.urgency === "critical" && (
                <div className="absolute top-2 left-2">
                  <Badge className="bg-red-500 text-white animate-pulse">
                    <AlertTriangle className="w-3 h-3 mr-1" />
                    {t("urgency_critical")}
                  </Badge>
                </div>
              )}
            </div>

            {/* Info section - right side */}
            <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between">
              {/* Header: badges */}
              <div>
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  {urgency && listing.urgency !== "critical" && (
                    <Badge variant={listing.urgency === "urgent" ? "secondary" : "outline"} className="text-xs">
                      {t(urgency.labelKey)}
                    </Badge>
                  )}
                  {category && (
                    <Badge variant="outline" className="text-xs">
                      {t(category.labelKey)}
                    </Badge>
                  )}
                  {isVerified && (
                    <Tooltip>
                      <TooltipTrigger>
                        <Badge variant="secondary" className="text-xs bg-hope/10 text-hope border-hope/20">
                          <ShieldCheck className="w-3 h-3 mr-1" />
                          {t(verification?.labelKey ?? "verified")}
                        </Badge>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="text-xs">{t("trust_verification_desc")}</p>
                      </TooltipContent>
                    </Tooltip>
                  )}
                  {listing.isSuccess && (
                    <Badge className="bg-hope text-white text-xs">
                      <Heart className="w-3 h-3 mr-1" />
                      Success
                    </Badge>
                  )}
                </div>

                {/* Title */}
                <h3 className="font-semibold text-base leading-snug mb-1 text-card-foreground group-hover:text-primary transition-colors line-clamp-2">
                  {listing.title}
                </h3>

                {/* Location */}
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{listing.city}, {listing.country}</span>
                </div>

                {/* Description excerpt */}
                <p className="text-xs text-muted-foreground line-clamp-2 mb-3 leading-relaxed">
                  {listing.backgroundStory || listing.description}
                </p>
              </div>

              {/* Funding progress */}
              <div className="space-y-2 mb-3">
                <div className="flex justify-between items-baseline">
                  <span className="text-sm font-semibold text-primary">
                    {formatCurrency(listing.collectedAmount, listing.currency)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {t("card_of")} {formatCurrency(listing.targetAmount, listing.currency)}
                  </span>
                </div>
                <div className="relative">
                  <Progress value={progress} className="h-2" />
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{progress}% {t("card_raised")}</span>
                  <span>{formatCurrency(parseFloat(listing.targetAmount) - parseFloat(listing.collectedAmount), listing.currency)} {t("card_remaining")}</span>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-2 border-t border-border/40">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" />
                    {listing.viewCount}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {timeAgo(listing.createdAt)}
                  </span>
                </div>
                <Button size="sm" variant="default" className="h-7 text-xs bg-gradient-to-r from-primary to-hope hover:opacity-90 text-white">
                  <Heart className="w-3 h-3 mr-1" />
                  {t("card_help_now")}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
