import { Role, PermissionActions, RoleModule } from "@/lib/types/role";

const allTrue: PermissionActions = { view: true, create: true, edit: true, delete: true };
const readOnly: PermissionActions = { view: true, create: false, edit: false, delete: false };
const noDelete: PermissionActions = { view: true, create: true, edit: true, delete: false };

export const rolesData: Role[] = [
  {
    id: "1",
    name: "SUPER_ADMIN",
    description: "Unrestricted access across the entire platform. Cannot be deleted.",
    scope: "GLOBAL",
    isSystem: true,
    usersCount: 2,
    createdAt: "2024-01-01T10:00:00Z",
    status: "ACTIVE",
    permissions: {
      Dashboard: { ...allTrue },
      CRM: { ...allTrue },
      Companies: { ...allTrue },
      Billing: { ...allTrue },
      Platform: { ...allTrue },
      Support: { ...allTrue },
      Security: { ...allTrue }
    },
  },
  {
    id: "2",
    name: "SALES_ADMIN",
    description: "Manages sales pipeline, companies and views billing.",
    scope: "GLOBAL",
    isSystem: true,
    usersCount: 5,
    createdAt: "2024-02-15T11:00:00Z",
    status: "ACTIVE",
    permissions: {
        Dashboard: { ...readOnly },
        CRM: { ...allTrue },
        Companies: { ...noDelete },
        Billing: { ...readOnly }
    },
  },
  {
    id: "3",
    name: "SUPPORT_ADMIN",
    description: "Manages all tenant support tickets and viewing of company contexts.",
    scope: "GLOBAL",
    isSystem: true,
    usersCount: 12,
    createdAt: "2024-03-10T09:30:00Z",
    status: "ACTIVE",
    permissions: {
        Dashboard: { ...readOnly },
        Companies: { ...readOnly },
        Support: { ...allTrue }
    },
  },
  {
    id: "4",
    name: "COMPANY_ADMIN",
    description: "Tenant-level owner restricted to their own organizational boundaries.",
    scope: "COMPANY",
    isSystem: false,
    usersCount: 45,
    createdAt: "2024-04-01T14:15:00Z",
    status: "ACTIVE",
    permissions: {
        Dashboard: { ...allTrue },
        CRM: { ...allTrue },
        Billing: { ...readOnly },
        Support: { ...noDelete }
    },
  },
  {
    id: "5",
    name: "BILLING_SPECIALIST",
    description: "Handles invoicing, plans, and subscription lifecycle.",
    scope: "GLOBAL",
    isSystem: false,
    usersCount: 3,
    createdAt: "2024-05-20T08:45:00Z",
    status: "ACTIVE",
    permissions: {
        Dashboard: { ...readOnly },
        Companies: { ...readOnly },
        Billing: { ...allTrue }
    },
  },
];
