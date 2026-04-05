"use client";

import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { usePathname } from "next/navigation";
import { CONTROL_ROOM_SEARCH_ITEMS } from "@/lib/control-room-navigation";
import { useControlRoomEntityLabel } from "@/lib/control-room-store";

function formatSegmentLabel(segment: string) {
    return segment
        .replace(/[-_]/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function Breadcrumbs() {
    const pathname = usePathname();
    const entityLabel = useControlRoomEntityLabel(pathname);
    const paths = pathname.split("/").filter((path) => path !== "");
    const pathMap = new Map(
        CONTROL_ROOM_SEARCH_ITEMS.map((item) => [item.href, item.title])
    );

    const crumbs = paths.map((segment, index) => {
        const href = `/${paths.slice(0, index + 1).join("/")}`;
        return {
            href,
            label:
                index === paths.length - 1 && entityLabel
                    ? entityLabel
                    : pathMap.get(href) ?? formatSegmentLabel(segment),
            isLast: index === paths.length - 1,
        };
    });

    return (
        <nav className="flex items-center text-sm text-muted-foreground mb-4">
            <Link href="/dashboard" className="hover:text-foreground flex items-center gap-1 transition-colors">
                <Home className="h-4 w-4" />
            </Link>

            {crumbs.map((crumb) => (
                <div key={crumb.href} className="flex items-center">
                    <ChevronRight className="h-4 w-4 mx-1" />
                    {crumb.isLast ? (
                        <span className="text-foreground font-medium">{crumb.label}</span>
                    ) : (
                        <Link href={crumb.href} className="hover:text-foreground transition-colors">
                            {crumb.label}
                        </Link>
                    )}
                </div>
            ))}
        </nav>
    );
}
