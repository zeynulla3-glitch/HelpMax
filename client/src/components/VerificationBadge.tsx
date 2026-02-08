import { useI18n } from "@/lib/i18n";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { motion } from "framer-motion";
import { ShieldCheck, ShieldAlert, ShieldQuestion, Award, CheckCircle2 } from "lucide-react";

type VerificationLevel = "unverified" | "id_verified" | "ngo_verified" | "platform_verified";

interface VerificationBadgeProps {
  level: VerificationLevel;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  animate?: boolean;
}

const BADGE_CONFIG: Record<VerificationLevel, {
  icon: typeof ShieldCheck;
  color: string;
  bgColor: string;
  borderColor: string;
  labelKey: string;
  tooltipKey: string;
}> = {
  unverified: {
    icon: ShieldQuestion,
    color: "text-amber-600",
    bgColor: "bg-amber-50",
    borderColor: "border-amber-200",
    labelKey: "badge_unverified",
    tooltipKey: "badge_warning",
  },
  id_verified: {
    icon: ShieldCheck,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    labelKey: "badge_verified_id",
    tooltipKey: "badge_verified_id",
  },
  ngo_verified: {
    icon: Award,
    color: "text-emerald-600",
    bgColor: "bg-emerald-50",
    borderColor: "border-emerald-200",
    labelKey: "badge_verified_ngo",
    tooltipKey: "badge_verified_ngo",
  },
  platform_verified: {
    icon: CheckCircle2,
    color: "text-primary",
    bgColor: "bg-primary/5",
    borderColor: "border-primary/20",
    labelKey: "badge_verified_platform",
    tooltipKey: "badge_verified_platform",
  },
};

const SIZE_MAP = {
  sm: { icon: "w-3.5 h-3.5", text: "text-xs", padding: "px-2 py-0.5" },
  md: { icon: "w-4 h-4", text: "text-sm", padding: "px-2.5 py-1" },
  lg: { icon: "w-5 h-5", text: "text-base", padding: "px-3 py-1.5" },
};

export default function VerificationBadge({
  level,
  size = "md",
  showLabel = true,
  animate = true,
}: VerificationBadgeProps) {
  const { t } = useI18n();
  const config = BADGE_CONFIG[level];
  const sizeConfig = SIZE_MAP[size];
  const Icon = config.icon;

  const badge = (
    <motion.div
      initial={animate ? { scale: 0.8, opacity: 0 } : false}
      animate={animate ? { scale: 1, opacity: 1 } : false}
      whileHover={animate ? { scale: 1.05 } : undefined}
      className={`inline-flex items-center gap-1.5 rounded-full border ${config.bgColor} ${config.borderColor} ${config.color} ${sizeConfig.padding} font-medium ${sizeConfig.text}`}
    >
      <Icon className={sizeConfig.icon} />
      {showLabel && <span>{t(config.labelKey)}</span>}
    </motion.div>
  );

  return (
    <Tooltip>
      <TooltipTrigger asChild>{badge}</TooltipTrigger>
      <TooltipContent>
        <p>{t(config.tooltipKey)}</p>
      </TooltipContent>
    </Tooltip>
  );
}

// Warning banner for unverified cases
export function UnverifiedWarning() {
  const { t } = useI18n();

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3"
    >
      <motion.div
        animate={{ rotate: [0, -5, 5, -5, 0] }}
        transition={{ repeat: Infinity, duration: 2, repeatDelay: 3 }}
      >
        <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
      </motion.div>
      <div>
        <p className="font-semibold text-amber-800 text-sm">{t("badge_warning")}</p>
        <p className="text-xs text-amber-700 mt-1">
          {t("trust_safety_desc")}
        </p>
      </div>
    </motion.div>
  );
}

// Multi-level verification progress
export function VerificationProgress({ levels }: { levels: { id: boolean; ngo: boolean; platform: boolean } }) {
  const { t } = useI18n();

  const steps = [
    { key: "id", done: levels.id, label: t("badge_verified_id"), icon: ShieldCheck },
    { key: "ngo", done: levels.ngo, label: t("badge_verified_ngo"), icon: Award },
    { key: "platform", done: levels.platform, label: t("badge_verified_platform"), icon: CheckCircle2 },
  ];

  return (
    <div className="space-y-3">
      {steps.map((step, idx) => (
        <motion.div
          key={step.key}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: idx * 0.15 }}
          className={`flex items-center gap-3 p-3 rounded-lg border ${
            step.done
              ? "bg-emerald-50 border-emerald-200"
              : "bg-muted/30 border-border"
          }`}
        >
          <motion.div
            animate={step.done ? { scale: [1, 1.2, 1] } : {}}
            transition={{ duration: 0.5, delay: idx * 0.15 }}
          >
            <step.icon
              className={`w-5 h-5 ${step.done ? "text-emerald-600" : "text-muted-foreground/50"}`}
            />
          </motion.div>
          <span
            className={`text-sm font-medium ${
              step.done ? "text-emerald-800" : "text-muted-foreground"
            }`}
          >
            {step.label}
          </span>
          {step.done && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="ml-auto text-xs text-emerald-600 font-semibold"
            >
              ✓
            </motion.span>
          )}
        </motion.div>
      ))}
    </div>
  );
}
