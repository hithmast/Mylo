import { useQuery } from "@tanstack/react-query";
import { ArrowUp, ArrowDown, Plus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Stats {
  emailsSent: number;
  openRate: string;
  templates: number;
  activeUsers: number;
}

export default function StatsCards() {
  const { data: stats, isLoading } = useQuery<Stats>({
    queryKey: ["/api/stats"],
  });
  
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-4">
              <div className="h-4 bg-slate-200 rounded w-1/3 mb-3"></div>
              <div className="h-8 bg-slate-200 rounded w-1/2 mb-3"></div>
              <div className="h-4 bg-slate-200 rounded w-3/4"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }
  
  if (!stats) {
    return null;
  }
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-slate-500">Emails Sent</h3>
            <Badge variant="secondary" className="bg-primary/10 text-primary text-xs">This Month</Badge>
          </div>
          <p className="text-2xl font-bold mt-2">{stats.emailsSent}</p>
          <div className="flex items-center mt-2 text-xs">
            <span className="text-green-500 flex items-center">
              <ArrowUp className="mr-1 h-3 w-3" /> 12%
            </span>
            <span className="text-slate-500 ml-2">vs last month</span>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-slate-500">Open Rate</h3>
            <Badge variant="secondary" className="bg-primary/10 text-primary text-xs">This Month</Badge>
          </div>
          <p className="text-2xl font-bold mt-2">{stats.openRate}</p>
          <div className="flex items-center mt-2 text-xs">
            <span className="text-green-500 flex items-center">
              <ArrowUp className="mr-1 h-3 w-3" /> 8%
            </span>
            <span className="text-slate-500 ml-2">vs last month</span>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-slate-500">Templates</h3>
            <Badge variant="secondary" className="bg-primary/10 text-primary text-xs">Total</Badge>
          </div>
          <p className="text-2xl font-bold mt-2">{stats.templates}</p>
          <div className="flex items-center mt-2 text-xs">
            <span className="text-green-500 flex items-center">
              <Plus className="mr-1 h-3 w-3" /> 3
            </span>
            <span className="text-slate-500 ml-2">new this month</span>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-slate-500">Active Users</h3>
            <Badge variant="secondary" className="bg-primary/10 text-primary text-xs">This Week</Badge>
          </div>
          <p className="text-2xl font-bold mt-2">{stats.activeUsers}</p>
          <div className="flex items-center mt-2 text-xs">
            <span className="text-red-500 flex items-center">
              <ArrowDown className="mr-1 h-3 w-3" /> 1
            </span>
            <span className="text-slate-500 ml-2">vs last week</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
