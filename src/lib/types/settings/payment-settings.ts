export type PaymentGatewayProvider = "stripe" | "razorpay" | "manual";

export interface PaymentSettings {
  gatewayProvider: PaymentGatewayProvider;
  publicKey: string;
  secretKey: string;
  webhookUrl: string;
  testMode: boolean;
}
