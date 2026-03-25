"use client";

import { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal, Eye, Edit, CalendarClock, FileText, ArrowRightLeft, Trash2, StickyNote } from "lucide-react";

import { DataTableColumnHeader } from "@/components/shared/data-table/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Lead } from "@/lib/types/lead";
import { LeadScoreBadge } from "../components/lead-score-badge";

interface ColumnActions {
  onViewLead: (id: string) => void;
  onEditLead: (lead: Lead) => void;
  onScheduleFollowUp: (lead: Lead) => void;
  onAddNote: (lead: Lead) => void;
  onCreateDeal: (lead: Lead) => void;
  onCreateProposal: (lead: Lead) => void;
  onConvertCustomer: (lead: Lead) => void;
  onDeleteLead: (id: string, name: string) => void;
}

export const getColumns = (actions: ColumnActions): ColumnDef<Lead>[] => [
  {
    accessorKey: "leadName",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Lead Name" />,
    cell: ({ row }) => <div className="font-medium whitespace-nowrap">{row.getValue("leadName")}</div>,
  },
  {
    accessorKey: "companyName",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Company" />,
    cell: ({ row }) => <div className="whitespace-nowrap">{row.getValue("companyName")}</div>,
  },
  {
    accessorKey: "industry",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Industry" />,
  },
  {
    id: "leadScore",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Score" />,
    cell: ({ row }) => (
      <LeadScoreBadge 
        dealValue={row.original.dealValue} 
        expectedUsers={row.original.expectedUsers} 
      />
    ),
  },
  {
    accessorKey: "expectedUsers",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Users" />,
  },
  {
    accessorKey: "owner",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Owner" />,
  },
  {
    accessorKey: "stage",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Stage" />,
    cell: ({ row }) => {
      const stage = row.getValue("stage") as string;
      const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
        NEW: "default",
        CONTACTED: "secondary",
        DEMO_SCHEDULED: "outline",
        PROPOSAL_SENT: "secondary",
        NEGOTIATION: "outline",
        CLOSED_WON: "default",
        CLOSED_LOST: "destructive",
      };
      return <Badge variant={variants[stage] || "default"} className="whitespace-nowrap">{stage.replace("_", " ")}</Badge>;
    },
    filterFn: (row, id, value) => value.includes(row.getValue(id)),
  },
  {
    accessorKey: "nextFollowUp",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Next Follow-up" />,
    cell: ({ row }) => {
      return <div className="whitespace-nowrap">{new Date(row.getValue("nextFollowUp")).toLocaleDateString()}</div>;
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const lead = row.original;
      return (
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="ghost" className="flex h-8 w-8 p-0 data-[state=open]:bg-muted">
              <MoreHorizontal className="h-4 w-4" />
              <span className="sr-only">Open menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[200px]">
            <DropdownMenuItem onClick={() => actions.onViewLead(lead.id)}>
              <Eye className="mr-2 h-4 w-4 text-muted-foreground" />
              View Lead
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => actions.onEditLead(lead)}>
              <Edit className="mr-2 h-4 w-4 text-muted-foreground" />
              Edit Lead
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => actions.onScheduleFollowUp(lead)}>
              <CalendarClock className="mr-2 h-4 w-4 text-muted-foreground" />
              Schedule Follow-up
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => actions.onAddNote(lead)}>
              <StickyNote className="mr-2 h-4 w-4 text-muted-foreground" />
              Add Note
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => actions.onCreateDeal(lead)}>
              <ArrowRightLeft className="mr-2 h-4 w-4 text-muted-foreground" />
              Create Deal
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => actions.onCreateProposal(lead)}>
              <FileText className="mr-2 h-4 w-4 text-muted-foreground" />
              Create Proposal
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => actions.onConvertCustomer(lead)}>
              <ArrowRightLeft className="mr-2 h-4 w-4 text-emerald-600" />
              Convert to Customer
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => actions.onDeleteLead(lead.id, lead.leadName)}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
