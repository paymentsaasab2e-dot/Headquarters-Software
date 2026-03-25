import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreHorizontal } from "lucide-react";
import { ReactNode } from "react";

interface Action {
    label: string;
    onClick: () => void;
    icon?: ReactNode;
    destructive?: boolean;
}

export function ActionMenu({ actions }: { actions: Action[] }) {
    return (
        <DropdownMenu>
            {/* @ts-expect-error - Expected asChild type mismatch with Radix UI in current Next version */}
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 p-0">
                    <span className="sr-only">Open menu</span>
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                {actions.map((action, i) => (
                    <DropdownMenuItem
                        key={i}
                        onClick={action.onClick}
                        className={action.destructive ? "text-destructive focus:text-destructive" : ""}
                    >
                        {action.icon && <span className="mr-2 h-4 w-4">{action.icon}</span>}
                        {action.label}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
