import { Badge } from "@/components/ui/badge";
import { Status } from "@/lib/types";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
    status: Status | string;
    className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
    const normalizedStatus = status.toLowerCase();

    const variants: Record<string, string> = {
        active: "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20",
        inactive: "bg-slate-500/10 text-slate-500 hover:bg-slate-500/20",
        pending: "bg-amber-500/10 text-amber-500 hover:bg-amber-500/20",
        invited: "bg-sky-500/10 text-sky-500 hover:bg-sky-500/20",
        trial: "bg-indigo-500/10 text-indigo-500 hover:bg-indigo-500/20",
        suspended: "bg-rose-500/10 text-rose-500 hover:bg-rose-500/20",
        past_due: "bg-amber-500/10 text-amber-600 hover:bg-amber-500/20",
        cancelled: "bg-rose-500/10 text-rose-500 hover:bg-rose-500/20",
        resolved: "bg-blue-500/10 text-blue-500 hover:bg-blue-500/20",
        open: "bg-indigo-500/10 text-indigo-500 hover:bg-indigo-500/20",
        closed: "bg-slate-500/10 text-slate-500 hover:bg-slate-500/20",
        paid: "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20",
        unpaid: "bg-amber-500/10 text-amber-500 hover:bg-amber-500/20",
        overdue: "bg-rose-500/10 text-rose-500 hover:bg-rose-500/20",
        void: "bg-slate-500/10 text-slate-500 hover:bg-slate-500/20",
        draft: "bg-slate-500/10 text-slate-500 hover:bg-slate-500/20",
        failed: "bg-rose-500/10 text-rose-500 hover:bg-rose-500/20",
        new: "bg-sky-500/10 text-sky-500 hover:bg-sky-500/20",
        contacted: "bg-blue-500/10 text-blue-500 hover:bg-blue-500/20",
        qualified: "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20",
        lost: "bg-rose-500/10 text-rose-500 hover:bg-rose-500/20",
        low: "bg-slate-500/10 text-slate-500 hover:bg-slate-500/20",
        medium: "bg-amber-500/10 text-amber-500 hover:bg-amber-500/20",
        high: "bg-orange-500/10 text-orange-500 hover:bg-orange-500/20",
        urgent: "bg-rose-500/10 text-rose-500 hover:bg-rose-500/20",
        in_progress: "bg-amber-500/10 text-amber-500 hover:bg-amber-500/20",
        paused: "bg-amber-500/10 text-amber-500 hover:bg-amber-500/20",
        scheduled: "bg-sky-500/10 text-sky-500 hover:bg-sky-500/20",
        completed: "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20",
        blocked: "bg-rose-500/10 text-rose-500 hover:bg-rose-500/20",
        review: "bg-indigo-500/10 text-indigo-500 hover:bg-indigo-500/20",
        healthy: "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20",
        watch: "bg-amber-500/10 text-amber-500 hover:bg-amber-500/20",
        critical: "bg-rose-500/10 text-rose-500 hover:bg-rose-500/20",
        at_risk: "bg-orange-500/10 text-orange-500 hover:bg-orange-500/20",
        connected: "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20",
        configured: "bg-indigo-500/10 text-indigo-500 hover:bg-indigo-500/20",
        degraded: "bg-amber-500/10 text-amber-500 hover:bg-amber-500/20",
        disabled: "bg-slate-500/10 text-slate-500 hover:bg-slate-500/20",
        queued: "bg-amber-500/10 text-amber-500 hover:bg-amber-500/20",
        processing: "bg-sky-500/10 text-sky-500 hover:bg-sky-500/20",
        sent: "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20",
    };

    const variantClassName =
        variants[normalizedStatus] || "bg-slate-500/10 text-slate-500";

    return (
        <Badge
            variant="outline"
            className={cn("border-0 font-medium capitalize", variantClassName, className)}
        >
            {status.replace(/[_-]/g, " ")}
        </Badge>
    );
}
