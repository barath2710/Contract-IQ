import { useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { differenceInDays, parseISO, isValid } from "date-fns";

export interface ContractReminder {
    id: string;
    name: string;
    client: string | null;
    end_date: string;
    daysUntilExpiry: number;
    auto_renew: boolean;
    urgency: "expired" | "critical" | "warning" | "upcoming";
}

export function useContractReminders() {
    const { user } = useAuth();
    const { toast } = useToast();

    const checkReminders = useCallback(async (): Promise<ContractReminder[]> => {
        if (!user) return [];
        const { data, error } = await supabase
            .from("contracts")
            .select("id, name, client, status")
            .eq("user_id", user.id)
            .eq("status", "completed");

        if (error) {
            console.error("Error fetching reminders:", error);
            return [];
        }

        const contracts = (data as any[]) || [];
        const today = new Date();
        const reminders: ContractReminder[] = [];

        contracts.forEach((contract) => {
            if (!contract.end_date) return;
            const endDate = parseISO(contract.end_date);
            if (!isValid(endDate)) return;

            const daysUntilExpiry = differenceInDays(endDate, today);
            const reminderThreshold = contract.reminder_days || 30;

            if (daysUntilExpiry <= reminderThreshold) {
                let urgency: ContractReminder["urgency"];
                if (daysUntilExpiry < 0) urgency = "expired";
                else if (daysUntilExpiry <= 7) urgency = "critical";
                else if (daysUntilExpiry <= 14) urgency = "warning";
                else urgency = "upcoming";

                reminders.push({
                    id: contract.id,
                    name: contract.name,
                    client: contract.client,
                    end_date: contract.end_date,
                    daysUntilExpiry,
                    auto_renew: contract.auto_renew || false,
                    urgency
                });
            }
        });

        reminders.sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry);
        return reminders;
    }, [user]);

    const showReminderToasts = useCallback(async () => {
        const reminders = await checkReminders();
        reminders.forEach((r) => {
            if (r.urgency === "expired") {
                toast({
                    title: "Contract Expired",
                    description: `"${r.name}" expired ${Math.abs(r.daysUntilExpiry)} day(s) ago.`,
                    variant: "destructive",
                });
            } else if (r.urgency === "critical") {
                toast({
                    title: "Contract Expires Soon",
                    description: `"${r.name}" expires in ${r.daysUntilExpiry} day(s)!`,
                    variant: "destructive",
                });
            } else if (r.urgency === "warning") {
                toast({
                    title: "Contract Expiring",
                    description: `"${r.name}" expires in ${r.daysUntilExpiry} days.`,
                });
            }
        });
        return reminders;
    }, [checkReminders, toast]);

    useEffect(() => {
        if (user) {
            const timer = setTimeout(() => { showReminderToasts(); }, 2000);
            return () => clearTimeout(timer);
        }
    }, [user, showReminderToasts]);

    return { checkReminders, showReminderToasts };
}
