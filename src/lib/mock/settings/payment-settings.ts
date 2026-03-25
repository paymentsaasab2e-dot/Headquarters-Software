import { PaymentSettings } from "@/lib/types/settings/payment-settings";

export const paymentSettingsData: PaymentSettings = {
  gatewayProvider: "stripe",
  publicKey: "pk_live_xxxxxxxxxxxxxxxxxxxxxxxx",
  secretKey: "",
  webhookUrl: "https://app.saasa.app/api/webhooks/stripe",
  testMode: false,
};
