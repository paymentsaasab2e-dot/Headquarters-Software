import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface StatCardProps {
    title: string;
    value: string | number;
    description?: string;
    icon?: ReactNode;
    trend?: {
        value: number;
        isPositive: boolean;
    };
    href?: string;
    className?: string;
}

export function StatCard({ title, value, description, icon, trend, href, className }: StatCardProps) {
    const content = (
        <Card
            className={cn(
                "relative overflow-hidden group border-border/60 bg-card hover:shadow-md transition-all duration-300",
                href && "cursor-pointer",
                className
            )}
        >
            <div className="absolute top-0 left-0 w-1 h-full bg-brand/10 group-hover:bg-brand/40 transition-colors" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 pl-6 pr-5 pt-5">
                <CardTitle className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">{title}</CardTitle>
                {icon && (
                    <div className="h-9 w-9 rounded-lg bg-brand/10 text-brand flex items-center justify-center shadow-sm">
                        {icon}
                    </div>
                )}
            </CardHeader>
            <CardContent className="pl-6 pb-5 pr-5">
                <div className="text-3xl font-bold tracking-tight text-foreground">{value}</div>
                {(description || trend) && (
                    <p className="text-xs mt-3 flex items-center gap-2">
                        {trend && (
                            <span className={cn(
                                "flex items-center font-semibold px-1.5 py-0.5 rounded-md", 
                                trend.isPositive ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400" : "bg-rose-500/15 text-rose-700 dark:text-rose-400"
                            )}>
                                {trend.isPositive ? "+" : "-"}{Math.abs(trend.value)}%
                            </span>
                        )}
                        {description && <span className="text-muted-foreground font-medium">{description}</span>}
                    </p>
                )}
            </CardContent>
        </Card>
    );

    if (href) {
        return (
            <Link
                href={href}
                className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-xl"
            >
                {content}
            </Link>
        );
    }

    return (
        content
    );
}
