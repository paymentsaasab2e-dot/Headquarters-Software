
'use client'

import { useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { proposalsData } from "@/lib/mock/proposals-data";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProposalPreview } from "@/components/crm/proposals/proposal-preview";
import { ConvertToSubscriptionModal } from "@/components/crm/proposals/convert-to-subscription-modal";

export default function ProposalDetailPage({ params }: { params: { id: string } }) {
    const [isPreviewOpen, setPreviewOpen] = useState(false);
    const [isConvertModalOpen, setConvertModalOpen] = useState(false);
    const proposal = proposalsData.find((p) => p.id === params.id);

    if (!proposal) {
        notFound();
    }

    return (
        <div className="space-y-6">
            <PageHeader
                title={`Proposal #${proposal.proposalNumber}`}
                description={`For ${proposal.companyName}`}
                action={
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={() => setPreviewOpen(true)}>Preview</Button>
                        <Button onClick={() => setConvertModalOpen(true)}>Convert to Subscription</Button>
                    </div>
                }
            />
            <Card>
                <CardHeader>
                    <CardTitle>Proposal Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                        <div>
                            <h3 className="font-semibold">Company Information</h3>
                            <p>{proposal.companyName}</p>
                        </div>
                        <div>
                            <h3 className="font-semibold">Plan Details</h3>
                            <p>{proposal.plan}</p>
                        </div>
                        <div>
                            <h3 className="font-semibold">Modules Included</h3>
                            <div className="flex flex-wrap gap-2">
                                {proposal.modules.map(m => <Badge key={m} variant="secondary">{m}</Badge>)}
                            </div>
                        </div>
                        <div>
                            <h3 className="font-semibold">User Count</h3>
                            <p>{proposal.usersCount}</p>
                        </div>
                    </div>
                    <Separator />
                    <div>
                        <h3 className="font-semibold">Pricing Breakdown</h3>
                        <div className="space-y-2 mt-2">
                            <div className="flex justify-between">
                                <span>Amount</span>
                                <span>${proposal.amount.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Discount</span>
                                <span>-${proposal.discount.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Tax</span>
                                <span>${proposal.tax.toLocaleString()}</span>
                            </div>
                            <Separator />
                            <div className="flex justify-between font-semibold">
                                <span>Total</span>
                                <span>${proposal.total.toLocaleString()}</span>
                            </div>
                        </div>
                    </div>
                    <Separator />
                    <div>
                        <h3 className="font-semibold">Status</h3>
                        <Badge>{proposal.status}</Badge>
                    </div>
                    <div>
                        <h3 className="font-semibold">Notes</h3>
                        <p className="text-muted-foreground">No notes provided.</p>
                    </div>
                </CardContent>
            </Card>
            <ProposalPreview proposal={proposal} isOpen={isPreviewOpen} onClose={() => setPreviewOpen(false)} />
            <ConvertToSubscriptionModal proposal={proposal} isOpen={isConvertModalOpen} onClose={() => setConvertModalOpen(false)} />
        </div>
    );
}
