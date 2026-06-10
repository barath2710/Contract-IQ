import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  FileText, LayoutDashboard, Upload, FolderOpen, FileStack, 
  Settings, HelpCircle, LogOut, ChevronLeft, GitCompare, Sparkles
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useContracts } from "@/hooks/useContracts";

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
  { icon: Upload, label: "Upload Contract", path: "/dashboard/upload" },
  { icon: FolderOpen, label: "My Contracts", path: "/dashboard/contracts" },
  { icon: GitCompare, label: "Compare", path: "/dashboard/compare" },
  { icon: FileStack, label: "Templates", path: "/dashboard/templates" },
];

const bottomMenuItems = [
  { icon: Settings, label: "Settings", path: "/dashboard/settings" },
  { icon: HelpCircle, label: "Help & Support", path: "/dashboard/help" },
];

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const { signOut } = useAuth();
  const { toast } = useToast();
  const { contracts } = useContracts();

  const handleLogout = async () => {
    await signOut();
    toast({ title: "Logged out successfully" });
    navigate("/");
  };

  return (
    <aside className={cn("h-screen bg-card border-r border-border flex flex-col transition-all duration-300", collapsed ? "w-20" : "w-64")}>
      <div className="h-16 flex items-center justify-between px-4 border-b border-border">
        <Link to="/dashboard" className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-hero flex items-center justify-center shadow-md flex-shrink-0">
            <FileText className="w-5 h-5 text-primary-foreground" />
          </div>
          {!collapsed && <span className="font-display text-lg font-bold">Contract<span className="text-gradient">IQ</span></span>}
        </Link>
        <button onClick={() => setCollapsed(!collapsed)} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
          <ChevronLeft className={cn("w-5 h-5 transition-transform", collapsed && "rotate-180")} />
        </button>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link key={item.path} to={item.path} className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
              isActive ? "bg-primary text-primary-foreground shadow-md" : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}>
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span className="font-medium text-sm flex-1">{item.label}</span>}
              {!collapsed && item.path === "/dashboard/contracts" && contracts.length > 0 && (
                <span className="text-xs px-1.5 py-0.5 rounded-full bg-primary/10 text-primary font-medium">{contracts.length}</span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border space-y-1">
        {/* AI Status */}
        {!collapsed && (
          <div className="mb-3 p-3 rounded-lg bg-gradient-to-r from-primary/5 to-accent/5 border border-primary/10">
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-xs font-semibold">AI Engine Active</span>
            </div>
            <p className="text-[10px] text-muted-foreground">Legal-BERT + Gemini AI</p>
            <p className="text-[10px] text-muted-foreground">Processing contracts 24/7</p>
          </div>
        )}
        {bottomMenuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link key={item.path} to={item.path} className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
              isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}>
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span className="font-medium text-sm">{item.label}</span>}
            </Link>
          );
        })}
        <button onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all duration-200 w-full">
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span className="font-medium text-sm">Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
