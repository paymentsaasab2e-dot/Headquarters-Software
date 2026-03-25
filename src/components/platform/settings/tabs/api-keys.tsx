"use client";

import { useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Copy, Trash2, Plus } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { DataTable } from "@/components/shared/data-table/data-table";
import { DataTableColumnHeader } from "@/components/shared/data-table/data-table-column-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiKey } from "@/lib/types/settings/api-key";
import { apiKeysData } from "@/lib/mock/settings/api-keys";

export function ApiKeysTab() {
  const [keys, setKeys] = useState<ApiKey[]>(apiKeysData);
  const [generateModalOpen, setGenerateModalOpen] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");

  const handleCopy = (key: ApiKey) => {
    toast.success("Key prefix copied to clipboard.");
  };

  const handleRevoke = (key: ApiKey) => {
    setKeys(keys.map((k) => (k.id === key.id ? { ...k, status: "revoked" as const } : k)));
    toast.success(`Key "${key.keyName}" revoked.`);
  };

  const handleGenerate = () => {
    if (!newKeyName.trim()) return;
    const newKey: ApiKey = {
      id: String(Date.now()),
      keyName: newKeyName,
      keyPrefix: "sk_live_" + Math.random().toString(36).slice(2, 14),
      permissions: ["read", "write"],
      createdAt: new Date().toISOString(),
      status: "active",
    };
    setKeys([newKey, ...keys]);
    setNewKeyName("");
    setGenerateModalOpen(false);
    toast.success("API key generated. Copy it now — it won't be shown again.");
  };

  const columns: ColumnDef<ApiKey>[] = [
    {
      accessorKey: "keyName",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Key Name" />
      ),
      cell: ({ row }) => <span className="font-medium">{row.getValue("keyName")}</span>,
    },
    {
      accessorKey: "keyPrefix",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Key Prefix" />
      ),
      cell: ({ row }) => (
        <code className="text-xs bg-muted px-2 py-1 rounded">
          {row.getValue("keyPrefix")}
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
          {(row.getValue("permissions") as string[]).map((p) => (
            <Badge key={p} variant="secondary" className="text-xs">
              {p}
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
      cell: ({ row }) =>
        format(new Date(row.getValue("createdAt")), "MMM d, yyyy"),
    },
    {
      accessorKey: "status",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Status" />
      ),
      cell: ({ row }) => {
        const status = row.getValue("status") as string;
        return (
          <Badge variant={status === "active" ? "default" : "secondary"}>
            {status}
          </Badge>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const key = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="ghost" size="sm" className="h-8">
                Actions
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleCopy(key)}>
                <Copy className="mr-2 h-4 w-4" />
                Copy Key
              </DropdownMenuItem>
              {key.status === "active" && (
                <DropdownMenuItem
                  onClick={() => handleRevoke(key)}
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
  ];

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
        />
      </div>

      <Dialog open={generateModalOpen} onOpenChange={setGenerateModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Generate API Key</DialogTitle>
            <DialogDescription>
              Create a new API key. You will see the full key only once.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="keyName">Key Name</Label>
              <Input
                id="keyName"
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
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
    </div>
  );
}
