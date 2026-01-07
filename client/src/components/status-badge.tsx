import { Badge } from "@/components/ui/badge";
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  FileText, 
  Send 
} from "lucide-react";
import type { ArticleStatus } from "@shared/schema";

interface StatusBadgeProps {
  status: ArticleStatus;
  className?: string;
}

const statusConfig: Record<ArticleStatus, { 
  label: string; 
  icon: typeof Clock; 
  variant: "default" | "secondary" | "destructive" | "outline";
  className: string;
}> = {
  submitted: {
    label: "Yuborildi",
    icon: Send,
    variant: "secondary",
    className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200 dark:border-blue-800",
  },
  under_review: {
    label: "Ko'rib chiqilmoqda",
    icon: Clock,
    variant: "secondary",
    className: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200 dark:border-amber-800",
  },
  revision_required: {
    label: "Tuzatish kerak",
    icon: AlertCircle,
    variant: "secondary",
    className: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300 border-orange-200 dark:border-orange-800",
  },
  accepted: {
    label: "Qabul qilindi",
    icon: CheckCircle,
    variant: "secondary",
    className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
  },
  rejected: {
    label: "Rad etildi",
    icon: XCircle,
    variant: "destructive",
    className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border-red-200 dark:border-red-800",
  },
  published: {
    label: "Nashr qilindi",
    icon: FileText,
    variant: "default",
    className: "bg-primary/10 text-primary dark:bg-primary/20 border-primary/20",
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <Badge 
      variant="outline" 
      className={`${config.className} ${className} gap-1 font-medium`}
      data-testid={`badge-status-${status}`}
    >
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  );
}
