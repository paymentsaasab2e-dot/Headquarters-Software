"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Proposal, ProposalStatus } from "@/lib/types/proposal";
import { FileText, Send, CheckCircle, XCircle, Archive, DollarSign, PlusCircle } from "lucide-react";
import { DataTable } from "@/components/shared/data-table/data-table";
import { TableSection } from "@/components/shared/data-table/table-section";
import { getColumns } from "@/components/crm/proposals/table/columns";
import { Button } from "@/components/ui/button";
import { CreateProposalModal } from "@/components/crm/proposals/modals/create-proposal-modal";
import { ProposalTabs } from "@/components/crm/proposals/components/proposal-tabs";
import { ProposalDetailDrawer } from "@/components/crm/proposals/components/proposal-detail-drawer";
import { SendProposalModal } from "@/components/crm/proposals/modals/send-proposal-modal";
import { RejectProposalModal } from "@/components/crm/proposals/modals/reject-proposal-modal";
import { ProposalTableActions } from "@/components/crm/proposals/table/proposal-row-actions";
import { ProposalFilterBar, ProposalFilters } from "@/components/crm/proposals/components/proposal-filter-bar";
import { toast } from "sonner";
import { downloadProposalDocument } from "@/lib/crm-utils";
import { ConvertToSubscriptionModal } from "@/components/crm/proposals/convert-to-subscription-modal";
import { useControlRoomStore } from "@/lib/control-room-store";

