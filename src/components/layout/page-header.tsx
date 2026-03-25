import { ReactNode } from "react";
import { Breadcrumbs } from "./breadcrumbs";

interface PageHeaderProps {
    title: string;
    description?: string;
    action?: ReactNode;
}

export function PageHeader({ title, description, action }: PageHeaderProps) {
    return (
        <div className="mb-8 relative auto-rows-auto">
            <Breadcrumbs />
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10 pt-2">
                <div className="flex flex-col gap-1.5">
                    <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground flex items-center gap-3">
                        {title}
                    </h1>
                    {description && <p className="text-muted-foreground text-sm md:text-base max-w-2xl">{description}</p>}
                </div>
                {action && <div className="flex-shrink-0 z-10 mt-4 sm:mt-0">{action}</div>}
            </div>
        </div>
    );
}
