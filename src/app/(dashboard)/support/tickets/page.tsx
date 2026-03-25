"use client";

import { useState, useMemo } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { ticketsData } from "@/lib/mock/tickets-data";
import { Ticket } from "@/lib/types/ticket";
import { AlertTriangle, CheckCircle, Clock, Hourglass, Inbox, Plus, SlidersHorizontal } from "lucide-react";
import { DataTable } from "@/components/shared/data-table/data-table";
import { getTicketColumns } from "@/components/support/tickets/_components/columns";
import { CreateTicketModal } from "@/components/support/tickets/modals/create-ticket-modal";
import { AssignAgentModal } from "@/components/support/tickets/modals/assign-agent-modal";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function SupportTicketsPage() {
    const [tickets, setTickets] = useState<Ticket[]>(ticketsData);
    
    // Modal States
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [assignTarget, setAssignTarget] = useState<Ticket | null>(null);

    // Filter States
    const [search, setSearch] = useState("");
    const [fStatus, setFStatus] = useState("ALL");
    const [fPriority, setFPriority] = useState("ALL");
    const [fModule, setFModule] = useState("ALL");
    
    const activeFiltersCount = (fStatus !== "ALL" ? 1 : 0) + (fPriority !== "ALL" ? 1 : 0) + (fModule !== "ALL" ? 1 : 0);

    const resetFilters = () => {
        setFStatus("ALL");
        setFPriority("ALL");
        setFModule("ALL");
        setSearch("");
    };

    // Derived Logic
    const filteredTickets = useMemo(() => {
        return tickets.filter(t => {
            const mSearch = !search || 
                t.ticketNumber.toLowerCase().includes(search.toLowerCase()) ||
                t.companyName.toLowerCase().includes(search.toLowerCase()) ||
                t.subject.toLowerCase().includes(search.toLowerCase());
            
            const mStatus = fStatus === "ALL" || t.status === fStatus;
            const mPriority = fPriority === "ALL" || t.priority === fPriority;
            const mModule = fModule === "ALL" || t.module === fModule;

            return mSearch && mStatus && mPriority && mModule;
        });
    }, [tickets, search, fStatus, fPriority, fModule]);

    const kpis = {
        open: tickets.filter(t => t.status === 'OPEN').length,
        inProgress: tickets.filter(t => t.status === 'IN_PROGRESS').length,
        waitingCustomer: tickets.filter(t => t.status === 'WAITING_CUSTOMER').length,
        resolved: tickets.filter(t => t.status === 'RESOLVED').length,
        critical: tickets.filter(t => t.priority === 'CRITICAL').length,
    };

    // Handlers
    const handleCreateTicket = (newTicketPart: Partial<Ticket>) => {
        const fullTicket: Ticket = newTicketPart as Ticket;
        setTickets([fullTicket, ...tickets]);
    };

    const handleAssignAgent = (id: string, agentName: string, note?: string) => {
        setTickets(tickets.map(t => {
            if (t.id === id) {
                const sysMsg = {
                     id: `sys-${Date.now()}`,
                     sender: "System",
                     senderRole: "SYSTEM" as const,
                     message: `Ticket assigned to ${agentName}. ${note ? `Note: ${note}`:''}`,
                     timestamp: new Date().toISOString(),
                     isInternal: true
                };
                return { ...t, assignedTo: agentName, messages: [...t.messages, sysMsg], updatedAt: new Date().toISOString() };
            }
            return t;
        }));
    };

    const handleDeleteTicket = (ticket: Ticket) => {
        setTickets(tickets.filter(t => t.id !== ticket.id));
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

            <div className="bg-card rounded-lg border shadow-sm flex flex-col">
                <div className="p-4 border-b flex flex-col sm:flex-row gap-4 justify-between sm:items-center">
                    <h2 className="font-semibold text-lg flex.1">Active Issues</h2>
                    
                    <div className="flex gap-2">
                        <Input 
                           placeholder="Search TKT-XXX, Company, Subject..." 
                           className="w-[300px]"
                           value={search}
                           onChange={e => setSearch(e.target.value)} 
                        />
                        <Popover>
                            <PopoverTrigger>
                                <Button variant="outline" className="gap-2 relative bg-background">
                                    <SlidersHorizontal className="h-4 w-4" />
                                    Filters
                                    {activeFiltersCount > 0 && (
                                        <Badge variant="secondary" className="ml-1 h-5 px-1.5 rounded-sm text-xs">{activeFiltersCount}</Badge>
                                    )}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent align="end" className="w-[300px] p-4">
                                <div className="space-y-4 text-sm">
                                    <div className="flex justify-between items-center border-b pb-2">
                                        <h4 className="font-medium">Ticket Filters</h4>
                                        {activeFiltersCount > 0 && <Button variant="link" size="sm" onClick={resetFilters} className="h-auto p-0">Reset</Button>}
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-semibold text-muted-foreground">Status Target</label>
                                        <Select value={fStatus} onValueChange={(v) => setFStatus(v || "ALL")}>
                                            <SelectTrigger><SelectValue/></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="ALL">All Active</SelectItem>
                                                <SelectItem value="OPEN">Open</SelectItem>
                                                <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                                                <SelectItem value="WAITING_CUSTOMER">Waiting Customer</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-semibold text-muted-foreground">System Priority</label>
                                        <Select value={fPriority} onValueChange={(v) => setFPriority(v || "ALL")}>
                                            <SelectTrigger><SelectValue/></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="ALL">Any Priority</SelectItem>
                                                <SelectItem value="CRITICAL">Critical</SelectItem>
                                                <SelectItem value="HIGH">High</SelectItem>
                                                <SelectItem value="MEDIUM">Medium</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-semibold text-muted-foreground">Affected Module</label>
                                        <Select value={fModule} onValueChange={(v) => setFModule(v || "ALL")}>
                                            <SelectTrigger><SelectValue/></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="ALL">Cross-Platform</SelectItem>
                                                <SelectItem value="Authentication">Authentication</SelectItem>
                                                <SelectItem value="Billing">Billing</SelectItem>
                                                <SelectItem value="Performance">Performance</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </PopoverContent>
                        </Popover>
                    </div>
                </div>

                <div className="p-4 pb-0">
                    <DataTable 
                        columns={columns} 
                        data={filteredTickets} 
                        searchPlaceholder="" // Search overridden
                    />
                </div>
            </div>

            <CreateTicketModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} onSave={handleCreateTicket} />
            <AssignAgentModal ticket={assignTarget} isOpen={!!assignTarget} onClose={() => setAssignTarget(null)} onAssign={handleAssignAgent} />
        </div>
    );
}
