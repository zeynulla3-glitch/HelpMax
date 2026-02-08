import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { CATEGORIES, URGENCY_LEVELS, CURRENCIES, FUNDING_PURPOSES } from "@shared/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2, Upload, MapPin, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import FileUploadZone from "@/components/FileUploadZone";
import LocationSelector from "@/components/LocationSelector";

const STEPS = [
  { id: 1, label: "form_step1", title: "form_title" },
  { id: 2, label: "form_step2", title: "form_person_name" },
  { id: 3, label: "form_step3", title: "form_description" },
  { id: 4, label: "form_step4", title: "form_target_amount" },
  { id: 5, label: "form_step5", title: "form_upload_images" },
  { id: 6, label: "form_step6", title: "form_phone" },
];

export default function CreateListing() {
  const { user } = useAuth();
  const { t } = useI18n();
  const [, navigate] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [successOpen, setSuccessOpen] = useState(false);
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    // Step 1
    title: "",
    category: "",
    urgency: "normal",
    // Step 2
    country: "",
    city: "",
    region: "",
    institution: "",
    personName: "",
    personAge: "",
    personGender: "",
    backgroundStory: "",
    // Step 3
    description: "",
    currentCondition: "",
    whyHelpNeeded: "",
    consequences: "",
    // Step 4
    targetAmount: "",
    currency: "USD",
    fundingPurpose: "",
    deadline: "",
    // Step 5
    mediaFiles: [] as File[],
    // Step 6
    phone: "",
    whatsapp: "",
    contactEmail: "",
    donationMethods: "",
  });

  const createMutation = trpc.listings.create.useMutation();
  const uploadMediaMutation = trpc.listings.uploadMedia.useMutation();

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        if (!formData.title || !formData.category) {
          toast.error(t("error"));
          return false;
        }
        return true;
      case 2:
        if (!formData.country || !formData.city) {
          toast.error(t("error"));
          return false;
        }
        return true;
      case 3:
        if (!formData.description) {
          toast.error(t("error"));
          return false;
        }
        return true;
      case 4:
        if (!formData.targetAmount) {
          toast.error(t("error"));
          return false;
        }
        return true;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, STEPS.length));
    }
  };

  const handlePrev = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      // 1. Create the listing
      const result = await createMutation.mutateAsync({
        title: formData.title,
        category: formData.category as any,
        urgency: formData.urgency as any,
        country: formData.country,
        city: formData.city,
        region: formData.region || undefined,
        institution: formData.institution || undefined,
        personName: formData.personName || undefined,
        personAge: formData.personAge ? parseInt(formData.personAge) : undefined,
        personGender: (formData.personGender || undefined) as any,
        backgroundStory: formData.backgroundStory || undefined,
        description: formData.description,
        currentCondition: formData.currentCondition || undefined,
        whyHelpNeeded: formData.whyHelpNeeded || undefined,
        consequences: formData.consequences || undefined,
        targetAmount: formData.targetAmount,
        currency: formData.currency,
        fundingPurpose: formData.fundingPurpose || undefined,
        deadline: formData.deadline || undefined,
        phone: formData.phone || undefined,
        whatsapp: formData.whatsapp || undefined,
        contactEmail: formData.contactEmail || undefined,
        donationMethods: formData.donationMethods || undefined,
      });

      // 2. Upload media files if any
      if (mediaFiles.length > 0) {
        for (const file of mediaFiles) {
          try {
            const base64 = await fileToBase64(file);
            const type = file.type.startsWith("video/") ? "video" as const : 
                         file.type.startsWith("image/") ? "image" as const : "document" as const;
            await uploadMediaMutation.mutateAsync({
              listingId: result.id,
              type,
              base64,
              filename: file.name,
              mimeType: file.type,
            });
          } catch (err) {
            console.error("Failed to upload file:", file.name, err);
          }
        }
      }

      setSuccessOpen(true);
      setTimeout(() => {
        navigate("/my-listings");
      }, 2000);
    } catch (error) {
      console.error("Form submission error:", error);
      const errorMsg = error instanceof Error ? error.message : t("error");
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        // Remove data URL prefix (e.g., "data:image/png;base64,")
        const base64 = result.split(",")[1];
        resolve(base64);
      };
      reader.onerror = reject;
    });
  };

  const progress = (currentStep / STEPS.length) * 100;

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container max-w-2xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold mb-2">{t("nav_create")}</h1>
          <p className="text-muted-foreground">{t("form_success_desc")}</p>
        </motion.div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold text-muted-foreground">
              {t("form_step")} {currentStep} {t("card_of")} {STEPS.length}
            </span>
            <span className="text-sm font-semibold text-primary">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Steps indicator */}
        <div className="grid grid-cols-6 gap-2 mb-8">
          {STEPS.map(step => (
            <button
              key={step.id}
              onClick={() => step.id < currentStep && setCurrentStep(step.id)}
              className={`h-10 rounded-lg font-semibold text-xs transition-all ${
                step.id === currentStep
                  ? "bg-primary text-white"
                  : step.id < currentStep
                  ? "bg-hope text-white"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {step.id < currentStep ? <CheckCircle2 className="w-4 h-4 mx-auto" /> : step.id}
            </button>
          ))}
        </div>

        {/* Form */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>{t(STEPS[currentStep - 1].title)}</CardTitle>
                <CardDescription>{t(STEPS[currentStep - 1].label)}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Step 1: Basic Info */}
                {currentStep === 1 && (
                  <div className="space-y-4">
                    <div>
                      <Label>{t("form_title")}</Label>
                      <Input
                        placeholder={t("form_title_placeholder")}
                        value={formData.title}
                        onChange={e => handleInputChange("title", e.target.value)}
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <Label>{t("form_category")}</Label>
                      <Select value={formData.category} onValueChange={v => handleInputChange("category", v)}>
                        <SelectTrigger className="mt-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {CATEGORIES.map(cat => (
                            <SelectItem key={cat.value} value={cat.value}>
                              {t(cat.labelKey)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>{t("form_urgency")}</Label>
                      <Select value={formData.urgency} onValueChange={v => handleInputChange("urgency", v)}>
                        <SelectTrigger className="mt-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {URGENCY_LEVELS.map(urg => (
                            <SelectItem key={urg.value} value={urg.value}>
                              {t(urg.labelKey)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}

                {/* Step 2: Location & Bio */}
                {currentStep === 2 && (
                  <div className="space-y-4">
                    <LocationSelector
                      initialCountry={formData.country}
                      initialCity={formData.city}
                      onLocationSelect={(location) => {
                        handleInputChange("country", location.country);
                        handleInputChange("city", location.city);
                      }}
                    />
                    <div>
                      <Label>{t("form_person_name")}</Label>
                      <Input
                        placeholder={t("form_person_name")}
                        value={formData.personName}
                        onChange={e => handleInputChange("personName", e.target.value)}
                        className="mt-2"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>{t("form_person_age")}</Label>
                        <Input
                          type="number"
                          placeholder="25"
                          value={formData.personAge}
                          onChange={e => handleInputChange("personAge", e.target.value)}
                          className="mt-2"
                        />
                      </div>
                      <div>
                        <Label>{t("form_person_gender")}</Label>
                        <Select value={formData.personGender} onValueChange={v => handleInputChange("personGender", v)}>
                          <SelectTrigger className="mt-2">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="male">{t("gender_male")}</SelectItem>
                            <SelectItem value="female">{t("gender_female")}</SelectItem>
                            <SelectItem value="other">{t("gender_other")}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div>
                      <Label>{t("form_background_story")}</Label>
                      <Textarea
                        placeholder={t("form_background_story")}
                        value={formData.backgroundStory}
                        onChange={e => handleInputChange("backgroundStory", e.target.value)}
                        className="mt-2 min-h-[100px]"
                      />
                    </div>
                  </div>
                )}

                {/* Step 3: Story */}
                {currentStep === 3 && (
                  <div className="space-y-4">
                    <div>
                      <Label>{t("form_description")}</Label>
                      <Textarea
                        placeholder={t("form_description")}
                        value={formData.description}
                        onChange={e => handleInputChange("description", e.target.value)}
                        className="mt-2 min-h-[150px]"
                      />
                    </div>
                    <div>
                      <Label>{t("form_current_condition")}</Label>
                      <Textarea
                        placeholder={t("form_current_condition")}
                        value={formData.currentCondition}
                        onChange={e => handleInputChange("currentCondition", e.target.value)}
                        className="mt-2 min-h-[100px]"
                      />
                    </div>
                    <div>
                      <Label>{t("form_why_help")}</Label>
                      <Textarea
                        placeholder={t("form_why_help")}
                        value={formData.whyHelpNeeded}
                        onChange={e => handleInputChange("whyHelpNeeded", e.target.value)}
                        className="mt-2 min-h-[100px]"
                      />
                    </div>
                    <div>
                      <Label>{t("form_consequences")}</Label>
                      <Textarea
                        placeholder={t("form_consequences")}
                        value={formData.consequences}
                        onChange={e => handleInputChange("consequences", e.target.value)}
                        className="mt-2 min-h-[100px]"
                      />
                    </div>
                  </div>
                )}

                {/* Step 4: Funding */}
                {currentStep === 4 && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>{t("form_target_amount")}</Label>
                        <Input
                          type="number"
                          placeholder="5000"
                          value={formData.targetAmount}
                          onChange={e => handleInputChange("targetAmount", e.target.value)}
                          className="mt-2"
                        />
                      </div>
                      <div>
                        <Label>{t("form_currency")}</Label>
                        <Select value={formData.currency} onValueChange={v => handleInputChange("currency", v)}>
                          <SelectTrigger className="mt-2">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {CURRENCIES.map(curr => (
                              <SelectItem key={curr.value} value={curr.value}>
                                {curr.value} ({curr.symbol})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div>
                      <Label>{t("form_deadline")} ({t("coming_soon")})</Label>
                      <Input type="date" disabled className="mt-2" />
                    </div>
                  </div>
                )}

                {/* Step 5: Media */}
                {currentStep === 5 && (
                  <div className="space-y-4">
                    <FileUploadZone
                      type="image"
                      multiple={true}
                      maxFiles={5}
                      onFilesSelected={setMediaFiles}
                    />
                  </div>
                )}

                {/* Step 6: Contact & Payment */}
                {currentStep === 6 && (
                  <div className="space-y-4">
                    <div>
                      <Label>{t("form_phone")}</Label>
                      <Input
                        placeholder="+1234567890"
                        value={formData.phone}
                        onChange={e => handleInputChange("phone", e.target.value)}
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <Label>{t("form_whatsapp")}</Label>
                      <Input
                        placeholder="+1234567890"
                        value={formData.whatsapp}
                        onChange={e => handleInputChange("whatsapp", e.target.value)}
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <Label>{t("form_email")}</Label>
                      <Input
                        type="email"
                        placeholder="email@example.com"
                        value={formData.contactEmail}
                        onChange={e => handleInputChange("contactEmail", e.target.value)}
                        className="mt-2"
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex gap-4 mt-8">
          <Button
            variant="outline"
            onClick={handlePrev}
            disabled={currentStep === 1}
            className="flex-1"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t("form_prev")}
          </Button>
          {currentStep < STEPS.length ? (
            <Button
              onClick={handleNext}
              className="flex-1 bg-gradient-to-r from-primary to-hope hover:opacity-90 text-white"
            >
              {t("form_next")}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting || createMutation.isPending}
              className="flex-1 bg-gradient-to-r from-primary to-hope hover:opacity-90 text-white"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {t("loading")}
                </>
              ) : (
                t("form_submit")
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Success Dialog */}
      <Dialog open={successOpen} onOpenChange={setSuccessOpen}>
        <DialogContent className="text-center">
          <DialogHeader>
            <DialogTitle>{t("form_success_title")}</DialogTitle>
          </DialogHeader>
          <div className="py-6">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="w-16 h-16 rounded-full bg-hope/10 flex items-center justify-center mx-auto mb-4"
            >
              <CheckCircle2 className="w-8 h-8 text-hope" />
            </motion.div>
            <p className="text-muted-foreground">{t("form_success_desc")}</p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
