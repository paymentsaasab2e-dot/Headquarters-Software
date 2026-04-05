"use client";

import { useMemo, useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Copy, Plus, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

import { ApiKey } from "@/lib/types/settings/api-key";
import { apiKeysData } from "@/lib/mock/settings/api-keys";
import { DataTable } from "@/components/shared/data-table/data-table";
import { DataTableColumnHeader } from "@/components/shared/data-table/data-table-column-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function generateFullKey(prefix: string) {
    return `${prefix}_${Math.random().toString(36).slice(2, 22)}`;
}

export function ApiKeysTab() {
    const [keys, setKeys] = useState<ApiKey[]>(apiKeysData);
    const [fullKeys, setFullKeys] = useState<Record<string, string>>({});
    const [generateModalOpen, setGenerateModalOpen] = useState(false);
    const [generatedKey, setGeneratedKey] = useState<{ name: string; value: string } | null>(null);
    const [newKeyName, setNewKeyName] = useState("");

    const columns: ColumnDef<ApiKey>[] = useMemo(
        () => [
            {
                accessorKey: "keyName",
                header: ({ column }) => (
                    <DataTableColumnHeader column={column} title="Key Name" />
                ),
                cell: ({ row }) => <span className="font-medium">{row.original.keyName}</span>,
            },
            {
                accessorKey: "keyPrefix",
                header: ({ column }) => (
                    <DataTableColumnHeader column={column} title="Key Prefix" />
                ),
                cell: ({ row }) => (
                    <code className="text-xs bg-muted px-2 py-1 rounded">
                        {row.original.keyPrefix}
                    </code>
                ),
            },
            {
                accessorKey: "permissions",
                header: ({ column }) => (
                    <DataTableColumnHeader column={column} title="Permissions" />
                ),
                cell: ({ row }) => (
                    <div className="flex flex-wrap gap-1">
                        {row.original.permissions.map((permission) => (
                            <Badge key={permission} variant="secondary" className="text-xs">
                                {permission}
                            </Badge>
                        ))}
                    </div>
                ),
            },
            {
                accessorKey: "createdAt",
                header: ({ column }) => (
                    <DataTableColumnHeader column={column} title="Created Date" />
                ),
                cell: ({ row }) => format(new Date(row.original.createdAt), "MMM d, yyyy"),
            },
            {
                accessorKey: "status",
                header: ({ column }) => (
                    <DataTableColumnHeader column={column} title="Status" />
                ),
                cell: ({ row }) => <StatusBadge status={row.original.status} />,
            },
            {
                id: "actions",
                cell: ({ row }) => {
                    const key = row.original;

                    return (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-8">
                                    Actions
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                    onClick={() => {
                                        const value = fullKeys[key.id] || key.keyPrefix;
                                        navigator.clipboard.writeText(value);
                                        toast.success("API key copied to clipboard");
                                    }}
                                >
                                    <Copy className="mr-2 h-4 w-4" />
                                    Copy Key
                                </DropdownMenuItem>
                                {key.status === "active" && (
                                    <DropdownMenuItem
                                        onClick={() => {
                                            setKeys((previous) =>
                                                previous.map((item) =>
                                                    item.id === key.id
                                                        ? { ...item, status: "revoked" as const }
                                                        : item
                                                )
                                            );
                                            toast.success(`Key "${key.keyName}" revoked.`);
                                        }}
                                        className="text-destructive"
                                    >
                                        <Trash2 className="mr-2 h-4 w-4" />
                                        Revoke Key
                                    </DropdownMenuItem>
                                )}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    );
                },
            },
        ],
        [fullKeys]
    );

    const handleGenerate = () => {
        if (!newKeyName.trim()) {
            return;
        }

        const id = String(Date.now());
        const keyPrefix = `sk_live_${Math.random().toString(36).slice(2, 14)}`;
        const fullKey = generateFullKey(keyPrefix);
        const newKey: ApiKey = {
            id,
            keyName: newKeyName,
            keyPrefix,
            permissions: ["read", "write"],
            createdAt: new Date().toISOString(),
            status: "active",
        };

        setKeys((previous) => [newKey, ...previous]);
        setFullKeys((previous) => ({ ...previous, [id]: fullKey }));
        setGeneratedKey({ name: newKeyName, value: fullKey });
        setNewKeyName("");
        setGenerateModalOpen(false);
        toast.success("API key generated");
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-end">
                <Button onClick={() => setGenerateModalOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Generate Key
                </Button>
            </div>

            <div className="rounded-md border bg-card shadow-sm overflow-hidden">
                <DataTable
                    columns={columns}
                    data={keys}
                    searchPlaceholder="Search API keys..."
                    emptyTitle="No API keys issued"
                    emptyDescription="Platform and integration keys will appear here when generated."
                    noResultsTitle="No matching API keys"
                    noResultsDescription="Try a different name or permission search."
                />
            </div>

            <Dialog open={generateModalOpen} onOpenChange={setGenerateModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Generate API Key</DialogTitle>
                        <DialogDescription>
                            Create a new key for platform integrations or service-to-service workflows.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="keyName">Key Name</Label>
                            <Input
                                id="keyName"
                                value={newKeyName}
                                onChange={(event) => setNewKeyName(event.target.value)}
                                placeholder="e.g. Production API"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setGenerateModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleGenerate} disabled={!newKeyName.trim()}>
                            Generate
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={!!generatedKey} onOpenChange={(open) => !open && setGeneratedKey(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Copy Your New Key</DialogTitle>
                        <DialogDescription>
                            This full secret is only exposed in the frontend once for handoff testing.
                        </DialogDescription>
                    </DialogHeader>
                    {generatedKey && (
                        <div className="space-y-4">
                            <div className="rounded-lg border bg-muted/20 p-4">
                                <p className="text-sm font-medium">{generatedKey.name}</p>
                                <code className="mt-3 block break-all rounded-md bg-background p-3 text-xs">
                                    {generatedKey.value}
                                </code>
                            </div>
                            <Button
                                onClick={() => {
                                    navigator.clipboard.writeText(generatedKey.value);
                                    toast.success("Full API key copied");
                                }}
                            >
                                <Copy className="mr-2 h-4 w-4" /> Copy Full Key
                            </Button>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
