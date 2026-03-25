"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Role, RolePermissions, Scope } from "@/lib/types/role";
import { PermissionsMatrix } from "@/components/security/roles/matrix/permissions-matrix";
import { toast } from "sonner";

interface CreateRoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (role: Partial<Role>) => void;
}

export function CreateRoleModal({ isOpen, onClose, onSave }: CreateRoleModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    scope: "COMPANY" as Scope,
  });

  const [permissions, setPermissions] = useState<RolePermissions>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.description || !formData.scope) {
        toast.error("Please fill all required fields");
        return;
    }
    
    // Auto-generate system properties
    const newRole: Partial<Role> = {
      ...formData,
      status: "ACTIVE",
      isSystem: false, // Custom roles cannot be system level via UI creation
      usersCount: 0,
      createdAt: new Date().toISOString(),
      permissions
    };

    onSave(newRole);
    toast.success(`Role ${formData.name} created successfully.`);
    
    // Reset Data
    setFormData({ name: "", description: "", scope: "COMPANY" });
    setPermissions({});
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[800px] max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create Custom Role</DialogTitle>
            <DialogDescription>
              Define a new organizational role and configure strict module access privileges.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 py-6">
            
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Role Identifier <span className="text-destructive">*</span></Label>
                  <Input 
                    placeholder="e.g. MARKETING_MANAGER" 
                    value={formData.name}
                    onChange={(e) => setFormData(f => ({...f, name: e.target.value.toUpperCase().replace(/\s+/g, '_')}))}
                  />
                  <p className="text-[10px] text-muted-foreground">Auto-formats to UPPERCASE_SNAKE.</p>
                </div>
                <div className="space-y-2">
                  <Label>Access Boundary Scope <span className="text-destructive">*</span></Label>
                  <Select value={formData.scope} onValueChange={(v) => setFormData(f => ({...f, scope: v as Scope}))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="COMPANY">Company Level (Tenant Isolated)</SelectItem>
                      <SelectItem value="GLOBAL">Global Level (Platform Wide)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
            </div>

            <div className="space-y-2">
              <Label>Description Context <span className="text-destructive">*</span></Label>
              <Textarea 
                placeholder="What functions do users assigned to this role perform?"
                className="resize-none h-20"
                value={formData.description}
                onChange={(e) => setFormData(f => ({...f, description: e.target.value}))}
              />
            </div>

            <div className="space-y-3">
              <Label className="text-base font-semibold border-b pb-2 flex w-full">Security Logic & Permissions Grid</Label>
              <PermissionsMatrix permissions={permissions} onChange={setPermissions} />
            </div>

          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit">Deploy Role</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
