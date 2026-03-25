import { Badge } from "@/components/ui/badge";

interface LeadScoreBadgeProps {
  dealValue: number;
  expectedUsers: number;
}

export function LeadScoreBadge({ dealValue, expectedUsers }: LeadScoreBadgeProps) {
  // Mock logic: 
  // High deal value (>50k) or users (>200) -> Hot
  // Medium deal value (>10k) or users (>50) -> Warm
  // Low deal value -> Cold
  
  let score: "HOT" | "WARM" | "COLD" = "COLD";
  
  if (dealValue >= 50000 || expectedUsers >= 200) {
    score = "HOT";
  } else if (dealValue >= 10000 || expectedUsers >= 50) {
    score = "WARM";
  }

  const variants = {
    HOT: "destructive", // Red
    WARM: "default",    // Using default/primary (approx yellow/brand)
    COLD: "secondary",  // Gray/Greenish 
  } as const;

  return (
    <Badge variant={variants[score]}>
      {score.charAt(0) + score.slice(1).toLowerCase()}
    </Badge>
  );
}
