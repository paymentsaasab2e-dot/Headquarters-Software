"use client";

import { useMemo, useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Eye, Pencil } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

import { EmailTemplate } from "@/lib/types/settings/email-template";
import { emailTemplatesData } from "@/lib/mock/settings/email-templates";
import { DataTable } from "@/components/shared/data-table/data-table";
import { DataTableColumnHeader } from "@/components/shared/data-table/data-table-column-header";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";

function getDefaultBody(template: EmailTemplate) {
    return (
        template.body ||
        `Hello {{firstName}},\n\nThis is the ${template.name} message from {{platformName}}.\n\n${template.subject}\n\nRegards,\nSAASA Control Room`
    );
}

export function EmailTemplatesTab() {
    const [templates, setTemplates] = useState<EmailTemplate[]>(
        emailTemplatesData.map((template) => ({
            ...template,
            body: getDefaultBody(template),
        }))
    );
    const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null);
    const [previewTemplate, setPreviewTemplate] = useState<EmailTemplate | null>(null);

    const columns: ColumnDef<EmailTemplate>[] = useMemo(
        () => [
            {
                accessorKey: "name",
                header: ({ column }) => (
                    <DataTableColumnHeader column={column} title="Template Name" />
                ),
                cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
            },
            {
                accessorKey: "subject",
                header: ({ column }) => (
                    <DataTableColumnHeader column={column} title="Subject" />
                ),
                cell: ({ row }) => (
                    <span className="text-muted-foreground max-w-[280px] truncate block">
                        {row.original.subject}
                    </span>
                ),
            },
            {
                accessorKey: "lastUpdated",
                header: ({ column }) => (
                    <DataTableColumnHeader column={column} title="Last Updated" />
                ),
                cell: ({ row }) => format(new Date(row.original.lastUpdated), "MMM d, yyyy"),
            },
            {
                id: "actions",
                cell: ({ row }) => {
                    const template = row.original;

                    return (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <span className="sr-only">Open menu</span>
                                    <Pencil className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => setEditingTemplate(template)}>
                                    <Pencil className="mr-2 h-4 w-4" />
                                    Edit Template
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setPreviewTemplate(template)}>
                                    <Eye className="mr-2 h-4 w-4" />
                                    Preview Template
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    );
                },
            },
        ],
        []
    );

    const updateTemplateField = (key: keyof EmailTemplate, value: string) => {
        if (!editingTemplate) {
            return;
        }

        setEditingTemplate({ ...editingTemplate, [key]: value });
    };

    const handleSaveTemplate = () => {
        if (!editingTemplate) {
            return;
        }

        const updatedTemplate = {
            ...editingTemplate,
            lastUpdated: new Date().toISOString(),
        };
        setTemplates((previous) =>
            previous.map((template) =>
                template.id === updatedTemplate.id ? updatedTemplate : template
            )
        );
        setEditingTemplate(null);
        toast.success("Email template updated", {
            description: `${updatedTemplate.name} is ready for later backend wiring.`,
        });
    };

    return (
        <div className="rounded-md border bg-card shadow-sm overflow-hidden">
            <DataTable
                columns={columns}
                data={templates}
                searchPlaceholder="Search templates..."
                emptyTitle="No templates configured"
                emptyDescription="Transactional email templates will appear here for platform-level editing."
                noResultsTitle="No matching templates"
                noResultsDescription="Try a different search term to locate the template you need."
            />

            <Dialog open={!!editingTemplate} onOpenChange={(open) => !open && setEditingTemplate(null)}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Edit Email Template</DialogTitle>
                        <DialogDescription>
                            Update the subject line and HTML-safe body copy used by the platform notification engine.
                        </DialogDescription>
                    </DialogHeader>
                    {editingTemplate && (
                        <div className="space-y-4">
                            <div className="space-y-1.5">
                                <Label>Template Name</Label>
                                <Input value={editingTemplate.name} onChange={(event) => updateTemplateField("name", event.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Subject</Label>
                                <Input value={editingTemplate.subject} onChange={(event) => updateTemplateField("subject", event.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Body</Label>
                                <Textarea
                                    rows={10}
                                    value={editingTemplate.body || ""}
                                    onChange={(event) => updateTemplateField("body", event.target.value)}
                                />
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEditingTemplate(null)}>Cancel</Button>
                        <Button onClick={handleSaveTemplate}>Save Template</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Sheet open={!!previewTemplate} onOpenChange={(open) => !open && setPreviewTemplate(null)}>
                <SheetContent side="right" className="w-full max-w-2xl">
                    <SheetHeader>
                        <SheetTitle>{previewTemplate?.name}</SheetTitle>
                        <SheetDescription>Rendered frontend preview of the current template copy.</SheetDescription>
                    </SheetHeader>
                    {previewTemplate && (
                        <div className="mt-6 space-y-4">
                            <div className="rounded-lg border bg-muted/20 p-4">
                                <p className="text-xs uppercase tracking-wide text-muted-foreground">Subject</p>
                                <p className="mt-2 font-medium">{previewTemplate.subject}</p>
                            </div>
                            <div className="rounded-lg border p-6 bg-background whitespace-pre-wrap text-sm leading-6">
                                {previewTemplate.body}
                            </div>
                        </div>
                    )}
                </SheetContent>
            </Sheet>
        </div>
    );
}
