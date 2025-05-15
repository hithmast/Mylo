import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { getQueryFn } from "@/lib/queryClient";
import { formatDate } from "@/lib/utils";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Search, Filter, Trash2, Edit, RefreshCw, SortAsc, SortDesc, PlayCircle, PauseCircle, Mail, Clock, Calendar, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export default function ScheduledEmails() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("date");
  const [sortOrder, setSortOrder] = useState("asc");
  
  interface ScheduledEmail {
    id: number;
    subject: string;
    recipients: string[];
    paused: boolean;
    scheduledFor: string;
    createdAt: string;
    template: { id: number; name: string } | null;
  }
  
  // Fetch scheduled emails
  const { data: emails, isLoading, error } = useQuery<ScheduledEmail[]>({
    queryKey: ["/api/emails/scheduled"],
    queryFn: getQueryFn({ on401: "throw" }),
    enabled: !!user,
  });
  
  // Filter emails based on search query
  const filteredEmails = emails?.filter(email => {
    return searchQuery === "" || 
      email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.recipients.some(r => r.toLowerCase().includes(searchQuery.toLowerCase()));
  }) || [];
  
  // Sort emails
  const sortedEmails = [...filteredEmails].sort((a, b) => {
    if (sortBy === "date") {
      const dateA = new Date(a.scheduledFor).getTime();
      const dateB = new Date(b.scheduledFor).getTime();
      return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
    } else if (sortBy === "subject") {
      return sortOrder === "asc" 
        ? a.subject.localeCompare(b.subject)
        : b.subject.localeCompare(a.subject);
    } else {
      return 0;
    }
  });
  
  // Change sort direction
  const toggleSortDirection = () => {
    setSortOrder(prev => prev === "asc" ? "desc" : "asc");
  };
  
  // Handle search input change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }
  
  // For demo purposes, create some sample scheduled emails if no data is available
  const demoEmails = [
    {
      id: 1,
      subject: "Monthly Newsletter - June 2023",
      recipients: ["subscribers@example.com"],
      paused: false,
      scheduledFor: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
      template: { id: 1, name: "Monthly Newsletter" }
    },
    {
      id: 2,
      subject: "Product Update Webinar Invitation",
      recipients: ["clients@example.com"],
      paused: false,
      scheduledFor: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days from now
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
      template: { id: 2, name: "Webinar Invitation" }
    },
    {
      id: 3,
      subject: "Your Subscription Renewal",
      recipients: ["customer@example.com"],
      paused: true,
      scheduledFor: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
      template: { id: 3, name: "Subscription Renewal" }
    },
    {
      id: 4,
      subject: "Follow-up: Project Milestone",
      recipients: ["project-team@example.com", "client@example.com"],
      paused: false,
      scheduledFor: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 days from now
      createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), // 12 hours ago
      template: null
    },
    {
      id: 5,
      subject: "End of Year Review Meeting",
      recipients: ["team@example.com"],
      paused: false,
      scheduledFor: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
      createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6 hours ago
      template: null
    }
  ];
  
  const displayEmails = emails?.length > 0 ? sortedEmails : demoEmails;
  
  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <h1 className="text-3xl font-bold">Scheduled Emails</h1>
        
        <div className="mt-4 sm:mt-0 flex gap-2">
          <Link href="/compose">
            <Button>
              <Mail className="w-4 h-4 mr-2" />
              Compose New
            </Button>
          </Link>
        </div>
      </div>
      
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input 
                placeholder="Search scheduled emails..." 
                className="pl-9"
                value={searchQuery}
                onChange={handleSearchChange}
              />
            </div>
            
            <div className="flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-10">
                    {sortOrder === "asc" ? <SortAsc className="w-4 h-4 mr-2" /> : <SortDesc className="w-4 h-4 mr-2" />}
                    Sort
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => { setSortBy("date"); toggleSortDirection(); }}>
                    By Date {sortBy === "date" && (sortOrder === "asc" ? "(Soonest first)" : "(Latest first)")}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => { setSortBy("subject"); toggleSortDirection(); }}>
                    By Subject {sortBy === "subject" && (sortOrder === "asc" ? "(A-Z)" : "(Z-A)")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              
              <Button variant="outline" size="icon" className="h-10 w-10">
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>          
          <div className="rounded-md border">
            <div className="grid grid-cols-12 bg-slate-50 p-4 text-sm font-medium text-slate-500">
              <div className="col-span-5">Subject</div>
              <div className="col-span-2">Recipients</div>
              <div className="col-span-2">Scheduled For</div>
              <div className="col-span-2">Status</div>
              <div className="col-span-1 text-right">Actions</div>
            </div>
            
            <Separator />
            
            {displayEmails.length === 0 ? (
              <div className="p-8 text-center">
                <Clock className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
                <h3 className="mt-2 text-lg font-semibold">No scheduled emails</h3>
                <p className="text-sm text-muted-foreground">
                  {searchQuery ? "Try adjusting your search criteria." : "You don't have any emails scheduled to be sent."}
                </p>
              </div>
            ) : (
              displayEmails.map((email, index) => (
                <div key={email.id} className={`grid grid-cols-12 p-4 text-sm ${index !== displayEmails.length - 1 ? "border-b" : ""}`}>
                  <div className="col-span-5 font-medium flex items-center">
                    {email.template && (
                      <Badge variant="outline" className="mr-2">
                        Template
                      </Badge>
                    )}
                    <span className="truncate">{email.subject}</span>
                  </div>
                  
                  <div className="col-span-2 text-slate-500">
                    {email.recipients.length > 1 
                      ? `${email.recipients[0]} +${email.recipients.length - 1}` 
                      : email.recipients[0]}
                  </div>
                  
                  <div className="col-span-2 text-slate-500">
                    {formatDate(email.scheduledFor)}
                  </div>
                  
                  <div className="col-span-2">
                    {email.paused ? (
                      <Badge variant="outline" className="bg-amber-50 text-amber-700 hover:bg-amber-50">Paused</Badge>
                    ) : (
                      <Badge variant="outline" className="bg-green-50 text-green-700 hover:bg-green-50">Scheduled</Badge>
                    )}
                  </div>
                  
                  <div className="col-span-1 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        
                        {email.paused ? (
                          <DropdownMenuItem>
                            <PlayCircle className="mr-2 h-4 w-4" />
                            Resume
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem>
                            <PauseCircle className="mr-2 h-4 w-4" />
                            Pause
                          </DropdownMenuItem>
                        )}
                        
                        <DropdownMenuItem>
                          <Mail className="mr-2 h-4 w-4" />
                          Send Now
                        </DropdownMenuItem>
                        
                        <DropdownMenuItem className="text-destructive">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Cancel
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}