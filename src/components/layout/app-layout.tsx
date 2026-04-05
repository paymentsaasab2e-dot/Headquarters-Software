import { ReactNode } from "react";
import { AppSidebar } from "./app-sidebar";
import { AppHeader } from "./app-header";

export function AppLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex h-dvh min-h-0 w-full overflow-hidden bg-muted/10">
            <AppSidebar />
            <div className="flex min-h-0 w-full flex-1 flex-col overflow-hidden lg:pl-0">
                <AppHeader />
                <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-4 md:p-6 lg:p-8">
                    <div className="mx-auto max-w-[1600px] w-full">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
