
'use client'

import { Progress } from "@/components/ui/progress";

export const SubscriptionMetrics = ({ usersUsed, usersLimit }: { usersUsed: number, usersLimit: number }) => {
    const seatsUsedPercentage = (usersUsed / usersLimit) * 100;

    return (
        <div className="space-y-4">
            <div>
                <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium">Seats Used</span>
                    <span className="text-sm text-muted-foreground">{usersUsed} / {usersLimit}</span>
                </div>
                <Progress value={seatsUsedPercentage} />
            </div>
            <div>
                <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium">Storage Usage</span>
                    <span className="text-sm text-muted-foreground">150 GB / 500 GB</span>
                </div>
                <Progress value={30} />
            </div>
            <div>
                <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium">API Usage</span>
                    <span className="text-sm text-muted-foreground">75,000 / 100,000</span>
                </div>
                <Progress value={75} />
            </div>
        </div>
    );
};
