import { useState, useEffect } from "react";
import { FileText, AlertTriangle, CheckCircle, Clock, TrendingUp, ArrowRight, Loader2, Upload, Timer, Bell } from "lucide-react";
import StatsCard from "@/components/dashboard/StatsCard";
import ContractCard from "@/components/dashboard/ContractCard";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useContracts } from "@/hooks/useContracts";
import { useNotifications } from "@/hooks/useNotifications";
import { useProfile } from "@/hooks/useProfile";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DemoDataBanner from "@/components/dashboard/DemoDataBanner";
import { formatDistanceToNow } from "date-fns";
import { useContractReminders } from "@/hooks/useContractReminders";

const RISK_COLORS = { high: "hsl(0, 84%, 60%)", medium: "hsl(38, 92%, 50%)", low: "hsl(142, 71%, 45%)" };

const RiskGauge = ({ contracts }: { contracts: any[] }) => {
  const completed = contracts.filter((c: any) => c.status === "completed");
  const high = completed.filter((c: any) => c.risk_level === "high").length;
  const medium = completed.filter((c: any) => c.risk_level === "medium").length;
  const low = completed.filter((c: any) => c.risk_level === "low").length;
  const total = completed.length || 1;
  const score = Math.min(100, Math.round((high * 100 + medium * 50) / total));
  const getColor = (s: number) => s > 66 ? "#ef4444" : s > 33 ? "#f59e0b" : "#10b981";
  const getLabel = (s: number) => s > 66 ? "HIGH RISK" : s > 33 ? "MODERATE" : "LOW RISK";
  const r = 70, cx = 100, cy = 100;
  const polarToXY = (deg: number, radius: number) => ({
    x: cx + radius * Math.cos((deg * Math.PI) / 180),
    y: cy + radius * Math.sin((deg * Math.PI) / 180),
  });
  const angle = -135 + (score / 100) * 270;
  const bgStart = polarToXY(-135, r);
  const bgEnd = polarToXY(135, r);
  const start = polarToXY(-135, r);
  const end = polarToXY(-135 + (score / 100) * 270, r);
  const largeArc = (score / 100) * 270 > 180 ? 1 : 0;
  const color = getColor(score);
  const needleEnd = polarToXY(angle, r - 8);

  return (
    <div className="bg-card rounded-xl border border-border p-6">
      <h2 className="font-display text-lg font-semibold mb-4">Portfolio Risk Score</h2>
      <div className="flex flex-col items-center">
        <svg width="200" height="150" viewBox="0 0 200 160" className="overflow-visible">
          <path d={`M ${bgStart.x} ${bgStart.y} A ${r} ${r} 0 1 1 ${bgEnd.x} ${bgEnd.y}`} fill="none" stroke="hsl(var(--muted))" strokeWidth="12" strokeLinecap="round" />
          {score > 0 && (
            <path d={`M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`} fill="none" stroke={color} strokeWidth="12" strokeLinecap="round" className="transition-all duration-1000" />
          )}
          <text x="30" y="138" fontSize="8" fill="#10b981" fontWeight="600">LOW</text>
          <text x="88" y="32" fontSize="8" fill="#f59e0b" fontWeight="600" textAnchor="middle">MED</text>
          <text x="158" y="138" fontSize="8" fill="#ef4444" fontWeight="600">HIGH</text>
          <line x1={cx} y1={cy} x2={needleEnd.x} y2={needleEnd.y} stroke={color} strokeWidth="3" strokeLinecap="round" className="transition-all duration-1000" />
          <circle cx={cx} cy={cy} r="6" fill={color} />
          <circle cx={cx} cy={cy} r="3" fill="white" />
          <text x={cx} y={cy + 30} fontSize="28" fontWeight="bold" fill={color} textAnchor="middle">{score}</text>
          <text x={cx} y={cy + 44} fontSize="9" fill="hsl(var(--muted-foreground))" textAnchor="middle">RISK SCORE</text>
        </svg>
        <div className="mt-2 px-4 py-1.5 rounded-full text-xs font-bold" style={{ background: `${color}15`, color }}>{getLabel(score)}</div>
        <div className="mt-3 flex gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-risk-high inline-block" />High: {high}</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-risk-medium inline-block" />Med: {medium}</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-risk-low inline-block" />Low: {low}</span>
        </div>
      </div>
    </div>
  );
};

