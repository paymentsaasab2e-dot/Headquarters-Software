export type Scope = "GLOBAL" | "COMPANY";

export type RoleModule = 
  | "Dashboard" 
  | "CRM" 
  | "Companies" 
  | "Billing" 
  | "Platform" 
  | "Support" 
  | "Security";

export interface PermissionActions {
    view: boolean;
    create: boolean;
    edit: boolean;
    delete: boolean;
}

export type RolePermissions = Partial<Record<RoleModule, PermissionActions>>;

export interface Role {
  id: string;
  name: string;
  description: string;
  scope: Scope;
  isSystem: boolean;
  status: "ACTIVE" | "INACTIVE";
  usersCount: number;
  createdAt: string;
  permissions: RolePermissions;
}
