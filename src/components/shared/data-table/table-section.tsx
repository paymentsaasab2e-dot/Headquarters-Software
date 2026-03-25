import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface TableSectionProps {
    title?: string;
    description?: string;
    children: ReactNode;
    className?: string;
}

export function TableSection({ title, description, children, className }: TableSectionProps) {
    return (
        <div className={cn("bg-card rounded-lg border border-border/60 shadow-sm flex flex-col overflow-hidden max-w-full", className)}>
            {(title || description) && (
                <div className="p-5 border-b border-border/60 bg-muted/10 space-y-1">
                    {title && <h2 className="font-semibold text-lg text-foreground tracking-tight">{title}</h2>}
                    {description && <p className="text-sm text-muted-foreground max-w-3xl">{description}</p>}
                </div>
            )}
            <div className="p-0 overflow-x-auto w-full">
                {children}
            </div>
        </div>
    );
}
