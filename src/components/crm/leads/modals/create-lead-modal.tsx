"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

const formSchema = z.object({
    leadName: z.string().min(2, "Name must be at least 2 characters"),
    companyName: z.string().min(2, "Company name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    phone: z.string().optional(),
    industry: z.string().min(1, "Please select an industry"),
    country: z.string().min(1, "Please state a country"),
    expectedUsers: z.string().min(1, "Must have at least 1 expected user"),
    interestedModules: z.array(z.string()).min(1, "Select at least one module"),
    leadSource: z.string().min(1, "Please assign a lead source"),
    owner: z.string().min(1, "Please assign an owner"),
    dealValue: z.string().min(1, "Deal value must be non-negative"),
    notes: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

const AVAILABLE_MODULES = [
    "Recruitment",
    "Employee Management",
    "Payroll",
    "Performance",
    "Time & Attendance"
];

const INDUSTRIES = [
    "Healthcare",
    "Manufacturing",
    "IT Services",
    "Education",
    "Retail",
    "Finance",
    "Media",
    "Other"
];

interface CreateLeadModalProps {
    trigger?: React.ReactNode;
    onSuccess?: (data: FormValues) => void;
}

export function CreateLeadModal({ trigger, onSuccess }: CreateLeadModalProps) {
    const [open, setOpen] = useState(false);

    const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting }, reset } = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            interestedModules: [],
        }
    });

    const interestedModules = watch("interestedModules");

    const toggleModule = (module: string) => {
        const current = interestedModules || [];
        if (current.includes(module)) {
            setValue("interestedModules", current.filter(m => m !== module), { shouldValidate: true });
        } else {
            setValue("interestedModules", [...current, module], { shouldValidate: true });
        }
    };

    const onSubmit = (data: FormValues) => {
        const parsedData = {
            ...data,
            expectedUsers: parseInt(data.expectedUsers, 10) || 0,
            dealValue: parseInt(data.dealValue, 10) || 0,
        };
        console.log("New Lead Data:", parsedData);
        onSuccess?.(parsedData as any);
        setOpen(false);
        reset();
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger>
                {trigger || <Button>Add New Lead</Button>}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Create New Lead</DialogTitle>
                    <DialogDescription>
                        Enter the details of the prospective client below to add them to your CRM.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Lead & Company */}
                        <div className="space-y-2">
                            <Label htmlFor="leadName">Contact Name *</Label>
                            <Input id="leadName" placeholder="e.g. John Doe" {...register("leadName")} />
                            {errors.leadName && <p className="text-xs text-destructive">{errors.leadName.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="companyName">Company Name *</Label>
                            <Input id="companyName" placeholder="e.g. Acme Corp" {...register("companyName")} />
                            {errors.companyName && <p className="text-xs text-destructive">{errors.companyName.message}</p>}
                        </div>

                        {/* Contact Info */}
                        <div className="space-y-2">
                            <Label htmlFor="email">Email *</Label>
                            <Input id="email" type="email" placeholder="john@example.com" {...register("email")} />
                            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="phone">Phone</Label>
                            <Input id="phone" placeholder="+1 (555) 000-0000" {...register("phone")} />
                        </div>

                        {/* Firmographics */}
                        <div className="space-y-2">
                            <Label htmlFor="industry">Industry *</Label>
                            <Select onValueChange={(val: string | null) => { if (val) setValue("industry", val, { shouldValidate: true }) }}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select industry" />
                                </SelectTrigger>
                                <SelectContent>
                                    {INDUSTRIES.map(ind => (
                                        <SelectItem key={ind} value={ind}>{ind}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.industry && <p className="text-xs text-destructive">{errors.industry.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="country">Country *</Label>
                            <Input id="country" placeholder="e.g. United States" {...register("country")} />
                            {errors.country && <p className="text-xs text-destructive">{errors.country.message}</p>}
                        </div>

                        {/* Deal Details */}
                        <div className="space-y-2">
                            <Label htmlFor="expectedUsers">Expected Users *</Label>
                            <Input id="expectedUsers" type="number" placeholder="100" {...register("expectedUsers")} />
                            {errors.expectedUsers && <p className="text-xs text-destructive">{errors.expectedUsers.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="dealValue">Estimated Deal Value ($) *</Label>
                            <Input id="dealValue" type="number" placeholder="5000" {...register("dealValue")} />
                            {errors.dealValue && <p className="text-xs text-destructive">{errors.dealValue.message}</p>}
                        </div>

                        {/* Ownership */}
                        <div className="space-y-2">
                            <Label htmlFor="owner">Lead Owner *</Label>
                            <Input id="owner" placeholder="e.g. Jane Admin" {...register("owner")} />
                            {errors.owner && <p className="text-xs text-destructive">{errors.owner.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="leadSource">Lead Source *</Label>
                            <Select onValueChange={(val: string | null) => { if (val) setValue("leadSource", val, { shouldValidate: true }) }}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select source" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Website Form">Website Form</SelectItem>
                                    <SelectItem value="Inbound Email">Inbound Email</SelectItem>
                                    <SelectItem value="Conference">Conference</SelectItem>
                                    <SelectItem value="Referral">Referral</SelectItem>
                                    <SelectItem value="Direct Outreach">Direct Outreach</SelectItem>
                                </SelectContent>
                            </Select>
                            {errors.leadSource && <p className="text-xs text-destructive">{errors.leadSource.message}</p>}
                        </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t">
                        <Label>Interested Modules (Select one or more) *</Label>
                        <div className="grid grid-cols-2 gap-2 mt-2">
                            {AVAILABLE_MODULES.map(module => (
                                <div key={module} className="flex items-center space-x-2">
                                    <Checkbox
                                        id={`module-${module}`}
                                        checked={(interestedModules || []).includes(module)}
                                        onCheckedChange={() => toggleModule(module)}
                                    />
                                    <Label htmlFor={`module-${module}`} className="font-normal cursor-pointer">{module}</Label>
                                </div>
                            ))}
                        </div>
                        {errors.interestedModules && <p className="text-xs text-destructive">{errors.interestedModules.message}</p>}
                    </div>

                    <div className="space-y-2 pt-2 border-t">
                        <Label htmlFor="notes">Initial Notes</Label>
                        <Textarea id="notes" placeholder="Any context or background information..." {...register("notes")} className="h-20 resize-none" />
                    </div>

                    <DialogFooter className="pt-4">
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? "Saving..." : "Create Lead"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
