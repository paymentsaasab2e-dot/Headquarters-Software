export interface SecuritySettings {
  require2FAForAdmins: boolean;
  passwordMinimumLength: number;
  sessionTimeoutMinutes: number;
  ipWhitelist: string;
}
