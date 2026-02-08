import { useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { formatCurrency, getProgressPercent, timeAgo } from "@/lib/utils-format";
import { CATEGORIES, URGENCY_LEVELS, VERIFICATION_LEVELS } from "@shared/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { motion } from "framer-motion";
import { Heart, MapPin, Clock, ShieldCheck, Share2, Flag, AlertTriangle, Eye, User, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import VerificationBadge, { UnverifiedWarning, VerificationProgress } from "@/components/VerificationBadge";
import ReportDialog from "@/components/ReportDialog";
import { VerificationMediaModal } from "@/components/VerificationMediaModal";
import ImageGallery from "@/components/ImageGallery";
import { useState } from "react";

export default function ListingDetail() {
  const { id } = useParams();
  const { t } = useI18n();
  const listingId = parseInt(id || "0");

  const [donateOpen, setDonateOpen] = useState(false);
  const [verificationModalOpen, setVerificationModalOpen] = useState(false);
  const [donationForm, setDonationForm] = useState({
    amount: "",
    name: "",
    message: "",
    anonymous: false,
  });

  const { data: listing, isLoading } = trpc.listings.getById.useQuery({ id: listingId });
  const { data: donations } = trpc.listings.donations.useQuery({ listingId });
  const donateMutation = trpc.listings.donate.useMutation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="container space-y-8">
          <Skeleton className="h-96 w-full rounded-2xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="container text-center">
          <h1 className="text-2xl font-bold mb-2">{t("no_results")}</h1>
        </div>
      </div>
    );
  }

  const progress = getProgressPercent(listing.collectedAmount, listing.targetAmount);
  const urgency = URGENCY_LEVELS.find(u => u.value === listing.urgency);
  const category = CATEGORIES.find(c => c.value === listing.category);
  const verification = VERIFICATION_LEVELS.find(v => v.value === listing.verificationLevel);
  const isVerified = listing.verificationLevel !== "unverified";

  const handleDonate = async () => {
    if (!donationForm.amount) {
      toast.error("Please enter an amount");
      return;
    }
    try {
      await donateMutation.mutateAsync({
        listingId,
        amount: donationForm.amount,
        donorName: donationForm.anonymous ? undefined : donationForm.name,
        message: donationForm.message,
        isAnonymous: donationForm.anonymous,
      });
      toast.success("Thank you for your donation!");
      setDonateOpen(false);
      setDonationForm({ amount: "", name: "", message: "", anonymous: false });
    } catch (error) {
      toast.error("Donation failed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {/* Image Gallery */}
          {listing.media && listing.media.filter(m => m.type === "image").length > 0 ? (
            <ImageGallery images={listing.media.filter(m => m.type === "image").map(m => m.url)} title={listing.title} />
          ) : (
            <div className="w-full h-96 md:h-[500px] rounded-2xl overflow-hidden bg-muted mb-8 flex items-center justify-center">
              <div className="text-muted-foreground text-center">
                <Heart className="w-16 h-16 mx-auto mb-4 opacity-20" />
                <p className="text-sm">{t("no_image")}</p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Header */}
              <div>
                <div className="flex items-center gap-2 mb-4 flex-wrap">
                  {urgency && (
                    <Badge variant={listing.urgency === "critical" ? "destructive" : "secondary"}>
                      {listing.urgency === "critical" && <AlertTriangle className="w-3 h-3 mr-1" />}
                      {t(urgency.labelKey)}
                    </Badge>
                  )}
                  {category && <Badge variant="outline">{t(category.labelKey)}</Badge>}
                  {listing.verification && (
                    <button
                      onClick={() => setVerificationModalOpen(true)}
                      className="cursor-pointer hover:opacity-80 transition-opacity"
                    >
                      <VerificationBadge level={listing.verificationLevel as any} />
                    </button>
                  )}
                  {!listing.verification && <VerificationBadge level={listing.verificationLevel as any} />}
                </div>

                <h1 className="text-4xl md:text-5xl font-bold mb-4">{listing.title}</h1>

                <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    {listing.city}, {listing.country}
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    {t("detail_created")} {timeAgo(listing.createdAt)}
                  </div>
                  <div className="flex items-center gap-2">
                    <Eye className="w-4 h-4" />
                    {listing.viewCount} {t("detail_views")}
                  </div>
                </div>
              </div>

              {/* Bio Section */}
              {(listing.personName || listing.personAge || listing.backgroundStory) && (
                <div className="bg-card rounded-2xl border border-border/60 p-6">
                  <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                    <User className="w-5 h-5" />
                    {t("detail_bio")}
                  </h2>
                  <div className="space-y-3">
                    {listing.personName && <p><strong>{t("form_person_name")}:</strong> {listing.personName}</p>}
                    {listing.personAge && <p><strong>{t("form_person_age")}:</strong> {listing.personAge}</p>}
                    {listing.backgroundStory && <p className="text-muted-foreground leading-relaxed">{listing.backgroundStory}</p>}
                  </div>
                </div>
              )}

              {/* Story Section */}
              <div className="bg-card rounded-2xl border border-border/60 p-6">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  {t("detail_story")}
                </h2>
                <div className="space-y-4 text-muted-foreground leading-relaxed">
                  {listing.description && <p>{listing.description}</p>}
                  {listing.currentCondition && (
                    <div>
                      <h3 className="font-semibold text-foreground mb-2">{t("form_current_condition")}</h3>
                      <p>{listing.currentCondition}</p>
                    </div>
                  )}
                  {listing.whyHelpNeeded && (
                    <div>
                      <h3 className="font-semibold text-foreground mb-2">{t("form_why_help")}</h3>
                      <p>{listing.whyHelpNeeded}</p>
                    </div>
                  )}
                  {listing.consequences && (
                    <div>
                      <h3 className="font-semibold text-foreground mb-2">{t("form_consequences")}</h3>
                      <p>{listing.consequences}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Donations */}
              {donations && donations.length > 0 && (
                <div className="bg-card rounded-2xl border border-border/60 p-6">
                  <h2 className="text-2xl font-bold mb-4">{t("detail_recent_donations")}</h2>
                  <div className="space-y-3">
                    {donations.map(donation => (
                      <div key={donation.id} className="flex items-center justify-between py-3 border-b border-border/40 last:border-0">
                        <div>
                          <p className="font-semibold">
                            {donation.isAnonymous ? t("anonymous") : donation.donorName || "Donor"}
                          </p>
                          {donation.message && <p className="text-sm text-muted-foreground">{donation.message}</p>}
                        </div>
                        <p className="font-bold text-primary">
                          {formatCurrency(donation.amount, donation.currency)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              {/* Funding Progress Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className="bg-gradient-to-br from-primary/10 to-hope/10 rounded-2xl border border-primary/20 p-6 sticky top-24"
              >
                <h3 className="font-bold text-lg mb-4">{t("detail_funding")}</h3>

                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-2xl font-bold text-primary">
                        {formatCurrency(listing.collectedAmount, listing.currency)}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {t("card_of")} {formatCurrency(listing.targetAmount, listing.currency)}
                      </span>
                    </div>
                    <Progress value={progress} className="h-3 mb-2" />
                    <p className="text-xs text-muted-foreground">
                      {progress}% {t("card_raised")}
                    </p>
                  </div>

                  {listing.lastDonation && (
                    <div className="bg-white/50 rounded-lg p-3 text-sm">
                      <p className="text-muted-foreground mb-1">{t("card_last_donation")}</p>
                      <p className="font-semibold">
                        {listing.lastDonation.isAnonymous ? t("anonymous") : listing.lastDonation.donorName || "Donor"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {timeAgo(listing.lastDonation.createdAt)} {t("card_ago")}
                      </p>
                    </div>
                  )}

                  <Button
                    size="lg"
                    className="w-full bg-gradient-to-r from-primary to-hope hover:opacity-90 text-white"
                    onClick={() => setDonateOpen(true)}
                  >
                    <Heart className="w-4 h-4 mr-2" />
                    {t("detail_donate")}
                  </Button>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      <Share2 className="w-4 h-4 mr-1" />
                      {t("detail_share")}
                    </Button>
                    <ReportDialog listingId={listingId} />
                  </div>
                </div>
              </motion.div>

              {/* Unverified Warning */}
              {!isVerified && <UnverifiedWarning />}

              {/* Verification Progress */}
              <div className="bg-card rounded-2xl border border-border/60 p-6">
                <h3 className="font-bold text-lg mb-4">{t("admin_verifications")}</h3>
                <VerificationProgress
                  levels={{
                    id: listing.verificationLevel === "id_verified" || listing.verificationLevel === "ngo_verified" || listing.verificationLevel === "platform_verified",
                    ngo: listing.verificationLevel === "ngo_verified" || listing.verificationLevel === "platform_verified",
                    platform: listing.verificationLevel === "platform_verified",
                  }}
                />
              </div>

              {/* Contact Info */}
              {(listing.phone || listing.whatsapp || listing.contactEmail) && (
                <div className="bg-card rounded-2xl border border-border/60 p-6">
                  <h3 className="font-bold text-lg mb-4">{t("detail_contact")}</h3>
                  <div className="space-y-2 text-sm">
                    {listing.phone && <p><strong>Phone:</strong> {listing.phone}</p>}
                    {listing.whatsapp && <p><strong>WhatsApp:</strong> {listing.whatsapp}</p>}
                    {listing.contactEmail && <p><strong>Email:</strong> {listing.contactEmail}</p>}
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Donation Dialog */}
      <Dialog open={donateOpen} onOpenChange={setDonateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t("detail_donate")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>{t("detail_donate_amount")}</Label>
              <Input
                type="number"
                placeholder="100"
                value={donationForm.amount}
                onChange={e => setDonationForm(prev => ({ ...prev, amount: e.target.value }))}
                className="mt-2"
              />
            </div>

            <div>
              <Label>{t("detail_donate_name")}</Label>
              <Input
                placeholder="Your name"
                value={donationForm.name}
                onChange={e => setDonationForm(prev => ({ ...prev, name: e.target.value }))}
                className="mt-2"
              />
            </div>

            <div>
              <Label>{t("detail_donate_message")}</Label>
              <Textarea
                placeholder="Your message..."
                value={donationForm.message}
                onChange={e => setDonationForm(prev => ({ ...prev, message: e.target.value }))}
                className="mt-2"
              />
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                id="anonymous"
                checked={donationForm.anonymous}
                onCheckedChange={v => setDonationForm(prev => ({ ...prev, anonymous: !!v }))}
              />
              <Label htmlFor="anonymous" className="cursor-pointer">
                {t("detail_donate_anonymous")}
              </Label>
            </div>

            <Button
              size="lg"
              className="w-full bg-gradient-to-r from-primary to-hope hover:opacity-90 text-white"
              onClick={handleDonate}
              disabled={donateMutation.isPending}
            >
              {donateMutation.isPending ? t("loading") : t("detail_donate_btn")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Verification Media Modal */}
      <VerificationMediaModal
        isOpen={verificationModalOpen}
        onClose={() => setVerificationModalOpen(false)}
        idDocumentUrl={listing?.verification?.idDocumentUrl || undefined}
        selfieUrl={listing?.verification?.selfieUrl || undefined}
        ngoName={listing?.verification?.ngoName || undefined}
        adminReviewStatus={listing?.verification?.adminReviewStatus || undefined}
        reviewedAt={listing?.verification?.reviewedAt || undefined}
      />
    </div>
  );
}