export default function ProposalsPage() {
    const router = useRouter();
    const { addProposal, addProposalNote, convertProposalToSubscription, deleteProposal, state, updateProposal } = useControlRoomStore();
    const [isCreateModalOpen, setCreateModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<ProposalStatus | "ALL">("ALL");
    const [filters, setFilters] = useState<ProposalFilters>({ search: "", plan: "all", billingCycle: "all" });

    const [selectedProposal, setSelectedProposal] = useState<Proposal | null>(null);
    const [editProposal, setEditProposal] = useState<Proposal | null>(null);
    const [actionProposal, setActionProposal] = useState<{ type: 'send' | 'reject', proposal: Proposal } | null>(null);
    const [convertProposal, setConvertProposal] = useState<Proposal | null>(null);
    const proposals = state.proposals;
    const proposalNotes = state.proposalNotes;

    const filteredProposals = useMemo(() => {
        return proposals.filter(p => {
            if (activeTab !== "ALL" && p.status !== activeTab) return false;
            if (filters.search && !p.companyName.toLowerCase().includes(filters.search.toLowerCase())) return false;
            if (filters.plan !== "all" && p.plan !== filters.plan) return false;
            if (filters.billingCycle !== "all" && p.billingCycle !== filters.billingCycle) return false;
            return true;
        });
    }, [proposals, activeTab, filters]);

    const kpis = {
        total: filteredProposals.length,
        draft: filteredProposals.filter(p => p.status === 'DRAFT').length,
        sent: filteredProposals.filter(p => p.status === 'SENT').length,
        approved: filteredProposals.filter(p => p.status === 'APPROVED').length,
        rejected: filteredProposals.filter(p => p.status === 'REJECTED').length,
        totalValue: filteredProposals.reduce((acc, p) => acc + p.total, 0),
        approvedValue: filteredProposals.filter(p => p.status === 'APPROVED').reduce((acc, p) => acc + p.total, 0),
    };

    const tabCounts: Record<ProposalStatus | "ALL", number> = useMemo(() => {
        const baseFiltered = proposals.filter(p => {
            if (filters.search && !p.companyName.toLowerCase().includes(filters.search.toLowerCase())) return false;
            if (filters.plan !== "all" && p.plan !== filters.plan) return false;
            if (filters.billingCycle !== "all" && p.billingCycle !== filters.billingCycle) return false;
            return true;
        });
        return {
            ALL: baseFiltered.length,
            DRAFT: baseFiltered.filter(p => p.status === 'DRAFT').length,
            SENT: baseFiltered.filter(p => p.status === 'SENT').length,
            VIEWED: baseFiltered.filter(p => p.status === 'VIEWED').length,
            APPROVED: baseFiltered.filter(p => p.status === 'APPROVED').length,
            REJECTED: baseFiltered.filter(p => p.status === 'REJECTED').length,
            EXPIRED: baseFiltered.filter(p => p.status === 'EXPIRED').length,
        };
    }, [proposals, filters]);

    const syncProposal = (updated: Proposal) => {
        updateProposal(updated.id, updated);
        if (selectedProposal?.id === updated.id) {
            setSelectedProposal(updated);
        }
    };

    const actions: ProposalTableActions = useMemo(() => ({
        onView: (p) => setSelectedProposal(p),
        onEdit: (p) => setEditProposal(p),
        onSend: (p) => setActionProposal({ type: 'send', proposal: p }),
        onDuplicate: (p) => {
            const copy: Proposal = {
                ...p,
                id: Math.random().toString(36).substring(2, 9),
                proposalNumber: `PROP-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
                status: "DRAFT",
                createdAt: new Date().toISOString().split('T')[0],
            };
            addProposal(copy);
            toast.success("Proposal Duplicated", { description: `${copy.proposalNumber} created as Draft.` });
        },
        onDownload: (p) => downloadProposalDocument(p),
        onApprove: (p) => {
            syncProposal({ ...p, status: "APPROVED" });
            toast.success("Proposal Approved", { description: `${p.proposalNumber} signed & accepted.` });
        },
        onReject: (p) => setActionProposal({ type: 'reject', proposal: p }),
        onDelete: (p) => {
            deleteProposal(p.id);
            toast.success("Proposal Deleted");
            if (selectedProposal?.id === p.id) setSelectedProposal(null);
        }
    }), [selectedProposal]);

    const columns = useMemo(() => getColumns(actions), [actions]);

    return (
        <div className="space-y-6 flex flex-col h-full">
            <PageHeader
                title="Proposals"
                description="Create and manage sales proposals."
                action={
                    <Button onClick={() => setCreateModalOpen(true)}>
                        <PlusCircle className="h-4 w-4 mr-2" />
                        Create Proposal
                    </Button>
                }
            />
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6 mb-6">
                <StatCard title="Total Quotes" value={kpis.total} icon={<FileText className="h-4 w-4" />} />
                <StatCard title="Draft" value={kpis.draft} icon={<Archive className="h-4 w-4" />} />
                <StatCard title="Sent / Active" value={kpis.sent} icon={<Send className="h-4 w-4" />} />
                <StatCard title="Closed Won" value={kpis.approved} icon={<CheckCircle className="h-4 w-4" />} />
                <StatCard title="Closed Lost" value={kpis.rejected} icon={<XCircle className="h-4 w-4" />} />
                <div className="flex flex-col gap-2 h-auto pb-2">
                    <StatCard title="Pipeline Value" value={`$${(kpis.totalValue / 1000).toFixed(1)}k`} icon={<DollarSign className="h-4 w-4" />} />
                    <div className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 p-2 rounded-lg border border-emerald-200 dark:border-emerald-900/50 text-xs font-medium flex justify-between items-center">
                        <span>Recognized Rev:</span>
                        <span className="font-bold">${(kpis.approvedValue / 1000).toFixed(1)}k</span>
                    </div>
                </div>
            </div>

            <ProposalFilterBar filters={filters} setFilters={setFilters} />

            <ProposalTabs 
                activeTab={activeTab} 
                onTabChange={setActiveTab} 
                counts={tabCounts} 
            />

            <TableSection>
                <DataTable
                    columns={columns}
                    data={filteredProposals}
                    searchPlaceholder="Search company, proposal no..."
                    enableSearch={false}
                    emptyTitle="No proposals created yet"
                    emptyDescription="Draft the first commercial proposal to move deals toward subscription conversion."
                    noResultsTitle="No proposals match these filters"
                    noResultsDescription="Try a different plan, billing cycle, or proposal status."
                />
            </TableSection>
            
            <CreateProposalModal 
                isOpen={isCreateModalOpen} 
                onClose={() => setCreateModalOpen(false)} 
                onSuccess={(p) => addProposal(p)}
            />

            <CreateProposalModal
                isOpen={editProposal !== null}
                onClose={() => setEditProposal(null)}
                initialProposal={editProposal}
                onSuccess={(proposal) => {
                    syncProposal(proposal);
                    setEditProposal(null);
                }}
            />

            <ProposalDetailDrawer 
                proposal={selectedProposal}
                isOpen={selectedProposal !== null}
                onClose={() => setSelectedProposal(null)}
                onEdit={actions.onEdit}
                onSend={actions.onSend}
                onDuplicate={actions.onDuplicate}
                onApprove={actions.onApprove}
                onReject={actions.onReject}
                onDownload={actions.onDownload}
                onConvert={setConvertProposal}
                notes={selectedProposal ? proposalNotes[selectedProposal.id] ?? [] : []}
                onSaveNote={(proposal, note) => {
                    addProposalNote(proposal.id, note);
                    toast.success("Internal note saved", {
                        description: `Saved a note for ${proposal.proposalNumber}.`,
                    });
                }}
            />

            <SendProposalModal
                proposal={actionProposal?.type === 'send' ? actionProposal.proposal : null}
                isOpen={actionProposal?.type === 'send'}
                onClose={() => setActionProposal(null)}
                onSuccess={syncProposal}
            />

            <RejectProposalModal
                proposal={actionProposal?.type === 'reject' ? actionProposal.proposal : null}
                isOpen={actionProposal?.type === 'reject'}
                onClose={() => setActionProposal(null)}
                onSuccess={syncProposal}
            />

            <ConvertToSubscriptionModal
                proposal={convertProposal}
                isOpen={convertProposal !== null}
                onClose={() => setConvertProposal(null)}
                onSuccess={({ workspace, plan, activationStatus }) => {
                    if (convertProposal) {
                        convertProposalToSubscription(convertProposal.id, {
                            workspace,
                            plan,
                            activationStatus,
                        });
                        toast.success("Subscription draft created", {
                            description: `${convertProposal.companyName} is ready as ${workspace}.saasa.app on the ${plan} plan.`,
                        });
                    }
                    router.push(
                        `/billing/subscriptions?status=${activationStatus === "TRIAL" ? "trial" : "active"}`
                    );
                    setConvertProposal(null);
                }}
            />
        </div>
    );
}
