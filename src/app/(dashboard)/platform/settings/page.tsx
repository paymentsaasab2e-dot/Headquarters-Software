"use client";

import { PageHeader } from "@/components/layout/page-header";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  GeneralSettingsTab,
  BrandingSettingsTab,
  EmailTemplatesTab,
  NotificationSettingsTab,
  PaymentSettingsTab,
  ApiKeysTab,
  SecuritySettingsTab,
} from "@/components/platform/settings";

export default function PlatformSettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Settings"
        description="Configure global platform settings, branding, notifications, payments, API keys, and security."
      />

      <Tabs defaultValue="general" className="space-y-6">
        <div className="border-b overflow-x-auto pb-px">
          <TabsList className="bg-transparent h-12 p-0 w-min min-w-max rounded-none border-0 flex flex-wrap gap-1">
            <TabsTrigger
              value="general"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-full px-4 text-sm font-medium"
            >
              General
            </TabsTrigger>
            <TabsTrigger
              value="branding"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-full px-4 text-sm font-medium"
            >
              Branding
            </TabsTrigger>
            <TabsTrigger
              value="email"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-full px-4 text-sm font-medium"
            >
              Email Templates
            </TabsTrigger>
            <TabsTrigger
              value="notifications"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-full px-4 text-sm font-medium"
            >
              Notifications
            </TabsTrigger>
            <TabsTrigger
              value="payments"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-full px-4 text-sm font-medium"
            >
              Payments
            </TabsTrigger>
            <TabsTrigger
              value="api-keys"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-full px-4 text-sm font-medium"
            >
              API Keys
            </TabsTrigger>
            <TabsTrigger
              value="security"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-full px-4 text-sm font-medium"
            >
              Security
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="general" className="mt-0 outline-none">
          <GeneralSettingsTab />
        </TabsContent>
        <TabsContent value="branding" className="mt-0 outline-none">
          <BrandingSettingsTab />
        </TabsContent>
        <TabsContent value="email" className="mt-0 outline-none">
          <EmailTemplatesTab />
        </TabsContent>
        <TabsContent value="notifications" className="mt-0 outline-none">
          <NotificationSettingsTab />
        </TabsContent>
        <TabsContent value="payments" className="mt-0 outline-none">
          <PaymentSettingsTab />
        </TabsContent>
        <TabsContent value="api-keys" className="mt-0 outline-none">
          <ApiKeysTab />
        </TabsContent>
        <TabsContent value="security" className="mt-0 outline-none">
          <SecuritySettingsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
