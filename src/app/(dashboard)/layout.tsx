import { AppLayout } from "@/components/layout/app-layout";
import { ControlRoomStoreProvider } from "@/lib/control-room-store";
import { ReactNode } from "react";

export default function DashboardLayout({ children }: { children: ReactNode }) {
    return (
        <ControlRoomStoreProvider>
            <AppLayout>{children}</AppLayout>
        </ControlRoomStoreProvider>
    );
}