const DashboardHome = () => {
  const { contracts, isLoading } = useContracts();
  const { notifications } = useNotifications();
  const { profile } = useProfile();
  const { checkReminders } = useContractReminders();
  const [reminderCount, setReminderCount] = useState(0);
  const [demoLoaded, setDemoLoaded] = useState(false);

  useEffect(() => {
    checkReminders().then((r) => setReminderCount(r.length));
  }, [checkReminders]);

  const totalContracts = contracts.length;
  const completedContracts = contracts.filter(c => c.status === "completed");
  const highRisk = completedContracts.filter(c => c.risk_level === "high").length;
  const lowRisk = completedContracts.filter(c => c.risk_level === "low").length;
  const medRisk = completedContracts.filter(c => c.risk_level === "medium").length;
  const totalClauses = contracts.reduce((sum, c) => sum + (c.total_clauses || 0), 0);
  const recentContracts = contracts.slice(0, 4);
  const recentNotifications = notifications.slice(0, 5);

  const riskData = [
    { name: "High Risk", value: highRisk, color: RISK_COLORS.high },
    { name: "Medium Risk", value: medRisk, color: RISK_COLORS.medium },
    { name: "Low Risk", value: lowRisk, color: RISK_COLORS.low },
  ].filter(d => d.value > 0);

  return (
    <div className="animate-fade-in">
      <DashboardHeader title="Dashboard" subtitle={`Welcome back! You have ${totalContracts} contracts.`} />
      <div className="p-6 space-y-8">
        {!isLoading && contracts.length === 0 && (
          <DemoDataBanner onDemoLoaded={() => setDemoLoaded(true)} />
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard title="Total Contracts" value={totalContracts} change="All time" changeType="positive" icon={FileText} iconColor="primary" />
          <StatsCard title="Expiring Soon" value={reminderCount.toString()} change={reminderCount > 0 ? "Attention required" : "All current"} changeType={reminderCount > 0 ? "negative" : "positive"} icon={Bell} iconColor="warning" className={reminderCount > 0 ? "border-orange-200 bg-orange-50/50" : ""} />
          <StatsCard title="Total Clauses Found" value={totalClauses} change="Across all contracts" changeType="positive" icon={CheckCircle} iconColor="success" />
          <StatsCard title="Time Saved" value={`${(totalContracts * 3.5).toFixed(0)}h`} change={`₹${(totalContracts * 49500).toLocaleString()} saved`} changeType="positive" icon={Timer} iconColor="info" />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Risk Gauge */}
          <RiskGauge contracts={contracts} />

          {/* Risk Distribution Chart */}
          <div className="bg-card rounded-xl border border-border p-6">
            <h2 className="font-display text-lg font-semibold mb-4">Risk Distribution</h2>
            {riskData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={riskData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={4}>
                    {riskData.map((entry, idx) => <Cell key={idx} fill={entry.color} />)}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[220px] text-muted-foreground text-sm">No completed contracts yet</div>
            )}
          </div>

          {/* Recent Activity */}
          <div className="bg-card rounded-xl border border-border p-6">
            <h2 className="font-display text-lg font-semibold mb-4">Recent Activity</h2>
            {recentNotifications.length > 0 ? (
              <div className="space-y-3">
                {recentNotifications.map((n) => (
                  <div key={n.id} className="flex gap-3 text-sm">
                    <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${n.type === "warning" ? "bg-warning" : "bg-success"}`} />
                    <div>
                      <p className="line-clamp-2">{n.message}</p>
                      <p className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">No recent activity</p>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-card rounded-xl border border-border p-6">
          <h2 className="font-display text-lg font-semibold mb-4">Quick Actions</h2>
          <div className="grid md:grid-cols-2 gap-3">
            <Link to="/dashboard/upload" className="block">
              <Button variant="outline" className="w-full justify-start h-auto py-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mr-3"><Upload className="w-5 h-5 text-primary" /></div>
                <div className="text-left"><p className="font-medium">Upload New Contract</p><p className="text-xs text-muted-foreground">PDF, DOCX, or images</p></div>
              </Button>
            </Link>
            <Link to="/dashboard/templates" className="block">
              <Button variant="outline" className="w-full justify-start h-auto py-4">
                <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center mr-3"><TrendingUp className="w-5 h-5 text-accent" /></div>
                <div className="text-left"><p className="font-medium">Compare to Template</p><p className="text-xs text-muted-foreground">Check for deviations</p></div>
              </Button>
            </Link>
          </div>
        </div>

        {/* Recent Contracts */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold">Recent Contracts</h2>
            <Link to="/dashboard/contracts" className="text-sm text-primary hover:underline flex items-center gap-1">View All <ArrowRight className="w-4 h-4" /></Link>
          </div>
          {isLoading ? (
            <div className="grid md:grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-muted/30 rounded-xl p-5 animate-pulse">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-muted" />
                    <div className="flex-1"><div className="h-4 bg-muted rounded w-3/4 mb-2" /><div className="h-3 bg-muted rounded w-1/2" /></div>
                  </div>
                  <div className="h-3 bg-muted rounded w-full mb-2" />
                  <div className="h-3 bg-muted rounded w-2/3" />
                </div>
              ))}
            </div>
          ) : recentContracts.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-4">
              {recentContracts.map((contract) => (
                <ContractCard key={contract.id} contract={{
                  id: contract.id, name: contract.name, client: contract.client || "Unknown",
                  type: contract.type || "General", uploadedAt: new Date(contract.created_at).toLocaleDateString(),
                  status: contract.status as "processing" | "completed" | "failed",
                  riskLevel: contract.risk_level as "high" | "medium" | "low" | undefined,
                  clauses: contract.total_clauses || undefined,
                  end_date: contract.end_date,
                }} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Upload className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No contracts yet. Upload your first contract to get started!</p>
              <Link to="/dashboard/upload"><Button className="mt-4">Upload Contract</Button></Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;
