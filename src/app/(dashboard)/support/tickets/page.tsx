"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Ticket } from "@/lib/types/ticket";
import { AlertTriangle, CheckCircle, Clock, Hourglass, Inbox, Plus } from "lucide-react";
import { DataTable } from "@/components/shared/data-table/data-table";
import { TableSection } from "@/components/shared/data-table/table-section";
import { getTicketColumns } from "@/components/support/tickets/_components/columns";
import { CreateTicketModal } from "@/components/support/tickets/modals/create-ticket-modal";
import { AssignAgentModal } from "@/components/support/tickets/modals/assign-agent-modal";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useControlRoomStore } from "@/lib/control-room-store";

export default function SupportTicketsPage() {
    const pathname = usePathname();
    const router = useRouter();
    const searchParams = useSearchParams();
    const { addTicket, deleteTicket, state, updateTicket } = useControlRoomStore();
    
    // Modal States
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [assignTarget, setAssignTarget] = useState<Ticket | null>(null);

    // Filter States
    const [fStatus, setFStatus] = useState("ALL");
    const [fPriority, setFPriority] = useState("ALL");
    const [fModule, setFModule] = useState("ALL");
    const [filtersReady, setFiltersReady] = useState(false);
    const tickets = state.tickets;

    useEffect(() => {
        const status = (searchParams.get("status") ?? "").toUpperCase();
        const module = searchParams.get("module");
        const priority = (searchParams.get("priority") ?? "").toUpperCase();

        setFStatus(
            status === "OPEN" ||
                status === "IN_PROGRESS" ||
                status === "WAITING_CUSTOMER" ||
                status === "RESOLVED"
                ? status
                : status === "WAITING"
                ? "WAITING_CUSTOMER"
                : "ALL"
        );
        setFModule(module ?? "ALL");
        setFPriority(
            priority === "CRITICAL" || priority === "HIGH" || priority === "MEDIUM"
                ? priority
                : "ALL"
        );
        setFiltersReady(true);
    }, [searchParams]);

    useEffect(() => {
        if (!filtersReady) {
            return;
        }

        const nextParams = new URLSearchParams(searchParams.toString());

        if (fStatus === "ALL") {
            nextParams.delete("status");
        } else {
            nextParams.set("status", fStatus);
        }

        if (fPriority === "ALL") {
            nextParams.delete("priority");
        } else {
            nextParams.set("priority", fPriority);
        }

        if (fModule === "ALL") {
            nextParams.delete("module");
        } else {
            nextParams.set("module", fModule);
        }

        const nextQuery = nextParams.toString();
        const currentQuery = searchParams.toString();

        if (nextQuery !== currentQuery) {
            router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, { scroll: false });
        }
    }, [fModule, fPriority, fStatus, filtersReady, pathname, router, searchParams]);
    
    const activeFiltersCount = (fStatus !== "ALL" ? 1 : 0) + (fPriority !== "ALL" ? 1 : 0) + (fModule !== "ALL" ? 1 : 0);

    const resetFilters = () => {
        setFStatus("ALL");
        setFPriority("ALL");
        setFModule("ALL");
    };

    // Derived Logic
    const filteredTickets = useMemo(() => {
        return tickets.filter(t => {
            const mStatus = fStatus === "ALL" || t.status === fStatus;
            const mPriority = fPriority === "ALL" || t.priority === fPriority;
            const mModule = fModule === "ALL" || t.module === fModule;

            return mStatus && mPriority && mModule;
        });
    }, [tickets, fStatus, fPriority, fModule]);

    const kpis = {
        open: tickets.filter(t => t.status === 'OPEN').length,
        inProgress: tickets.filter(t => t.status === 'IN_PROGRESS').length,
        waitingCustomer: tickets.filter(t => t.status === 'WAITING_CUSTOMER').length,
        resolved: tickets.filter(t => t.status === 'RESOLVED').length,
        critical: tickets.filter(t => t.priority === 'CRITICAL').length,
    };

    // Handlers
    const handleCreateTicket = (newTicketPart: Partial<Ticket>) => {
        const company = state.companies.find((item) => item.companyName === newTicketPart.companyName);
        const fullTicket: Ticket = {
            ...(newTicketPart as Ticket),
            id: `tkt-${Math.random().toString(36).slice(2, 10)}`,
            companyId: company?.id ?? "external-company",
        };

        addTicket(fullTicket);
    };

    const handleAssignAgent = (id: string, agentName: string, note?: string) => {
        updateTicket(id, (ticket) => ({
            ...ticket,
            assignedTo: agentName,
            messages: [
                ...ticket.messages,
                {
                    id: `sys-${Date.now()}`,
                    sender: "System",
                    senderRole: "SYSTEM",
                    message: `Ticket assigned to ${agentName}.${note ? ` Note: ${note}` : ""}`,
                    timestamp: new Date().toISOString(),
                    isInternal: true,
                },
            ],
            updatedAt: new Date().toISOString(),
        }));
    };

    const handleDeleteTicket = (ticket: Ticket) => {
        deleteTicket(ticket.id);
        toast.info(`Ticket ${ticket.ticketNumber} permanently removed.`);
    };

    const columns = getTicketColumns(
        (t) => setAssignTarget(t),
        (t) => handleDeleteTicket(t)
    );

    return (
        <div className="space-y-6 animate-in fade-in">
            <PageHeader
                title="Support Ticketing Engine"
                description="Manage incidents, troubleshoot tenant environments, and track SLA obligations."
                action={
                    <Button onClick={() => setIsCreateOpen(true)}>
                        <Plus className="h-4 w-4 mr-2" /> New Ticket
                    </Button>
                }
            />
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                <StatCard title="Open Tickets" value={kpis.open} icon={<Inbox className="h-4 w-4 text-emerald-500" />} />
                <StatCard title="In Progress" value={kpis.inProgress} icon={<Clock className="h-4 w-4 text-blue-500" />} />
                <StatCard title="Waiting Customer" value={kpis.waitingCustomer} icon={<Hourglass className="h-4 w-4 text-amber-500" />} />
                <StatCard title="Resolved" value={kpis.resolved} icon={<CheckCircle className="h-4 w-4 text-purple-500" />} />
                <StatCard title="Critical SLA" value={kpis.critical} icon={<AlertTriangle className="h-4 w-4 text-destructive" />} />
            </div>

            <TableSection>
                <DataTable 
                    columns={columns} 
                    data={filteredTickets} 
                    searchPlaceholder="Search TKT-XXX, Company, Subject..."
                    activeFilterCount={activeFiltersCount}
                    onResetFilters={resetFilters}
                    advancedFilters={
                        <div className="space-y-4 pt-2">
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground">Status Target</label>
                                <Select value={fStatus} onValueChange={(v) => setFStatus(v || "ALL")}>
                                    <SelectTrigger><SelectValue placeholder="All Active" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALL">All Active</SelectItem>
                                        <SelectItem value="OPEN">Open</SelectItem>
                                        <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                                        <SelectItem value="WAITING_CUSTOMER">Waiting Customer</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground">System Priority</label>
                                <Select value={fPriority} onValueChange={(v) => setFPriority(v || "ALL")}>
                                    <SelectTrigger><SelectValue placeholder="Any Priority" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALL">Any Priority</SelectItem>
                                        <SelectItem value="CRITICAL">Critical</SelectItem>
                                        <SelectItem value="HIGH">High</SelectItem>
                                        <SelectItem value="MEDIUM">Medium</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-medium text-muted-foreground">Affected Module</label>
                                <Select value={fModule} onValueChange={(v) => setFModule(v || "ALL")}>
                                    <SelectTrigger><SelectValue placeholder="Cross-Platform" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALL">Cross-Platform</SelectItem>
                                        <SelectItem value="Authentication">Authentication</SelectItem>
                                        <SelectItem value="Billing">Billing</SelectItem>
                                        <SelectItem value="Performance">Performance</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    }
                />
            </TableSection>

            <CreateTicketModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} onSave={handleCreateTicket} />
            <AssignAgentModal ticket={assignTarget} isOpen={!!assignTarget} onClose={() => setAssignTarget(null)} onAssign={handleAssignAgent} />
        </div>
    );
}
