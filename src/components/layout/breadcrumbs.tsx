"use client";

import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { usePathname } from "next/navigation";

export function Breadcrumbs() {
    const pathname = usePathname();
    const paths = pathname.split("/").filter((path) => path !== "");

    return (
        <nav className="flex items-center text-sm text-muted-foreground mb-4">
            <Link href="/dashboard" className="hover:text-foreground flex items-center gap-1 transition-colors">
                <Home className="h-4 w-4" />
            </Link>

            {paths.length > 0 && paths[0] !== "dashboard" && (
                <>
                    <ChevronRight className="h-4 w-4 mx-1" />
                    <Link href={`/${paths[0]}`} className="hover:text-foreground capitalize transition-colors">
                        {paths[0]}
                    </Link>
                </>
            )}

            {paths.length > 1 && (
                <>
                    <ChevronRight className="h-4 w-4 mx-1" />
                    <span className="text-foreground capitalize font-medium">{paths[paths.length - 1]}</span>
                </>
            )}
        </nav>
    );
}
