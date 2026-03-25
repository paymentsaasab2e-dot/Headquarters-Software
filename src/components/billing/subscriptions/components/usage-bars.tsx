"use client";

import { cn } from "@/lib/utils";

interface UsageBarProps {
    label: string;
    used: number;
    limit: number;
    unit?: string;
    colorClass?: string;
}

export function UsageBar({ label, used, limit, unit = "", colorClass = "bg-primary" }: UsageBarProps) {
    const pct = limit > 0 ? Math.min((used / limit) * 100, 100) : 0;
    const isOver = used > limit;
    const isCritical = pct >= 90;

    return (
        <div className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
                <span className="font-medium">{label}</span>
                <span className={cn("text-xs font-medium tabular-nums", isOver ? "text-destructive" : isCritical ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground")}>
                    {used.toLocaleString()}{unit} / {limit.toLocaleString()}{unit}
                    {isOver && <span className="ml-1 text-destructive font-bold">OVER</span>}
                </span>
            </div>
            <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                <div
                    className={cn(
                        "h-full rounded-full transition-all",
                        isOver ? "bg-destructive" : isCritical ? "bg-amber-500" : colorClass
                    )}
                    style={{ width: `${pct}%` }}
                />
            </div>
            <p className="text-xs text-muted-foreground">{pct.toFixed(0)}% used{isOver ? " — limit exceeded!" : isCritical ? " — nearing limit" : ""}</p>
        </div>
    );
}

interface AllUsageBarsProps {
    usersUsed: number;
    usersLimit: number;
    storageUsed: number;
    storageLimit: number;
    aiCreditsUsed: number;
    aiCreditsLimit: number;
    whatsappUsed: number;
    whatsappLimit: number;
}

export function AllUsageBars({ usersUsed, usersLimit, storageUsed, storageLimit, aiCreditsUsed, aiCreditsLimit, whatsappUsed, whatsappLimit }: AllUsageBarsProps) {
    return (
        <div className="space-y-6">
            <UsageBar label="Users" used={usersUsed} limit={usersLimit} colorClass="bg-blue-500" />
            <UsageBar label="Storage" used={storageUsed} limit={storageLimit} unit=" GB" colorClass="bg-violet-500" />
            <UsageBar label="AI Credits" used={aiCreditsUsed} limit={aiCreditsLimit} colorClass="bg-primary" />
            <UsageBar label="WhatsApp Messages" used={whatsappUsed} limit={whatsappLimit} colorClass="bg-green-500" />
        </div>
    );
}
