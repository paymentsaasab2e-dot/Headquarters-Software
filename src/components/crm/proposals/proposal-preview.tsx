
'use client'

import { Proposal } from "@/lib/types/proposal";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const ProposalPreview = ({ proposal, isOpen, onClose }: { proposal: Proposal | null, isOpen: boolean, onClose: () => void }) => {
    if (!proposal) return null;

    return (
        <Sheet open={isOpen} onOpenChange={onClose}>
            <SheetContent className="sm:max-w-3xl">
                <SheetHeader>
                    <SheetTitle>Proposal Preview</SheetTitle>
                    <SheetDescription>This is a preview of the proposal that will be sent to the customer.</SheetDescription>
                </SheetHeader>
                <div className="py-6 space-y-6">
                    <div className="flex justify-between items-center">
                        <div>
                            <h3 className="text-lg font-semibold">SAASA B2E</h3>
                            <p className="text-muted-foreground">123 SaaS Street, Cloud City, 12345</p>
                        </div>
                        <h2 className="text-2xl font-bold text-primary">PROPOSAL</h2>
                    </div>
                    <Separator />
                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <h4 className="font-semibold">To:</h4>
                            <p>{proposal.companyName}</p>
                        </div>
                        <div className="text-right">
                            <p><strong>Proposal #:</strong> {proposal.proposalNumber}</p>
                            <p><strong>Date:</strong> {new Date(proposal.createdAt).toLocaleDateString()}</p>
                            <p><strong>Valid Until:</strong> {new Date(proposal.validUntil).toLocaleDateString()}</p>
                        </div>
                    </div>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Description</TableHead>
                                <TableHead className="text-right">Amount</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            <TableRow>
                                <TableCell>
                                    <p className="font-semibold">{proposal.plan} Plan</p>
                                    <p className="text-sm text-muted-foreground">Billed {proposal.billingCycle.toLowerCase()}</p>
                                </TableCell>
                                <TableCell className="text-right">${proposal.amount.toLocaleString()}</TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell>Modules: {proposal.modules.join(", ")}</TableCell>
                                <TableCell></TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell>Users: {proposal.usersCount}</TableCell>
                                <TableCell></TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell>Discount</TableCell>
                                <TableCell className="text-right">-${proposal.discount.toLocaleString()}</TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell>Tax</TableCell>
                                <TableCell className="text-right">${proposal.tax.toLocaleString()}</TableCell>
                            </TableRow>
                            <TableRow className="font-bold">
                                <TableCell>Total</TableCell>
                                <TableCell className="text-right">${proposal.total.toLocaleString()}</TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                    <div>
                        <h4 className="font-semibold">Terms & Conditions</h4>
                        <p className="text-xs text-muted-foreground mt-2">This proposal is valid for 30 days. Prices are in USD. By signing this proposal, you agree to our terms of service.</p>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
};
