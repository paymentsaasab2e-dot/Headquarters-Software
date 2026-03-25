import { ApiKey } from "@/lib/types/settings/api-key";

export const apiKeysData: ApiKey[] = [
  {
    id: "1",
    keyName: "Production API",
    keyPrefix: "sk_live_xxxxxxxxxxxx",
    permissions: ["read", "write", "billing"],
    createdAt: "2026-01-15T10:00:00Z",
    status: "active",
  },
  {
    id: "2",
    keyName: "Development API",
    keyPrefix: "sk_test_yyyyyyyyyyyy",
    permissions: ["read", "write"],
    createdAt: "2026-02-20T14:30:00Z",
    status: "active",
  },
  {
    id: "3",
    keyName: "Legacy Integration",
    keyPrefix: "sk_live_zzzzzzzzzzzz",
    permissions: ["read"],
    createdAt: "2025-11-01T09:00:00Z",
    status: "revoked",
  },
];
