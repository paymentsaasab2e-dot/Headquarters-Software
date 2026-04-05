"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRightLeft,
  Briefcase,
  Building2,
  Calendar,
  CalendarClock,
  Check,
  DollarSign,
  Edit,
  Mail,
  MapPin,
  MoreHorizontal,
  Phone,
  Trash2,
  UserCircle,
} from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/layout/page-header";
import { PageNotFoundState } from "@/components/shared/page-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LeadActivityTimeline, type ActivityItem } from "@/components/crm/leads/lead-activity-timeline";
import { FollowUpPanel } from "@/components/crm/leads/follow-up-panel";
import { EditLeadModal } from "@/components/crm/leads/modals/edit-lead-modal";
import { FollowUpModal } from "@/components/crm/leads/modals/followup-modal";
import { ConvertCustomerModal } from "@/components/crm/leads/modals/convert-customer-modal";
import { useControlRoomStore } from "@/lib/control-room-store";

const mockFollowUpHistory = [
  {
    id: "fh-1",
    date: new Date(Date.now() - 10 * 86400000).toISOString(),
    type: "CALL",
    status: "DONE",
    notes: "Initial reach out, left voicemail.",
  },
  {
    id: "fh-2",
    date: new Date(Date.now() - 8 * 86400000).toISOString(),
    type: "EMAIL",
    status: "DONE",
    notes: "Sent follow-up email with pitch deck.",
  },
  {
    id: "fh-3",
    date: new Date(Date.now() - 2 * 86400000).toISOString(),
    type: "DEMO",
    status: "DONE",
    notes: "Completed product demo successfully.",
  },
  {
    id: "fh-4",
    date: new Date(Date.now() + 1 * 86400000).toISOString(),
    type: "MEETING",
    status: "PENDING",
    notes: "Upcoming pricing negotiation.",
  },
];

const STAGES = [
  { id: "NEW", label: "New" },
  { id: "CONTACTED", label: "Contacted" },
  { id: "DEMO_SCHEDULED", label: "Demo" },
  { id: "PROPOSAL_SENT", label: "Proposal" },
  { id: "NEGOTIATION", label: "Negotiation" },
  { id: "CLOSED_WON", label: "Won" },
];

function generateActivities(leadName: string, owner: string): ActivityItem[] {
  return [
    {
      id: "act-1",
      type: "note",
      title: "Initial Qualification",
      description: `${leadName} reached out via website form demonstrating strong interest in our platform.`,
      timestamp: new Date(Date.now() - 5 * 86400000).toISOString(),
      ownerName: owner,
    },
    {
      id: "act-2",
      type: "email",
      title: "Introduction Email Sent",
      description: "Sent standard product overview and pricing guidance.",
      timestamp: new Date(Date.now() - 4 * 86400000).toISOString(),
      ownerName: owner,
    },
    {
      id: "act-3",
      type: "call",
      title: "Discovery Call",
      description: "Discussed implementation timing and integration dependencies.",
      timestamp: new Date(Date.now() - 2 * 86400000).toISOString(),
      ownerName: owner,
    },
    {
      id: "act-4",
      type: "demo",
      title: "Product Demonstration",
      description: "Walked through the most relevant modules and next commercial steps.",
      timestamp: new Date(Date.now() - 1 * 86400000).toISOString(),
      ownerName: owner,
    },
  ];
}

