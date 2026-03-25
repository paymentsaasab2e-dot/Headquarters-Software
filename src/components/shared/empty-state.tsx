import { ReactNode } from "react";
import { AlertCircle } from "lucide-react";

interface EmptyStateProps {
    title: string;
    description: string;
    icon?: ReactNode;
    action?: ReactNode;
}

export function EmptyState({ title, description, icon, action }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center p-8 text-center bg-muted/20 rounded-lg border border-dashed">
            <div className="mb-4 text-muted-foreground">
                {icon || <AlertCircle className="w-10 h-10" />}
            </div>
            <h3 className="mb-1 text-lg font-medium">{title}</h3>
            <p className="mb-4 text-sm text-muted-foreground max-w-sm">{description}</p>
            {action && <div>{action}</div>}
        </div>
    );
}
