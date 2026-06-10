import { useEffect, useState, useCallback } from "react";
import {
    Bell, Calendar, AlertTriangle, Clock,
    CheckCircle, RefreshCw, ExternalLink,
    ChevronRight, Timer
} from "lucide-react";
import { useContractReminders, ContractReminder } from "@/hooks/useContractReminders";
import { format, parseISO } from "date-fns";
import { Link } from "react-router-dom";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

const RemindersPanel = () => {
    const { checkReminders } = useContractReminders();
    const [reminders, setReminders] = useState<ContractReminder[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const fetchReminders = useCallback(async () => {
        setIsLoading(true);
        const data = await checkReminders();
        setReminders(data);
        setIsLoading(false);
    }, [checkReminders]);

    useEffect(() => {
        fetchReminders();
    }, [fetchReminders]);

    const getUrgencyStyles = (urgency: ContractReminder["urgency"]) => {
        switch (urgency) {
            case "expired":
                return {
                    bg: "bg-red-500/10",
                    text: "text-red-600",
                    border: "border-red-200",
                    icon: <AlertTriangle className="h-4 w-4 text-red-600" />,
                    label: "EXPIRED",
                    badge: "bg-red-100 text-red-700"
                };
            case "critical":
                return {
                    bg: "bg-orange-500/10",
                    text: "text-orange-600",
                    border: "border-orange-200",
                    icon: <AlertTriangle className="h-4 w-4 text-orange-600" />,
                    label: "CRITICAL",
                    badge: "bg-orange-100 text-orange-700"
                };
            case "warning":
                return {
                    bg: "bg-amber-500/10",
                    text: "text-amber-600",
                    border: "border-amber-200",
                    icon: <Clock className="h-4 w-4 text-amber-600" />,
                    label: "EXPIRING",
                    badge: "bg-amber-100 text-amber-700"
                };
            default:
                return {
                    bg: "bg-blue-500/10",
                    text: "text-blue-600",
                    border: "border-blue-200",
                    icon: <Calendar className="h-4 w-4 text-blue-600" />,
                    label: "UPCOMING",
                    badge: "bg-blue-100 text-blue-700"
                };
        }
    };

    const criticalCount = reminders.filter(r => r.urgency === "expired" || r.urgency === "critical").length;
    const warningCount = reminders.filter(r => r.urgency === "warning").length;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative h-9 w-9 rounded-full bg-muted/30 hover:bg-muted/50 transition-all duration-200">
                    <Bell className="h-5 w-5 text-muted-foreground" />
                    {reminders.length > 0 && (
                        <span className={cn(
                            "absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full flex items-center justify-center text-[10px] font-bold text-white border-2 border-card animate-in zoom-in",
                            criticalCount > 0 ? "bg-red-500" : "bg-amber-500"
                        )}>
                            {reminders.length}
                        </span>
                    )}
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent className="w-80 p-0" align="end">
                <div className="flex items-center justify-between p-4 border-b">
                    <DropdownMenuLabel className="font-display font-semibold text-base py-0">
                        Reminders
                    </DropdownMenuLabel>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-full"
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            fetchReminders();
                        }}
                    >
                        <RefreshCw className={cn("h-4 w-4 text-muted-foreground", isLoading && "animate-spin")} />
                    </Button>
                </div>

                <ScrollArea className="h-80">
                    {reminders.length > 0 ? (
                        <div className="py-2 px-1">
                            {reminders.map((reminder) => {
                                const styles = getUrgencyStyles(reminder.urgency);
                                return (
                                    <DropdownMenuItem key={reminder.id} asChild className="p-0 focus:bg-transparent">
                                        <Link
                                            to={`/dashboard/contracts/${reminder.id}`}
                                            className="flex flex-col gap-2 p-3 my-1 rounded-xl border border-transparent hover:border-border hover:bg-muted/30 transition-all mx-2"
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="flex items-start gap-2">
                                                    <div className={cn("p-2 rounded-lg", styles.bg)}>
                                                        {styles.icon}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <h4 className="font-semibold text-sm truncate leading-tight">{reminder.name}</h4>
                                                        <p className="text-xs text-muted-foreground truncate">{reminder.client || "No client"}</p>
                                                    </div>
                                                </div>
                                                <Badge variant="outline" className={cn("text-[10px] h-5 border-none", styles.badge)}>
                                                    {styles.label}
                                                </Badge>
                                            </div>

                                            <div className="flex items-center justify-between mt-1 pt-2 border-t border-border/50">
                                                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                                    <Timer className="h-3 w-3" />
                                                    <span>
                                                        {reminder.daysUntilExpiry < 0
                                                            ? `${Math.abs(reminder.daysUntilExpiry)}d overdue`
                                                            : reminder.daysUntilExpiry === 0
                                                                ? "Expires today!"
                                                                : `${reminder.daysUntilExpiry}d left`}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-1 text-[10px] font-medium text-primary">
                                                    View details <ChevronRight className="h-3 w-3" />
                                                </div>
                                            </div>
                                        </Link>
                                    </DropdownMenuItem>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-48 px-10 text-center animate-in fade-in slide-in-from-bottom-2">
                            <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center mb-3">
                                <CheckCircle className="h-6 w-6 text-green-500 shadow-sm" />
                            </div>
                            <p className="font-semibold text-sm">All caught up!</p>
                            <p className="text-xs text-muted-foreground mt-1">
                                No contracts are currently expiring or overdue.
                            </p>
                        </div>
                    )}
                </ScrollArea>

                <DropdownMenuSeparator />

                <div className="p-2">
                    <Link to="/dashboard/contracts" className="block w-full">
                        <Button variant="ghost" className="w-full text-xs h-9 text-muted-foreground justify-center gap-2">
                            View All Contracts <ExternalLink className="h-3 w-3" />
                        </Button>
                    </Link>
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
};

export default RemindersPanel;
