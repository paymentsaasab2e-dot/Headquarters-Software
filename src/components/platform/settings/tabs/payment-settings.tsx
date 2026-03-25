"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PaymentSettings, PaymentGatewayProvider } from "@/lib/types/settings/payment-settings";
import { paymentSettingsData } from "@/lib/mock/settings/payment-settings";

const GATEWAY_OPTIONS: { value: PaymentGatewayProvider; label: string }[] = [
  { value: "stripe", label: "Stripe" },
  { value: "razorpay", label: "Razorpay" },
  { value: "manual", label: "Manual" },
];

export function PaymentSettingsTab() {
  const [settings, setSettings] = useState<PaymentSettings>(paymentSettingsData);

  const handleSave = () => {
    toast.success("Payment settings saved successfully.");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment Settings</CardTitle>
        <CardDescription>Configure payment gateway and API keys.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label>Gateway Provider</Label>
          <Select
            value={settings.gatewayProvider}
            onValueChange={(value: PaymentGatewayProvider | null) =>
              setSettings({ ...settings, gatewayProvider: value ?? settings.gatewayProvider })
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Select provider" />
            </SelectTrigger>
            <SelectContent>
              {GATEWAY_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="publicKey">Public Key</Label>
          <Input
            id="publicKey"
            value={settings.publicKey}
            onChange={(e) => setSettings({ ...settings, publicKey: e.target.value })}
            placeholder="pk_live_..."
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="secretKey">Secret Key</Label>
          <Input
            id="secretKey"
            type="password"
            value={settings.secretKey}
            onChange={(e) => setSettings({ ...settings, secretKey: e.target.value })}
            placeholder="sk_live_..."
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="webhookUrl">Webhook URL</Label>
          <Input
            id="webhookUrl"
            value={settings.webhookUrl}
            onChange={(e) => setSettings({ ...settings, webhookUrl: e.target.value })}
            placeholder="https://app.saasa.app/api/webhooks/..."
          />
        </div>
        <div className="flex items-center justify-between rounded-lg border p-4">
          <div>
            <Label className="text-base font-medium">Test Mode</Label>
            <p className="text-sm text-muted-foreground">Use test keys for development.</p>
          </div>
          <Switch
            checked={settings.testMode}
            onCheckedChange={(checked) =>
              setSettings({ ...settings, testMode: checked })
            }
          />
        </div>
        <div className="pt-4">
          <Button onClick={handleSave}>Save</Button>
        </div>
      </CardContent>
    </Card>
  );
}
