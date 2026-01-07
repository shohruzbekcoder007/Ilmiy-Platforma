import { FileText, Search, Bell, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

interface EmptyStateProps {
  type: "articles" | "reviews" | "notifications" | "search";
  title?: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
}

const emptyStateConfig = {
  articles: {
    icon: FileText,
    defaultTitle: "Hali maqola yo'q",
    defaultDescription: "Birinchi maqolangizni yuklang va ilmiy jamoaga qo'shiling.",
    defaultActionLabel: "Maqola yuklash",
    defaultActionHref: "/submit",
  },
  reviews: {
    icon: Users,
    defaultTitle: "Ko'rib chiqish uchun maqola yo'q",
    defaultDescription: "Hozircha sizga tayinlangan maqolalar mavjud emas.",
    defaultActionLabel: undefined,
    defaultActionHref: undefined,
  },
  notifications: {
    icon: Bell,
    defaultTitle: "Bildirishnomalar yo'q",
    defaultDescription: "Yangi xabarlar kelganda bu yerda ko'rsatiladi.",
    defaultActionLabel: undefined,
    defaultActionHref: undefined,
  },
  search: {
    icon: Search,
    defaultTitle: "Natija topilmadi",
    defaultDescription: "Qidiruv so'rovingiz bo'yicha hech narsa topilmadi. Boshqa kalit so'zlar bilan sinab ko'ring.",
    defaultActionLabel: undefined,
    defaultActionHref: undefined,
  },
};

export function EmptyState({ 
  type, 
  title, 
  description, 
  actionLabel, 
  actionHref 
}: EmptyStateProps) {
  const config = emptyStateConfig[type];
  const Icon = config.icon;
  
  const displayTitle = title || config.defaultTitle;
  const displayDescription = description || config.defaultDescription;
  const displayActionLabel = actionLabel || config.defaultActionLabel;
  const displayActionHref = actionHref || config.defaultActionHref;

  return (
    <div 
      className="flex flex-col items-center justify-center py-16 px-4 text-center"
      data-testid={`empty-state-${type}`}
    >
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted mb-6">
        <Icon className="h-10 w-10 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-2">{displayTitle}</h3>
      <p className="text-sm text-muted-foreground max-w-sm mb-6">
        {displayDescription}
      </p>
      {displayActionLabel && displayActionHref && (
        <Link href={displayActionHref}>
          <Button data-testid={`button-empty-action-${type}`}>
            {displayActionLabel}
          </Button>
        </Link>
      )}
    </div>
  );
}
