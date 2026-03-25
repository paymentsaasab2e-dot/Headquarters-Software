export type ApiKeyStatus = "active" | "revoked";

export interface ApiKey {
  id: string;
  keyName: string;
  keyPrefix: string;
  permissions: string[];
  createdAt: string;
  status: ApiKeyStatus;
}
