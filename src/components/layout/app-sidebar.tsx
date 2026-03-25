"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
    LayoutDashboard, Users, UserSquare, Handshake, FileText,
    Building2, CreditCard, Receipt, Wallet,
    Settings, Box, Layers, Headset,
    ShieldCheck, UserCog, History
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

interface SidebarItem {
    title: string;
    href: string;
    icon: React.ElementType;
}

interface SidebarGroup {
    title: string;
    items: SidebarItem[];
}

const navGroups: SidebarGroup[] = [
    {
        title: "",
        items: [
            { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
        ]
    },
    {
        title: "CRM",
        items: [
            { title: "Leads", href: "/crm/leads", icon: UserSquare },
            { title: "Deals", href: "/crm/deals", icon: Handshake },
            { title: "Proposals", href: "/crm/proposals", icon: FileText },
        ]
    },
    {
        title: "Companies",
        items: [
            { title: "All Companies", href: "/companies", icon: Building2 },
        ]
    },
    {
        title: "Billing & Subscriptions",
        items: [
            { title: "Plans", href: "/billing/plans", icon: Layers },
            { title: "Subscriptions", href: "/subscriptions", icon: CreditCard },
            { title: "Invoices", href: "/billing/invoices", icon: Receipt },
            { title: "Payments", href: "/billing/payments", icon: Wallet },
        ]
    },
    {
        title: "Platform",
        items: [
            { title: "Modules", href: "/platform/modules", icon: Box },
            { title: "Audit Logs", href: "/platform/audit-logs", icon: History },
            { title: "Settings", href: "/platform/settings", icon: Settings },
        ]
    },
    {
        title: "Support",
        items: [
            { title: "Tickets", href: "/support/tickets", icon: Headset },
        ]
    },
    {
        title: "Security",
        items: [
            { title: "Roles", href: "/security/roles", icon: UserCog },
        ]
    }
];

export function AppSidebar({ className }: { className?: string }) {
    const pathname = usePathname();

    return (
        <div className={cn("pb-12 bg-card text-card-foreground border-r w-64 h-full hidden lg:block", className)}>
            <div className="flex h-16 items-center px-6 border-b border-border/60">
                <Link href="/dashboard" className="flex items-center gap-3 font-semibold text-lg tracking-tight hover:opacity-80 transition-opacity">
                    <div className="flex items-center justify-center rounded-lg bg-brand h-8 w-8 shadow-sm">
                        <ShieldCheck className="h-5 w-5 text-brand-foreground" />
                    </div>
                    <span>SAASA B2E</span>
                </Link>
            </div>
            <ScrollArea className="h-[calc(100vh-4rem)]">
                <div className="space-y-4 py-4">
                    {navGroups.map((group, i) => (
                        <div key={i} className="px-3 py-2">
                            {group.title && (
                                <h2 className="mb-2 px-4 text-xs font-semibold tracking-tight text-muted-foreground uppercase">
                                    {group.title}
                                </h2>
                            )}
                            <div className="space-y-1">
                                {group.items.map((item) => (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={cn(
                                            "flex items-center gap-3 rounded-md px-4 py-2.5 text-sm font-medium transition-all group border-l-2",
                                            pathname === item.href || pathname.startsWith(item.href + "/")
                                                ? "bg-brand-soft/50 text-brand border-brand font-semibold shadow-sm hover:bg-brand-soft"
                                                : "text-muted-foreground hover:text-foreground hover:bg-muted border-transparent"
                                        )}
                                    >
                                        <item.icon className={cn("h-4 w-4 transition-colors", pathname === item.href || pathname.startsWith(item.href + "/") ? "text-brand" : "text-muted-foreground group-hover:text-foreground")} />
                                        {item.title}
                                    </Link>
                                ))}
                            </div>
                            {i < navGroups.length - 1 && <Separator className="mt-4" />}
                        </div>
                    ))}
                </div>
            </ScrollArea>
        </div>
    );
}
