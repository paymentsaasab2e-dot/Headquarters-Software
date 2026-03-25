import { ReactNode } from "react";
import { AppSidebar } from "./app-sidebar";
import { AppHeader } from "./app-header";

export function AppLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex h-screen w-full bg-muted/10 overflow-hidden">
            <AppSidebar />
            <div className="flex flex-col flex-1 w-full overflow-hidden lg:pl-0">
                <AppHeader />
                <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-6 lg:p-8">
                    <div className="mx-auto max-w-[1600px] w-full">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
