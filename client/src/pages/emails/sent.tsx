import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { getQueryFn } from "@/lib/queryClient";
import { formatDate } from "@/lib/utils";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Search, Filter, Download, Trash2, Eye, RefreshCw, SortAsc, SortDesc, ExternalLink, Mail, Clock, User, Calendar, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

// Email status badge component
function StatusBadge({ status }: { status: string }) {
  let variant: "default" | "secondary" | "outline" | "destructive" = "default";
  let label = status.charAt(0).toUpperCase() + status.slice(1);
  let className = "";
  
  switch (status) {
    case "sent":
      variant = "default";
      className = "bg-green-100 text-green-800 hover:bg-green-100";
      break;
    case "opened":
      variant = "default";
      className = "bg-green-100 text-green-800 hover:bg-green-100";
      break;
    case "clicked":
      variant = "default";
      className = "bg-green-100 text-green-800 hover:bg-green-100";
      break;
    case "bounced":
      variant = "destructive";
      break;
    case "failed":
      variant = "destructive";
      break;
    default:
      variant = "secondary";
  }
  
  return <Badge variant={variant} className={className}>{label}</Badge>;
}

export default function SentEmails() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [sortBy, setSortBy] = useState("date");
  const [sortOrder, setSortOrder] = useState("desc");
  
  interface Email {
    id: number;
    subject: string;
    recipients: string[];
    status: string;
    sentAt?: string;
    createdAt?: string;
    openedAt?: string | null;
    clickedAt?: string | null;
    snippet?: string;
    template?: { id: number; name: string } | null;
  }

  // Fetch sent emails
  const { data: emails, isLoading, error } = useQuery<Email[]>({
    queryKey: ["/api/emails/sent"],
    queryFn: getQueryFn({ on401: "throw" }),
    enabled: !!user,
  });
  
  // Filter emails based on search query and status
  const filteredEmails = emails?.filter(email => {
    const matchesSearch = searchQuery === "" || 
      email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.recipients.some(r => r.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesStatus = selectedStatus === "all" || email.status === selectedStatus;
    
    return matchesSearch && matchesStatus;
  }) || [];
  
  // Sort emails
  const sortedEmails = [...filteredEmails].sort((a, b) => {
    if (sortBy === "date") {
      const dateA = new Date(a.sentAt || a.createdAt || "").getTime();
      const dateB = new Date(b.sentAt || b.createdAt || "").getTime();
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
  
  // For demo purposes, create some sample emails if no data is available
  const demoEmails = [
    {
      id: 1,
      subject: "Weekly Team Update - Q2 Goals Progress",
      recipients: ["team@example.com"],
      status: "sent",
      sentAt: "2023-05-10T15:30:00Z",
      openedAt: "2023-05-10T16:02:15Z",
      clickedAt: null,
      snippet: "Hello team, I wanted to share an update on our Q2 goals progress. We've made significant strides in the past month...",
      template: { id: 1, name: "Weekly Update" }
    },
    {
      id: 2,
      subject: "Important Client Meeting Tomorrow",
      recipients: ["john.smith@clientcompany.com", "sarah.jones@clientcompany.com"],
      status: "opened",
      sentAt: "2023-05-09T09:15:00Z",
      openedAt: "2023-05-09T10:25:10Z",
      clickedAt: "2023-05-09T10:26:30Z",
      snippet: "I'm writing to confirm our meeting tomorrow at 2 PM to discuss the upcoming project launch...",
      template: { id: 2, name: "Meeting Confirmation" }
    },
    {
      id: 3,
      subject: "Your Invoice #INV-2023-05-42",
      recipients: ["accounts@partnercompany.com"],
      status: "clicked",
      sentAt: "2023-05-08T11:05:00Z",
      openedAt: "2023-05-08T11:30:45Z",
      clickedAt: "2023-05-08T11:32:20Z",
      snippet: "Please find attached your invoice #INV-2023-05-42 for the services provided in April 2023...",
      template: { id: 3, name: "Invoice" }
    },
    {
      id: 4,
      subject: "Product Launch Announcement: New Feature Release",
      recipients: ["customers@mailinglist.com"],
      status: "sent",
      sentAt: "2023-05-05T08:00:00Z",
      openedAt: null,
      clickedAt: null,
      snippet: "We're excited to announce the launch of our latest feature that will significantly improve your experience...",
      template: { id: 4, name: "Product Announcement" }
    },
    {
      id: 5,
      subject: "Follow-up: Sales Proposal",
      recipients: ["director@prospectcompany.com"],
      status: "bounced",
      sentAt: "2023-05-03T14:20:00Z",
      openedAt: null,
      clickedAt: null,
      snippet: "I wanted to follow up on the sales proposal I sent last week and see if you had any questions...",
      template: { id: 5, name: "Sales Follow-up" }
    }
  ];
  
  const displayEmails = emails?.length > 0 ? sortedEmails : demoEmails;
  
  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <h1 className="text-3xl font-bold">Sent Emails</h1>
        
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
                placeholder="Search emails..." 
                className="pl-9"
                value={searchQuery}
                onChange={handleSearchChange}
              />
            </div>
            
            <div className="flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-10">
                    <Filter className="w-4 h-4 mr-2" />
                    Filter
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setSelectedStatus("all")} className={selectedStatus === "all" ? "bg-slate-100" : ""}>
                    All
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSelectedStatus("sent")} className={selectedStatus === "sent" ? "bg-slate-100" : ""}>
                    Sent
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSelectedStatus("opened")} className={selectedStatus === "opened" ? "bg-slate-100" : ""}>
                    Opened
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSelectedStatus("clicked")} className={selectedStatus === "clicked" ? "bg-slate-100" : ""}>
                    Clicked
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSelectedStatus("bounced")} className={selectedStatus === "bounced" ? "bg-slate-100" : ""}>
                    Bounced
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSelectedStatus("failed")} className={selectedStatus === "failed" ? "bg-slate-100" : ""}>
                    Failed
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-10">
                    {sortOrder === "asc" ? <SortAsc className="w-4 h-4 mr-2" /> : <SortDesc className="w-4 h-4 mr-2" />}
                    Sort
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => { setSortBy("date"); toggleSortDirection(); }}>
                    By Date {sortBy === "date" && (sortOrder === "asc" ? "(Oldest first)" : "(Newest first)")}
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
          {selectedStatus !== "all" && (
            <div className="mb-4 flex items-center gap-2">
              <span>Filtered by status:</span>
              <Badge variant="outline" className="font-normal capitalize">
                {selectedStatus}
                <button className="ml-1 hover:text-destructive" onClick={() => setSelectedStatus("all")}>×</button>
              </Badge>
            </div>
          )}
          
          <div className="rounded-md border">
            <div className="grid grid-cols-12 bg-slate-50 p-4 text-sm font-medium text-slate-500">
              <div className="col-span-5">Subject</div>
              <div className="col-span-2">Recipients</div>
              <div className="col-span-2">Date</div>
              <div className="col-span-2">Status</div>
              <div className="col-span-1 text-right">Actions</div>
            </div>
            
            <Separator />
            
            {displayEmails.length === 0 ? (
              <div className="p-8 text-center">
                <Mail className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
                <h3 className="mt-2 text-lg font-semibold">No emails found</h3>
                <p className="text-sm text-muted-foreground">
                  {searchQuery ? "Try adjusting your search or filter criteria." : "You haven't sent any emails yet."}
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
                    {formatDate(email.sentAt || "")}
                  </div>
                  
                  <div className="col-span-2">
                    <StatusBadge status={email.status} />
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
                          <Eye className="mr-2 h-4 w-4" />
                          View
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <ExternalLink className="mr-2 h-4 w-4" />
                          Open Tracking
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Download className="mr-2 h-4 w-4" />
                          Download
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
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