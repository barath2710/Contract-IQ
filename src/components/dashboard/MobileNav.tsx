import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Upload, FolderOpen, FileStack, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { icon: LayoutDashboard, label: "Home", path: "/dashboard" },
  { icon: Upload, label: "Upload", path: "/dashboard/upload" },
  { icon: FolderOpen, label: "Contracts", path: "/dashboard/contracts" },
  { icon: FileStack, label: "Templates", path: "/dashboard/templates" },
  { icon: Settings, label: "Settings", path: "/dashboard/settings" },
];

const MobileNav = () => {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border md:hidden">
      <div className="flex items-center justify-around h-16">
        {items.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors min-w-[3rem]",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileNav;
