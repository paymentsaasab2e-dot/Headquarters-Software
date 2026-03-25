import { Phone, Mail, Users, Presentation, StickyNote } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export type ActivityType = "call" | "email" | "meeting" | "demo" | "note";

export interface ActivityItem {
    id: string;
    type: ActivityType;
    title: string;
    description: string;
    timestamp: string;
    ownerName: string;
}

interface LeadActivityTimelineProps {
    activities: ActivityItem[];
}

export function LeadActivityTimeline({ activities }: LeadActivityTimelineProps) {
    const getIcon = (type: ActivityType) => {
        switch (type) {
            case "call": return <Phone className="h-4 w-4" />;
            case "email": return <Mail className="h-4 w-4" />;
            case "meeting": return <Users className="h-4 w-4" />;
            case "demo": return <Presentation className="h-4 w-4" />;
            case "note": return <StickyNote className="h-4 w-4" />;
        }
    };

    const getColor = (type: ActivityType) => {
        switch (type) {
            case "call": return "bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400";
            case "email": return "bg-purple-100 text-purple-600 dark:bg-purple-900/40 dark:text-purple-400";
            case "meeting": return "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400";
            case "demo": return "bg-orange-100 text-orange-600 dark:bg-orange-900/40 dark:text-orange-400";
            case "note": return "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400";
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-lg">Activity Timeline</CardTitle>
            </CardHeader>
            <CardContent>
                {activities.length === 0 ? (
                    <div className="text-center py-6 text-sm text-muted-foreground">
                        No activity recorded yet.
                    </div>
                ) : (
                    <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
                        {activities.map((activity, index) => (
                            <div key={activity.id} className="relative flex items-start gap-4">
                                <div className={`z-10 flex items-center justify-center w-10 h-10 rounded-full border-4 border-card shrink-0 shadow-sm ${getColor(activity.type)}`}>
                                    {getIcon(activity.type)}
                                </div>
                                <div className="flex-1 space-y-1 pt-1.5 border border-border p-4 rounded-lg bg-muted/20">
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-sm font-semibold">{activity.title}</h4>
                                        <span className="text-xs text-muted-foreground">
                                            {new Date(activity.timestamp).toLocaleString(undefined, {
                                                month: "short", day: "numeric", hour: "numeric", minute: "numeric"
                                            })}
                                        </span>
                                    </div>
                                    <p className="text-sm text-muted-foreground">{activity.description}</p>
                                    <div className="text-xs text-muted-foreground/80 mt-2 font-medium">
                                        By {activity.ownerName}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
