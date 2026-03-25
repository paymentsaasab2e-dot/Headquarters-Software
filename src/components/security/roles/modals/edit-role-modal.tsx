"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Role, RolePermissions, Scope } from "@/lib/types/role";
import { PermissionsMatrix } from "@/components/security/roles/matrix/permissions-matrix";
import { toast } from "sonner";
import { ShieldAlert } from "lucide-react";

interface EditRoleModalProps {
  role: Role | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (role: Role) => void;
}

export function EditRoleModal({ role, isOpen, onClose, onSave }: EditRoleModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    scope: "COMPANY" as Scope,
  });

  const [permissions, setPermissions] = useState<RolePermissions>({});

  useEffect(() => {
     if (role) {
         setFormData({
             name: role.name,
             description: role.description,
             scope: role.scope,
         });
         setPermissions(role.permissions);
     }
  }, [role]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!role) return;

    if (!formData.name || !formData.description || !formData.scope) {
        toast.error("Please fill all required fields");
        return;
    }
    
    const updatedRole: Role = {
      ...role,
      ...formData,
      permissions
    };

    onSave(updatedRole);
    toast.success(`Role ${formData.name} updated successfully.`);
    onClose();
  };

  if (!role) return null;

  const isSystemLock = role.isSystem;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[800px] max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Modify {role.isSystem ? "System" : "Custom"} Role</DialogTitle>
            <DialogDescription>
              Adjust organizational boundaries and feature-level access routing.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 py-6">
            
            {isSystemLock && (
                <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 p-3 rounded-md flex gap-3 text-sm text-amber-800 dark:text-amber-500">
                    <ShieldAlert className="h-5 w-5 shrink-0" />
                    <div>
                        <strong>System Role Protection Enforced</strong>
                        <p className="opacity-90 mt-1">This role is hard-coded by SAASA platform structure. Core permissions and identifiers cannot be altered to prevent catastrophic system degradation.</p>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Role Identifier</Label>
                  <Input 
                    value={formData.name}
                    onChange={(e) => setFormData(f => ({...f, name: e.target.value.toUpperCase().replace(/\s+/g, '_')}))}
                    disabled={isSystemLock}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Access Boundary Scope</Label>
                  <Select value={formData.scope} onValueChange={(v) => setFormData(f => ({...f, scope: v as Scope}))} disabled={isSystemLock}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="COMPANY">Company Level (Tenant Isolated)</SelectItem>
                      <SelectItem value="GLOBAL">Global Level (Platform Wide)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
            </div>

            <div className="space-y-2">
              <Label>Description Context</Label>
              <Textarea 
                className="resize-none h-20"
                value={formData.description}
                onChange={(e) => setFormData(f => ({...f, description: e.target.value}))}
              />
            </div>

            <div className="space-y-3">
              <Label className="text-base font-semibold border-b pb-2 flex w-full">Security Logic & Permissions Grid</Label>
              <PermissionsMatrix permissions={permissions} onChange={setPermissions} disabled={isSystemLock} />
            </div>

          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit">Save Changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
