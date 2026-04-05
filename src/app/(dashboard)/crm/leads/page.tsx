"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Upload } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { DataTable } from "@/components/shared/data-table/data-table";
import { Button } from "@/components/ui/button";

import { Lead, LeadStage } from "@/lib/types/lead";

import { LeadsTabs } from "@/components/crm/leads/components/leads-tabs";
import { LeadsFilters, LeadFiltersState, defaultFilters } from "@/components/crm/leads/components/leads-filters";
import { getColumns } from "@/components/crm/leads/tables/columns";
import { TableSection } from "@/components/shared/data-table/table-section";

import { CreateLeadModal } from "@/components/crm/leads/modals/create-lead-modal";
import { ConvertCustomerModal } from "@/components/crm/leads/modals/convert-customer-modal";
import { EditLeadModal } from "@/components/crm/leads/modals/edit-lead-modal";
import { FollowUpModal } from "@/components/crm/leads/modals/followup-modal";
import { NoteModal } from "@/components/crm/leads/modals/note-modal";
import { ImportModal } from "@/components/crm/leads/modals/import-modal";
import { CreateDealModal } from "@/components/crm/deals/modals/create-deal-modal";
import { CreateProposalModal } from "@/components/crm/proposals/modals/create-proposal-modal";
import { downloadLeadsCsv } from "@/lib/crm-utils";
import { useControlRoomStore } from "@/lib/control-room-store";

