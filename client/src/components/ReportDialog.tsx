import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { motion } from "framer-motion";
import { AlertTriangle, Flag } from "lucide-react";
import { toast } from "sonner";

interface ReportDialogProps {
  listingId: number;
  trigger?: React.ReactNode;
}

const REPORT_REASONS = [
  { value: "fraud", labelKey: "report_fraud" },
  { value: "misleading", labelKey: "report_misleading" },
  { value: "duplicate", labelKey: "report_duplicate" },
  { value: "inappropriate", labelKey: "report_inappropriate" },
  { value: "other", labelKey: "report_other" },
];

export default function ReportDialog({ listingId, trigger }: ReportDialogProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");

  const reportMutation = trpc.listings.report.useMutation();

  const handleSubmit = async () => {
    if (!reason) {
      toast.error(t("report_reason"));
      return;
    }

    try {
      await reportMutation.mutateAsync({
        listingId,
        reason: reason as "fraud" | "misleading" | "duplicate" | "inappropriate" | "other",
        description: details,
      });
      toast.success(t("report_success"));
      setOpen(false);
      setReason("");
      setDetails("");
    } catch (error) {
      toast.error(t("error"));
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm" className="text-destructive border-destructive/30 hover:bg-destructive/5">
            <Flag className="w-4 h-4 mr-2" />
            {t("detail_report")}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-destructive" />
            {t("report_title")}
          </DialogTitle>
        </DialogHeader>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div>
            <Label className="mb-3 block">{t("report_reason")}</Label>
            <RadioGroup value={reason} onValueChange={setReason}>
              {REPORT_REASONS.map((r) => (
                <div key={r.value} className="flex items-center space-x-2 py-1">
                  <RadioGroupItem value={r.value} id={`reason-${r.value}`} />
                  <Label htmlFor={`reason-${r.value}`} className="cursor-pointer font-normal">
                    {t(r.labelKey)}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          <div>
            <Label className="mb-2 block">{t("report_details")}</Label>
            <Textarea
              placeholder={t("report_details")}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="min-h-24"
            />
          </div>

          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleSubmit}
              disabled={reportMutation.isPending || !reason}
            >
              {reportMutation.isPending ? t("loading") : t("report_submit")}
            </Button>
          </div>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}
