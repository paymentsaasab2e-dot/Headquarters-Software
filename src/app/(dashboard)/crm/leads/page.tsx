"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Download, Upload } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { DataTable } from "@/components/shared/data-table/data-table";
import { Button } from "@/components/ui/button";

import { mockLeads } from "@/lib/mock/leads-data";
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

export default function LeadsPage() {
  const router = useRouter();
  const [leads, setLeads] = useState<Lead[]>(mockLeads);

  // States for Tabs and Filters
  const [activeTab, setActiveTab] = useState<LeadStage | "ALL">("ALL");
  const [filters, setFilters] = useState<LeadFiltersState>(defaultFilters);

  // States for Modals
  const [importOpen, setImportOpen] = useState(false);
  const [convertLead, setConvertLead] = useState<Lead | null>(null);
  const [editLead, setEditLead] = useState<Lead | null>(null);
  const [followUpLead, setFollowUpLead] = useState<Lead | null>(null);
  const [noteLead, setNoteLead] = useState<Lead | null>(null);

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
    toast.success("Leads exported successfully", {
      description: "A CSV file has been downloaded."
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
    setLeads([newLead, ...leads]);
    toast.success("Lead created successfully");
  };

  const handleUpdateLead = (updatedLead: Lead) => {
    setLeads(leads.map(l => l.id === updatedLead.id ? updatedLead : l));
  };

  const handleDeleteLead = (id: string, name: string) => {
    setLeads(leads.filter(l => l.id !== id));
    toast.error("Lead deleted", {
      description: `${name} has been removed permanently.`
    });
  };

  // Get Table Columns
  const columns = getColumns({
    onViewLead: (id) => router.push(`/crm/leads/${id}`),
    onEditLead: setEditLead,
    onScheduleFollowUp: setFollowUpLead,
    onAddNote: setNoteLead,
    onCreateDeal: (lead) => toast.info(`Redirecting to create deal for ${lead.companyName}...`),
    onCreateProposal: (lead) => toast.info(`Redirecting to create proposal for ${lead.companyName}...`),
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
          onSuccess={(l) => {
             // Example of updating lead status to WON upon conversion
             handleUpdateLead({...l, stage: "CLOSED_WON"});
          }}
        />
      )}
    </div>
  );
}
