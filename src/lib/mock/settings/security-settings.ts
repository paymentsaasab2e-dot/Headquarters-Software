import { SecuritySettings } from "@/lib/types/settings/security-settings";

export const securitySettingsData: SecuritySettings = {
  require2FAForAdmins: true,
  passwordMinimumLength: 12,
  sessionTimeoutMinutes: 30,
  ipWhitelist: "192.168.1.0/24\n10.0.0.1",
};