export default function LeadDetailPage() {
  const params = useParams();
  const router = useRouter();
  const leadId = params.id as string;
  const {
    convertLeadToCustomer,
    deleteLead,
    hydrated,
    state,
    updateLead,
  } = useControlRoomStore();
  const lead = state.leads.find((item) => item.id === leadId);
  const [editOpen, setEditOpen] = useState(false);
  const [followUpOpen, setFollowUpOpen] = useState(false);
  const [convertOpen, setConvertOpen] = useState(false);

  const activities = useMemo(
    () => (lead ? generateActivities(lead.leadName, lead.owner) : []),
    [lead]
  );

  if (!lead) {
    if (!hydrated) {
      return null;
    }

    return (
      <PageNotFoundState
        title="Lead not found"
        description="This CRM lead is not available in the current frontend state."
        onAction={() => router.push("/crm/leads")}
        actionLabel="Back to Leads"
      />
    );
  }

  const currentStageIndex = STAGES.findIndex((stage) => stage.id === lead.stage);
  const isLost = lead.stage === "CLOSED_LOST";

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => router.push("/crm/leads")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <PageHeader
            title={lead.companyName}
            description={`Lead managed by ${lead.owner} - Created on ${new Date(lead.createdAt).toLocaleDateString()}`}
          />
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setEditOpen(true)}>
            <Edit className="mr-2 h-4 w-4" />
            Edit Lead
          </Button>
          <Button variant="outline" onClick={() => setFollowUpOpen(true)}>
            <CalendarClock className="mr-2 h-4 w-4" />
            Schedule
          </Button>
          <Button onClick={() => setConvertOpen(true)}>Convert</Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => router.push("/crm/deals")}>
                <ArrowRightLeft className="mr-2 h-4 w-4" />
                Open Deals Pipeline
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  deleteLead(lead.id);
                  toast.success("Lead removed");
                  router.push("/crm/leads");
                }}
                className="text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Card>
        <CardContent className="pb-6 pt-6">
          <div className="relative flex w-full items-center justify-between">
            <div className="absolute left-0 top-1/2 h-1 w-full -translate-y-1/2 overflow-hidden rounded-full bg-muted">
              {!isLost && currentStageIndex >= 0 ? (
                <div
                  className="h-full bg-primary transition-all duration-500"
                  style={{ width: `${(currentStageIndex / (STAGES.length - 1)) * 100}%` }}
                />
              ) : null}
            </div>
            {isLost ? (
              <div className="w-full rounded-md border border-destructive bg-destructive/10 py-2 text-center font-medium text-destructive">
                Lead Closed Lost
              </div>
            ) : (
              STAGES.map((stage, index) => {
                const isCompleted = index <= currentStageIndex;
                const isCurrent = index === currentStageIndex;
                return (
                  <div key={stage.id} className="relative flex flex-col items-center gap-2">
                    <div
                      className={`z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 bg-background transition-colors ${
                        isCompleted
                          ? "border-primary text-primary"
                          : "border-muted text-muted-foreground"
                      } ${isCurrent ? "ring-4 ring-primary/20 bg-primary/5" : ""}`}
                    >
                      {isCompleted ? <Check className="h-4 w-4" /> : <span className="text-xs">{index + 1}</span>}
                    </div>
                    <span
                      className={`absolute -bottom-6 whitespace-nowrap text-xs font-medium ${
                        isCurrent ? "text-primary" : "text-muted-foreground"
                      }`}
                    >
                      {stage.label}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 pt-4 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <UserCircle className="h-5 w-5 text-muted-foreground" />
                  Primary Contact
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="text-xl font-bold">{lead.leadName}</h3>
                  <Badge variant="secondary" className="mt-1">
                    {lead.stage.replace(/_/g, " ")}
                  </Badge>
                </div>
                <div className="space-y-3 pt-2">
                  <div className="flex items-center gap-3 text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{lead.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{lead.phone}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{lead.country}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Building2 className="h-5 w-5 text-muted-foreground" />
                  Company & Deal Profile
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b pb-2 text-sm">
                    <span className="text-muted-foreground">Industry</span>
                    <span className="font-medium">{lead.industry}</span>
                  </div>
                  <div className="flex items-center justify-between border-b pb-2 text-sm">
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <Briefcase className="h-4 w-4" /> Expected Users
                    </span>
                    <span className="font-medium">{lead.expectedUsers}</span>
                  </div>
                  <div className="flex items-center justify-between border-b pb-2 text-sm">
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <DollarSign className="h-4 w-4" /> Est. Deal Value
                    </span>
                    <span className="font-medium text-emerald-600 dark:text-emerald-400">
                      ${lead.dealValue.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="h-4 w-4" /> Source
                    </span>
                    <span className="font-medium">{lead.leadSource}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Interested Modules</CardTitle>
              <CardDescription>
                SAASA platform features the client is evaluating
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {lead.interestedModules.map((module) => (
                  <Badge
                    key={module}
                    variant="outline"
                    className="bg-muted/40 px-3 py-1 text-sm font-medium"
                  >
                    {module}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Follow-up History</CardTitle>
              <CardDescription>Previous interactions and scheduled next steps</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockFollowUpHistory.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-4 border-b pb-4 last:border-0 last:pb-0"
                  >
                    <Badge variant={item.status === "DONE" ? "secondary" : "default"}>
                      {item.status}
                    </Badge>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium">{item.type}</p>
                        <span className="text-xs text-muted-foreground">
                          {new Date(item.date).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{item.notes}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <FollowUpPanel
            nextFollowUp={lead.nextFollowUp}
            owner={lead.owner}
            onUpdate={() => setFollowUpOpen(true)}
          />
          <LeadActivityTimeline activities={activities} />
        </div>
      </div>

      <EditLeadModal
        lead={lead}
        open={editOpen}
        onOpenChange={setEditOpen}
        onSuccess={(updatedLead) => updateLead(updatedLead.id, updatedLead)}
      />
      <FollowUpModal
        lead={lead}
        open={followUpOpen}
        onOpenChange={setFollowUpOpen}
      />
      <ConvertCustomerModal
        lead={lead}
        open={convertOpen}
        onOpenChange={setConvertOpen}
        onSuccess={(input) => {
          const result = convertLeadToCustomer(lead.id, input);
          if (result) {
            toast.success("Lead converted to customer", {
              description: `${result.company.companyName} now appears in Companies and Billing.`,
            });
          }
        }}
      />
    </div>
  );
}
