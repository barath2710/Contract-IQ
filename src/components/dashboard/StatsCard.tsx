import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string | number;
  description?: string;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  icon: any;
  iconColor?: string;
  className?: string;
}

const StatsCard = ({ title, value, description, change, changeType = "neutral", icon: Icon, iconColor = "primary", className }: StatsCardProps) => {
  return (
    <div className={cn("bg-card rounded-xl border border-border p-6 hover:shadow-card transition-shadow", className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground mb-1">{title}</p>
          <p className="font-display text-3xl font-bold">{value}</p>
          {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
          {change && (
            <p className={cn(
              "text-sm mt-2 font-medium",
              changeType === "positive" && "text-success",
              changeType === "negative" && "text-destructive",
              changeType === "neutral" && "text-muted-foreground"
            )}>
              {change}
            </p>
          )}
        </div>
        <div className={cn(
          "w-12 h-12 rounded-xl flex items-center justify-center",
          iconColor === "primary" && "bg-primary/10",
          iconColor === "success" && "bg-success/10",
          iconColor === "warning" && "bg-warning/10",
          iconColor === "info" && "bg-info/10",
          iconColor === "accent" && "bg-accent/10"
        )}>
          <Icon className={cn(
            "w-6 h-6",
            iconColor === "primary" && "text-primary",
            iconColor === "success" && "text-success",
            iconColor === "warning" && "text-warning",
            iconColor === "info" && "text-info",
            iconColor === "accent" && "text-accent"
          )} />
        </div>
      </div>
    </div>
  );
};

export default StatsCard;
