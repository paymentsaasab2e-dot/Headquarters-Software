"use client";

import { RolePermissions, RoleModule, PermissionActions } from "@/lib/types/role";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Label } from "@/components/ui/label";

interface PermissionsMatrixProps {
  permissions: RolePermissions;
  onChange: (permissions: RolePermissions) => void;
  disabled?: boolean;
}

const MODULES: RoleModule[] = [
  "Dashboard",
  "CRM",
  "Companies",
  "Billing",
  "Platform",
  "Support",
  "Security"
];

const ACTIONS: (keyof PermissionActions)[] = ["view", "create", "edit", "delete"];

export function PermissionsMatrix({ permissions, onChange, disabled = false }: PermissionsMatrixProps) {
  
  const handleToggle = (module: RoleModule, action: keyof PermissionActions, checked: boolean) => {
    if (disabled) return;
    const currentModulePerms = permissions[module] || { view: false, create: false, edit: false, delete: false };
    
    onChange({
      ...permissions,
      [module]: {
        ...currentModulePerms,
        [action]: checked
      }
    });
  };

  const handleRowToggle = (module: RoleModule, checked: boolean) => {
    if (disabled) return;
    onChange({
      ...permissions,
      [module]: {
        view: checked,
        create: checked,
        edit: checked,
        delete: checked
      }
    });
  };

  const isRowIndeterminate = (module: RoleModule) => {
    const mod = permissions[module];
    if (!mod) return false;
    const activeCount = Object.values(mod).filter(Boolean).length;
    return activeCount > 0 && activeCount < 4;
  };

  const isRowChecked = (module: RoleModule) => {
    const mod = permissions[module];
    if (!mod) return false;
    return Object.values(mod).filter(Boolean).length === 4;
  };

  return (
    <div className="border rounded-md overflow-hidden bg-card text-sm">
      <Table>
        <TableHeader className="bg-muted/50">
          <TableRow>
            <TableHead className="w-[40%] font-semibold">Module Access</TableHead>
            {ACTIONS.map(a => (
                <TableHead key={a} className="text-center font-semibold capitalize">{a}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {MODULES.map((module) => {
            const hasModuleData = !!permissions[module];
            return (
              <TableRow key={module} className={hasModuleData && Object.values(permissions[module]!).some(Boolean) ? "bg-primary/5" : ""}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-3">
                    <Checkbox 
                      id={`row-${module}`}
                      checked={isRowChecked(module)}
                      onCheckedChange={(checked) => handleRowToggle(module, checked === true)}
                      disabled={disabled}
                      className={isRowIndeterminate(module) ? "bg-primary text-primary-foreground" : ""}
                    />
                    <Label htmlFor={`row-${module}`} className="cursor-pointer">{module}</Label>
                  </div>
                </TableCell>
                {ACTIONS.map((action) => (
                  <TableCell key={`${module}-${action}`} className="text-center">
                    <Checkbox
                      checked={permissions[module]?.[action] || false}
                      onCheckedChange={(checked) => handleToggle(module, action, checked === true)}
                      disabled={disabled}
                      aria-label={`${action} ${module}`}
                    />
                  </TableCell>
                ))}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
