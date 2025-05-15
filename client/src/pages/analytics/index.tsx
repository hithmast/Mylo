import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { getQueryFn } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, DownloadCloud, Mail, MousePointerClick, BanIcon, Clock, BarChart, PieChart, LineChart, ArrowUpRight, ArrowDownRight, Filter } from "lucide-react";
import { 
  BarChart as RechartsBarChart,
  Bar,
  LineChart as RechartsLineChart,
  Line,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer 
} from "recharts";

export default function Analytics() {
  const { user } = useAuth();
  const [dateRange, setDateRange] = useState("last30days");
  const [activeTab, setActiveTab] = useState("overview");
  
  // Fetch analytics data
  const { data, isLoading, error } = useQuery({
    queryKey: ["/api/analytics", dateRange],
    queryFn: getQueryFn({ on401: "throw" }),
    enabled: !!user,
  });
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }
  
  // For demo purposes, create sample analytics data
  const emailVolume = [
    { name: "Jan", sent: 124, opened: 98, clicked: 45 },
    { name: "Feb", sent: 165, opened: 120, clicked: 63 },
    { name: "Mar", sent: 143, opened: 95, clicked: 38 },
    { name: "Apr", sent: 189, opened: 130, clicked: 75 },
    { name: "May", sent: 210, opened: 170, clicked: 82 },
    { name: "Jun", sent: 186, opened: 142, clicked: 71 },
    { name: "Jul", sent: 205, opened: 158, clicked: 86 }
  ];
  
  const emailStatusData = [
    { name: "Delivered", value: 850, color: "#4ade80" },
    { name: "Opened", value: 620, color: "#60a5fa" },
    { name: "Clicked", value: 320, color: "#8b5cf6" },
    { name: "Bounced", value: 45, color: "#f43f5e" },
    { name: "Failed", value: 23, color: "#ef4444" }
  ];
  
  const weeklyActivity = [
    { day: "Mon", emails: 32 },
    { day: "Tue", emails: 45 },
    { day: "Wed", emails: 67 },
    { day: "Thu", emails: 53 },
    { day: "Fri", emails: 40 },
    { day: "Sat", emails: 12 },
    { day: "Sun", emails: 8 }
  ];
  
  const topSenders = [
    { name: "John Doe", count: 75, rate: 85 },
    { name: "Jane Smith", count: 62, rate: 92 },
    { name: "Michael Johnson", count: 54, rate: 78 },
    { name: "Emily Williams", count: 41, rate: 88 },
    { name: "David Brown", count: 32, rate: 75 }
  ];
  
  const topTemplates = [
    { name: "Weekly Update", count: 45, rate: 92 },
    { name: "Sales Follow-up", count: 38, rate: 76 },
    { name: "Meeting Invite", count: 34, rate: 85 },
    { name: "Welcome Email", count: 27, rate: 94 },
    { name: "Newsletter", count: 23, rate: 65 }
  ];
  
  // Calculate stats
  const totalSent = emailStatusData.reduce((acc, item) => acc + item.value, 0);
  const openRate = Math.round((emailStatusData[1].value / totalSent) * 100);
  const clickRate = Math.round((emailStatusData[2].value / totalSent) * 100);
  const bounceRate = Math.round((emailStatusData[3].value / totalSent) * 100);
  
  // Weekly change calculations (mock data)
  const weeklyChange = {
    sent: 12.5,
    opened: 8.2,
    clicked: 15.3,
    bounced: -2.1
  };
  
  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <h1 className="text-3xl font-bold">Email Analytics</h1>
        
        <div className="flex items-center gap-3 mt-4 sm:mt-0">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select time period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="last7days">Last 7 days</SelectItem>
              <SelectItem value="last30days">Last 30 days</SelectItem>
              <SelectItem value="last90days">Last 90 days</SelectItem>
              <SelectItem value="thisYear">This year</SelectItem>
              <SelectItem value="allTime">All time</SelectItem>
            </SelectContent>
          </Select>
          
          <Button variant="outline" size="sm">
            <DownloadCloud className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>
      
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="opens">Opens & Clicks</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
        </TabsList>
        
        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Sent</CardTitle>
                <Mail className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalSent.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  {weeklyChange.sent > 0 ? (
                    <span className="text-green-600 flex items-center">
                      <ArrowUpRight className="h-3 w-3 mr-1" /> {weeklyChange.sent}% from last week
                    </span>
                  ) : (
                    <span className="text-red-600 flex items-center">
                      <ArrowDownRight className="h-3 w-3 mr-1" /> {Math.abs(weeklyChange.sent)}% from last week
                    </span>
                  )}
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Open Rate</CardTitle>
                <Mail className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{openRate}%</div>
                <p className="text-xs text-muted-foreground">
                  {weeklyChange.opened > 0 ? (
                    <span className="text-green-600 flex items-center">
                      <ArrowUpRight className="h-3 w-3 mr-1" /> {weeklyChange.opened}% from last week
                    </span>
                  ) : (
                    <span className="text-red-600 flex items-center">
                      <ArrowDownRight className="h-3 w-3 mr-1" /> {Math.abs(weeklyChange.opened)}% from last week
                    </span>
                  )}
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Click Rate</CardTitle>
                <MousePointerClick className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{clickRate}%</div>
                <p className="text-xs text-muted-foreground">
                  {weeklyChange.clicked > 0 ? (
                    <span className="text-green-600 flex items-center">
                      <ArrowUpRight className="h-3 w-3 mr-1" /> {weeklyChange.clicked}% from last week
                    </span>
                  ) : (
                    <span className="text-red-600 flex items-center">
                      <ArrowDownRight className="h-3 w-3 mr-1" /> {Math.abs(weeklyChange.clicked)}% from last week
                    </span>
                  )}
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Bounce Rate</CardTitle>
                <BanIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{bounceRate}%</div>
                <p className="text-xs text-muted-foreground">
                  {weeklyChange.bounced < 0 ? (
                    <span className="text-green-600 flex items-center">
                      <ArrowDownRight className="h-3 w-3 mr-1" /> {Math.abs(weeklyChange.bounced)}% from last week
                    </span>
                  ) : (
                    <span className="text-red-600 flex items-center">
                      <ArrowUpRight className="h-3 w-3 mr-1" /> {weeklyChange.bounced}% from last week
                    </span>
                  )}
                </p>
              </CardContent>
            </Card>
          </div>
          
          {/* Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Email Volume Over Time</CardTitle>
                <CardDescription>Number of emails sent, opened, and clicked over time</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsLineChart
                    data={emailVolume}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="sent" stroke="#8884d8" activeDot={{ r: 8 }} />
                    <Line type="monotone" dataKey="opened" stroke="#82ca9d" />
                    <Line type="monotone" dataKey="clicked" stroke="#ffc658" />
                  </RechartsLineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Email Status Distribution</CardTitle>
                <CardDescription>Breakdown of email statuses</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px] flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPieChart>
                    <Pie
                      data={emailStatusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {emailStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Weekly Email Activity</CardTitle>
              <CardDescription>Number of emails sent by day of the week</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsBarChart data={weeklyActivity}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="emails" fill="#8884d8" />
                </RechartsBarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Opens & Clicks Tab */}
        <TabsContent value="opens" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Open and Click Rates</CardTitle>
              <CardDescription>Detailed breakdown of email engagement metrics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-8">
                <div>
                  <h3 className="text-lg font-medium mb-2">Open Rate</h3>
                  <div className="flex items-center">
                    <div className="w-full bg-slate-100 rounded-full h-4 mr-4">
                      <div 
                        className="bg-blue-500 h-4 rounded-full" 
                        style={{ width: `${openRate}%` }} 
                      />
                    </div>
                    <span className="text-sm font-medium">{openRate}%</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {emailStatusData[1].value} of {totalSent} emails were opened
                  </p>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium mb-2">Click Rate</h3>
                  <div className="flex items-center">
                    <div className="w-full bg-slate-100 rounded-full h-4 mr-4">
                      <div 
                        className="bg-purple-500 h-4 rounded-full" 
                        style={{ width: `${clickRate}%` }} 
                      />
                    </div>
                    <span className="text-sm font-medium">{clickRate}%</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {emailStatusData[2].value} of {totalSent} emails had links clicked
                  </p>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium mb-2">Click-to-Open Rate</h3>
                  <div className="flex items-center">
                    <div className="w-full bg-slate-100 rounded-full h-4 mr-4">
                      <div 
                        className="bg-green-500 h-4 rounded-full" 
                        style={{ width: `${Math.round((emailStatusData[2].value / emailStatusData[1].value) * 100)}%` }} 
                      />
                    </div>
                    <span className="text-sm font-medium">{Math.round((emailStatusData[2].value / emailStatusData[1].value) * 100)}%</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {emailStatusData[2].value} of {emailStatusData[1].value} opened emails had links clicked
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Time to Open</CardTitle>
                <CardDescription>How quickly recipients open emails after sending</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsBarChart
                    data={[
                      { time: "< 1 min", percentage: 22 },
                      { time: "1-5 mins", percentage: 38 },
                      { time: "5-30 mins", percentage: 18 },
                      { time: "30-60 mins", percentage: 8 },
                      { time: "1-4 hours", percentage: 7 },
                      { time: "4-24 hours", percentage: 5 },
                      { time: "> 24 hours", percentage: 2 },
                    ]}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="percentage" fill="#8884d8" />
                  </RechartsBarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Device Breakdown</CardTitle>
                <CardDescription>Types of devices used to open emails</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPieChart>
                    <Pie
                      data={[
                        { name: "Mobile", value: 48, color: "#60a5fa" },
                        { name: "Desktop", value: 42, color: "#4ade80" },
                        { name: "Tablet", value: 10, color: "#f59e0b" },
                      ]}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {emailStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        {/* Templates Tab */}
        <TabsContent value="templates" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Template Performance</CardTitle>
              <CardDescription>Engagement metrics for your most-used email templates</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                    <tr>
                      <th scope="col" className="px-6 py-3">Template Name</th>
                      <th scope="col" className="px-6 py-3">Usage Count</th>
                      <th scope="col" className="px-6 py-3">Open Rate</th>
                      <th scope="col" className="px-6 py-3">Click Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topTemplates.map((template, index) => (
                      <tr key={index} className="bg-white border-b">
                        <th scope="row" className="px-6 py-4 font-medium whitespace-nowrap">
                          {template.name}
                        </th>
                        <td className="px-6 py-4">{template.count}</td>
                        <td className="px-6 py-4 ">
                          <div className="flex items-center">
                            <div className="w-full bg-slate-100 rounded-full h-2 max-w-[100px] mr-2">
                              <div 
                                className="bg-blue-500 h-2 rounded-full" 
                                style={{ width: `${template.rate}%` }} 
                              />
                            </div>
                            <span>{template.rate}%</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="w-full bg-slate-100 rounded-full h-2 max-w-[100px] mr-2">
                              <div 
                                className="bg-purple-500 h-2 rounded-full" 
                                style={{ width: `${Math.round(template.rate * 0.7)}%` }} 
                              />
                            </div>
                            <span>{Math.round(template.rate * 0.7)}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Template Usage by Category</CardTitle>
                <CardDescription>Distribution of template usage by category</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPieChart>
                    <Pie
                      data={[
                        { name: "Marketing", value: 35, color: "#60a5fa" },
                        { name: "Sales", value: 25, color: "#4ade80" },
                        { name: "Support", value: 20, color: "#f59e0b" },
                        { name: "Internal", value: 15, color: "#8b5cf6" },
                        { name: "Other", value: 5, color: "#d1d5db" },
                      ]}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {emailStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Monthly Template Usage</CardTitle>
                <CardDescription>Number of times templates were used by month</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsLineChart
                    data={[
                      { month: "Jan", usage: 85 },
                      { month: "Feb", usage: 92 },
                      { month: "Mar", usage: 78 },
                      { month: "Apr", usage: 110 },
                      { month: "May", usage: 125 },
                      { month: "Jun", usage: 103 },
                      { month: "Jul", usage: 118 },
                    ]}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="usage" stroke="#8884d8" activeDot={{ r: 8 }} />
                  </RechartsLineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        {/* Users Tab */}
        <TabsContent value="users" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>User Performance</CardTitle>
              <CardDescription>Email engagement metrics by team member</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                    <tr>
                      <th scope="col" className="px-6 py-3">User</th>
                      <th scope="col" className="px-6 py-3">Emails Sent</th>
                      <th scope="col" className="px-6 py-3">Open Rate</th>
                      <th scope="col" className="px-6 py-3">Click Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topSenders.map((sender, index) => (
                      <tr key={index} className="bg-white border-b">
                        <th scope="row" className="px-6 py-4 font-medium whitespace-nowrap">
                          {sender.name}
                        </th>
                        <td className="px-6 py-4">{sender.count}</td>
                        <td className="px-6 py-4 ">
                          <div className="flex items-center">
                            <div className="w-full bg-slate-100 rounded-full h-2 max-w-[100px] mr-2">
                              <div 
                                className="bg-blue-500 h-2 rounded-full" 
                                style={{ width: `${sender.rate}%` }} 
                              />
                            </div>
                            <span>{sender.rate}%</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="w-full bg-slate-100 rounded-full h-2 max-w-[100px] mr-2">
                              <div 
                                className="bg-purple-500 h-2 rounded-full" 
                                style={{ width: `${Math.round(sender.rate * 0.65)}%` }} 
                              />
                            </div>
                            <span>{Math.round(sender.rate * 0.65)}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Email Volume by User</CardTitle>
                <CardDescription>Total emails sent by each team member</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsBarChart
                    data={topSenders.map(sender => ({
                      name: sender.name.split(' ')[0], // Just first name for brevity
                      emails: sender.count,
                    }))}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="emails" fill="#8884d8" />
                  </RechartsBarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>User Activity Heatmap</CardTitle>
                <CardDescription>When users send emails throughout the day</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px] flex justify-center items-center">
                <div className="text-center text-slate-500">
                  <Clock className="h-12 w-12 mx-auto mb-4 text-slate-300" />
                  <h3 className="text-lg font-medium">Activity data visualization</h3>
                  <p className="text-sm">Heat map showing when your team sends emails throughout the day</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}