import { Search, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import NotificationsPanel from "./NotificationsPanel";
import RemindersPanel from "./RemindersPanel";
import GlobalSearch from "./GlobalSearch";
import ThemeToggle from "@/components/ThemeToggle";
import { useAuth } from "@/hooks/useAuth";

interface DashboardHeaderProps {
  title: string;
  subtitle?: string;
}

const DashboardHeader = ({ title, subtitle }: DashboardHeaderProps) => {
  const { user } = useAuth();

  const initials = user?.user_metadata?.full_name
    ? user.user_metadata.full_name
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
    : user?.email?.slice(0, 2).toUpperCase() || "U";

  return (
    <header className="h-16 bg-card border-b border-border flex items-center justify-between px-6">
      <div>
        <h1 className="font-display text-xl font-bold">{title}</h1>
        {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-4">
        <GlobalSearch />

        <Link to="/dashboard/upload">
          <Button size="sm">
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Upload</span>
          </Button>
        </Link>

        <ThemeToggle />
        <RemindersPanel />
        <NotificationsPanel />

        <div className="w-9 h-9 rounded-full bg-gradient-hero flex items-center justify-center text-primary-foreground font-semibold text-sm">
          {initials}
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;