export default function LeadsPage() {
  const router = useRouter();
  const {
    addLead,
    addDeal,
    addProposal,
    convertLeadToCustomer,
    deleteLead,
    state,
    updateLead,
  } = useControlRoomStore();
  const leads = state.leads;

  // States for Tabs and Filters
  const [activeTab, setActiveTab] = useState<LeadStage | "ALL">("ALL");
  const [filters, setFilters] = useState<LeadFiltersState>(defaultFilters);

  // States for Modals
  const [importOpen, setImportOpen] = useState(false);
  const [convertLead, setConvertLead] = useState<Lead | null>(null);
  const [editLead, setEditLead] = useState<Lead | null>(null);
  const [followUpLead, setFollowUpLead] = useState<Lead | null>(null);
  const [noteLead, setNoteLead] = useState<Lead | null>(null);
  const [dealLead, setDealLead] = useState<Lead | null>(null);
  const [proposalLead, setProposalLead] = useState<Lead | null>(null);

  // Extract unique options for filters from all leads
  const filterOptions = useMemo(() => {
    return {
      industries: Array.from(new Set(leads.map(l => l.industry).filter(Boolean))),
      countries: Array.from(new Set(leads.map(l => l.country).filter(Boolean))),
      owners: Array.from(new Set(leads.map(l => l.owner).filter(Boolean))),
      sources: Array.from(new Set(leads.map(l => l.leadSource).filter(Boolean))),
      modules: Array.from(new Set(leads.flatMap(l => l.interestedModules).filter(Boolean))),
    };
  }, [leads]);

  // Derived filtered data
  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      // 1. Tab match
      if (activeTab !== "ALL" && lead.stage !== activeTab) return false;

      // 2. Exact match filters
      if (filters.industry !== "ALL" && lead.industry !== filters.industry) return false;
      if (filters.country !== "ALL" && lead.country !== filters.country) return false;
      if (filters.owner !== "ALL" && lead.owner !== filters.owner) return false;
      if (filters.leadSource !== "ALL" && lead.leadSource !== filters.leadSource) return false;

      // 3. Modules match (Any match if modules are selected)
      if (filters.interestedModules.length > 0) {
        const hasModule = filters.interestedModules.some(m => lead.interestedModules.includes(m));
        if (!hasModule) return false;
      }

      // 4. Value range
      if (filters.dealValueMin && lead.dealValue < parseInt(filters.dealValueMin)) return false;
      if (filters.dealValueMax && lead.dealValue > parseInt(filters.dealValueMax)) return false;

      // 5. Date range
      if (filters.dateStart) {
        if (new Date(lead.createdAt) < new Date(filters.dateStart)) return false;
      }
      if (filters.dateEnd) {
        if (new Date(lead.createdAt) > new Date(filters.dateEnd)) return false;
      }

      return true;
    });
  }, [leads, activeTab, filters]);

  // Compute KPIs (against all leads or filtered leads? Usually all leads for dashboard top stats)
  const totalLeads = leads.length;
  const newLeads = leads.filter(l => l.stage === "NEW").length;
  const followUpsToday = leads.filter(l => {
    const nextDate = new Date(l.nextFollowUp);
    const today = new Date();
    return nextDate.getDate() === today.getDate() && nextDate.getMonth() === today.getMonth();
  }).length;
  const convertedLeads = leads.filter(l => l.stage === "CLOSED_WON").length;
  const lostLeads = leads.filter(l => l.stage === "CLOSED_LOST").length;
  const conversionRate = totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0;

  const activeFilterCount = Object.keys(filters).reduce((acc, key) => {
    const val = filters[key as keyof LeadFiltersState];
    if (key === "interestedModules") return acc + (val as string[]).length;
    if (val && val !== "ALL" && val !== "") return acc + 1;
    return acc;
  }, 0);

  // Actions Callbacks
  const handleExport = () => {
    downloadLeadsCsv(filteredLeads);
    toast.success("Leads exported successfully", {
      description: `${filteredLeads.length} lead records were downloaded to CSV.`
    });
  };

  const handleCreateLead = (data: any) => {
    const newLead: Lead = {
      id: `lead-${Date.now()}`,
      ...data,
      stage: "NEW",
      status: "ACTIVE",
      nextFollowUp: new Date(Date.now() + 86400000).toISOString(),
      createdAt: new Date().toISOString(),
    };
    addLead(newLead);
    toast.success("Lead created successfully");
  };

  const handleUpdateLead = (updatedLead: Lead) => {
    updateLead(updatedLead.id, updatedLead);
  };

  const handleDeleteLead = (id: string, name: string) => {
    deleteLead(id);
    toast.success("Lead removed", {
      description: `${name} was removed from the CRM queue.`,
    });
  };

  // Get Table Columns
  const columns = getColumns({
    onViewLead: (id) => router.push(`/crm/leads/${id}`),
    onEditLead: setEditLead,
    onScheduleFollowUp: setFollowUpLead,
    onAddNote: setNoteLead,
    onCreateDeal: setDealLead,
    onCreateProposal: setProposalLead,
    onConvertCustomer: setConvertLead,
    onDeleteLead: handleDeleteLead,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="CRM Leads"
        description="Manage potential clients, track deal progress, and convert leads into active workspaces."
        action={
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setImportOpen(true)}>
              <Upload className="h-4 w-4 mr-2" /> Import
            </Button>
            <Button variant="outline" onClick={handleExport}>
              <Download className="h-4 w-4 mr-2" /> Export
            </Button>
            <CreateLeadModal onSuccess={handleCreateLead} />
          </div>
        }
      />

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 border-b pb-6">
        <StatCard title="Total Leads" value={totalLeads} />
        <StatCard title="New Leads" value={newLeads} trend={{ value: 12, isPositive: true }} />
        <StatCard title="Follow-ups Today" value={followUpsToday} />
        <StatCard title="Converted (Won)" value={convertedLeads} />
        <StatCard title="Closed (Lost)" value={lostLeads} />
        <StatCard title="Win Rate" value={`${conversionRate}%`} trend={{ value: 5, isPositive: true }} />
      </div>

      <div className="space-y-4">
        {/* Step 1: Status Tabs */}
        <LeadsTabs 
          activeTab={activeTab} 
          onTabChange={setActiveTab} 
          counts={{
            ALL: leads.length,
            NEW: newLeads,
            CONTACTED: leads.filter(l => l.stage === "CONTACTED").length,
            DEMO_SCHEDULED: leads.filter(l => l.stage === "DEMO_SCHEDULED").length,
            PROPOSAL_SENT: leads.filter(l => l.stage === "PROPOSAL_SENT").length,
            NEGOTIATION: leads.filter(l => l.stage === "NEGOTIATION").length,
            CLOSED_WON: convertedLeads,
            CLOSED_LOST: lostLeads,
          }}
        />

        {/* Step 2: Table Region with Standardized Navigation Wrapper */}
        <TableSection>
          <DataTable
            columns={columns}
            data={filteredLeads}
            searchPlaceholder="Search leads by name, company, or owner..."
            advancedFilters={
              <LeadsFilters 
                filters={filters} 
                onChange={setFilters} 
                options={filterOptions}
              />
            }
            activeFilterCount={activeFilterCount}
            onResetFilters={() => setFilters(defaultFilters)}
            emptyTitle="No leads captured yet"
            emptyDescription="Import a file or create the first lead to start the SAASA sales pipeline."
            noResultsTitle="No leads match these filters"
            noResultsDescription="Try a different owner, source, country, or deal-value range."
          />
        </TableSection>
      </div>

      {/* Modals */}
      <ImportModal open={importOpen} onOpenChange={setImportOpen} />
      
      {editLead && (
        <EditLeadModal 
          lead={editLead} 
          open={!!editLead} 
          onOpenChange={(v) => !v && setEditLead(null)} 
          onSuccess={handleUpdateLead} 
        />
      )}
      
      {followUpLead && (
        <FollowUpModal 
          lead={followUpLead} 
          open={!!followUpLead} 
          onOpenChange={(v) => !v && setFollowUpLead(null)} 
        />
      )}
      
      {noteLead && (
        <NoteModal 
          lead={noteLead} 
          open={!!noteLead} 
          onOpenChange={(v) => !v && setNoteLead(null)} 
        />
      )}
      
      {convertLead && (
        <ConvertCustomerModal
          lead={convertLead}
          open={!!convertLead}
          onOpenChange={(open) => !open && setConvertLead(null)}
          onSuccess={(input) => {
             if (!convertLead) return;
             const result = convertLeadToCustomer(convertLead.id, input);
             if (result) {
               toast.success("Lead converted to customer", {
                 description: `${result.company.companyName} now appears in Companies and Billing.`,
               });
             }
             setConvertLead(null);
          }}
        />
      )}

      <CreateDealModal
        open={dealLead !== null}
        onOpenChange={(open) => !open && setDealLead(null)}
        initialLead={dealLead}
        onSuccess={(deal) => {
          if (!dealLead) return;
          addDeal({
            ...deal,
            leadId: dealLead.id,
            contactPerson: dealLead.leadName,
          });
          updateLead(dealLead.id, { stage: deal.stage, status: "ACTIVE" });
          setDealLead(null);
          toast.success("Lead converted to deal", {
            description: `${deal.companyName} now has an active deal in the pipeline.`,
          });
        }}
      />

      <CreateProposalModal
        isOpen={proposalLead !== null}
        onClose={() => setProposalLead(null)}
        initialLead={proposalLead}
        onSuccess={(proposal) => {
          if (!proposalLead) return;
          addProposal({
            ...proposal,
            dealId: proposalLead.id,
          });
          updateLead(proposalLead.id, { stage: "PROPOSAL_SENT", status: "ACTIVE" });
          setProposalLead(null);
          toast.success("Proposal draft created", {
            description: `${proposal.proposalNumber} is ready for ${proposal.companyName}.`,
          });
        }}
      />
    </div>
  );
}
