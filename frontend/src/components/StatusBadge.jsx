
import {
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Clock,
} from "lucide-react";

const statusConfig = {
  approved: {
    label: "Approved",
    icon: CheckCircle2,
    style: "bg-green-50 text-green-700 border-green-200",
  },

  ready_for_review: {
    label: "Ready for review",
    icon: CheckCircle2,
    style: "bg-blue-50 text-blue-700 border-blue-200",
  },

  needs_review: {
    label: "Needs review",
    icon: AlertTriangle,
    style: "bg-amber-50 text-amber-700 border-amber-200",
  },

  blocked: {
    label: "Blocked",
    icon: ShieldAlert,
    style: "bg-red-50 text-red-700 border-red-200",
  },

  pending_review: {
    label: "Pending review",
    icon: Clock,
    style: "bg-slate-100 text-slate-700 border-slate-200",
  },
};

export default function StatusBadge({ status }) {
  const config =
    statusConfig[status] ||
    statusConfig.pending_review;

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5
        rounded-full border px-3 py-1
        text-xs font-medium ${config.style}`}
    >
      <Icon size={14} />
      {config.label}
    </span>
  );
}
