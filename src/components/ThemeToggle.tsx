import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

interface ThemeToggleProps {
  collapsed?: boolean;
  variant?: "ghost" | "outline" | "default";
  size?: "default" | "sm" | "lg" | "icon";
}

const ThemeToggle = ({ collapsed = false, variant = "ghost", size = "icon" }: ThemeToggleProps) => {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Prevent hydration mismatch
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const isDark = theme === "dark";

  return (
    <Button
      variant={variant}
      size={collapsed ? "icon" : size}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="relative overflow-hidden transition-all duration-300"
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      id="theme-toggle"
    >
      <div className="relative w-5 h-5">
        <Sun
          className={`w-5 h-5 absolute inset-0 transition-all duration-300 ${
            isDark ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"
          }`}
        />
        <Moon
          className={`w-5 h-5 absolute inset-0 transition-all duration-300 ${
            isDark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"
          }`}
        />
      </div>
      {!collapsed && size !== "icon" && (
        <span className="ml-2 font-medium text-sm">
          {isDark ? "Dark Mode" : "Light Mode"}
        </span>
      )}
    </Button>
  );
};

export default ThemeToggle;
