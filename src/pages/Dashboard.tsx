import { Outlet } from "react-router-dom";
import Sidebar from "@/components/dashboard/Sidebar";
import MobileNav from "@/components/dashboard/MobileNav";
import OnboardingFlow from "@/components/dashboard/OnboardingFlow";
import { useContractReminders } from "@/hooks/useContractReminders";

const Dashboard = () => {
  useContractReminders();

  return (
    <div className="flex h-screen bg-background">
      <div className="hidden md:block">
        <Sidebar />
      </div>
      <div className="flex-1 flex flex-col overflow-hidden pb-16 md:pb-0">
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
      <MobileNav />
      <OnboardingFlow />
    </div>
  );
};

export default Dashboard;
