import type { CheckStatus } from "@/rules/checkCertificate";

type StatusStyle = { label: string; icon: string; text: string; mark: string };

export const STATUS_STYLES: Record<CheckStatus, StatusStyle> = {
  met: { label: "Meets", icon: "✓", text: "text-met", mark: "bg-green/25 outline-met" },
  expiring: { label: "Expires soon", icon: "!", text: "text-expiring", mark: "bg-amber-400/30 outline-expiring" },
  not_met: { label: "Does not meet", icon: "✕", text: "text-problem", mark: "bg-red-500/20 outline-problem" },
  missing: { label: "Missing", icon: "?", text: "text-problem", mark: "" },
};
