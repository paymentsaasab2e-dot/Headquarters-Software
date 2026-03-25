import { ReactNode } from "react";
import { AppSidebar } from "./app-sidebar";
import { AppHeader } from "./app-header";

export function AppLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex min-h-screen w-full bg-muted/20">
            <AppSidebar />
            <div className="flex flex-col flex-1 w-full lg:pl-0">
                <AppHeader />
                <main className="flex-1 overflow-auto p-4 md:p-8">
                    <div className="mx-auto max-w-7xl">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
