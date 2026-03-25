"use client";

import { Badge } from "@/components/ui/badge";
import { PlanBadge } from "@/lib/types/plan";
import { Star, TrendingUp, Zap } from "lucide-react";

interface PlanBadgeComponentProps {
    badge: PlanBadge;
    size?: "sm" | "default";
}

const BADGE_CONFIG: Record<PlanBadge, { label: string; icon: React.ReactNode; className: string }> = {
    BEST_VALUE: {
        label: "Best Value",
        icon: <Zap className="h-3 w-3" />,
        className: "bg-emerald-100 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50 gap-1"
    },
    RECOMMENDED: {
        label: "Recommended",
        icon: <Star className="h-3 w-3" />,
        className: "bg-primary/10 text-primary hover:bg-primary/10 border-primary/20 gap-1"
    },
    POPULAR: {
        label: "Popular",
        icon: <TrendingUp className="h-3 w-3" />,
        className: "bg-amber-100 text-amber-700 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200 dark:border-amber-900/50 gap-1"
    }
};

export function PlanBadgeComponent({ badge }: PlanBadgeComponentProps) {
    const config = BADGE_CONFIG[badge];
    return (
        <Badge variant="outline" className={`text-[10px] font-semibold ${config.className}`}>
            {config.icon}
            {config.label}
        </Badge>
    );
}
