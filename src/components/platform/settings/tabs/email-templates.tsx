"use client";

import { useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil } from "lucide-react";
import { format } from "date-fns";
import { DataTable } from "@/components/shared/data-table/data-table";
import { DataTableColumnHeader } from "@/components/shared/data-table/data-table-column-header";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EmailTemplate } from "@/lib/types/settings/email-template";
import { emailTemplatesData } from "@/lib/mock/settings/email-templates";
import { toast } from "sonner";

export function EmailTemplatesTab() {
  const [templates] = useState<EmailTemplate[]>(emailTemplatesData);

  const handleEdit = (template: EmailTemplate) => {
    toast.info(`Edit template: ${template.name}`);
  };

  const handlePreview = (template: EmailTemplate) => {
    toast.info(`Preview template: ${template.name}`);
  };

  const columns: ColumnDef<EmailTemplate>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Template Name" />
      ),
      cell: ({ row }) => <span className="font-medium">{row.getValue("name")}</span>,
    },
    {
      accessorKey: "subject",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Subject" />
      ),
      cell: ({ row }) => (
        <span className="text-muted-foreground max-w-[280px] truncate block">
          {row.getValue("subject")}
        </span>
      ),
    },
    {
      accessorKey: "lastUpdated",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Last Updated" />
      ),
      cell: ({ row }) =>
        format(new Date(row.getValue("lastUpdated")), "MMM d, yyyy"),
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const template = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <span className="sr-only">Open menu</span>
                <Pencil className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleEdit(template)}>
                <Pencil className="mr-2 h-4 w-4" />
                Edit Template
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handlePreview(template)}>
                <Eye className="mr-2 h-4 w-4" />
                Preview Template
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  return (
    <div className="rounded-md border bg-card shadow-sm overflow-hidden">
      <DataTable
        columns={columns}
        data={templates}
        searchPlaceholder="Search templates..."
      />
    </div>
  );
}
