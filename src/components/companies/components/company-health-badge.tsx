"use client";

import { Badge } from "@/components/ui/badge";

interface CompanyHealthBadgeProps {
    score: number;
    className?: string;
}

export function CompanyHealthBadge({ score, className = "" }: CompanyHealthBadgeProps) {
    let variant: "default" | "secondary" | "destructive" | "outline" = "default";
    let colorClass = "";

    if (score >= 90) {
        variant = "secondary";
        colorClass = "bg-emerald-100 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400";
    } else if (score >= 60) {
        variant = "secondary";
        colorClass = "bg-amber-100 text-amber-700 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-400";
    } else {
        variant = "destructive";
        colorClass = "hover:bg-destructive";
    }

    return (
        <Badge variant={variant} className={`font-semibold ${colorClass} ${className}`}>
            {score}/100
        </Badge>
    );
}
