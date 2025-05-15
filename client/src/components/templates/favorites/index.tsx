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
import { 
  MoreHorizontal, 
  Search, 
  Filter, 
  Star, 
  SortAsc, 
  SortDesc, 
  RefreshCw, 
  FileText, 
  Clock, 
  Edit,
  Copy,
  Trash2,
  ExternalLink,
  Loader2 
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export default function FavoriteTemplates() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  
  interface Template {
    id: number;
    name: string;
    subject: string;
    content: string;
    categoryId: number | null;
    categoryName?: string | null;
    usageCount: number;
    createdAt: string;
    updatedAt: string;
    isFavorite: boolean;
  }
  
  // Fetch favorite templates
  const { data: templates, isLoading, error } = useQuery<Template[]>({
    queryKey: ["/api/templates/favorites"],
    queryFn: getQueryFn({ on401: "throw" }),
    enabled: !!user,
  });
  
  // Filter templates based on search query
  const filteredTemplates = templates?.filter(template => 
    searchQuery === "" || 
    template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    template.subject.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];
  
  // Sort templates
  const sortedTemplates = [...filteredTemplates].sort((a, b) => {
    if (sortBy === "name") {
      return sortOrder === "asc" 
        ? a.name.localeCompare(b.name) 
        : b.name.localeCompare(a.name);
    } else if (sortBy === "usage") {
      return sortOrder === "asc" 
        ? a.usageCount - b.usageCount 
        : b.usageCount - a.usageCount;
    } else if (sortBy === "date") {
      const dateA = new Date(a.updatedAt || a.createdAt).getTime();
      const dateB = new Date(b.updatedAt || b.createdAt).getTime();
      return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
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
  
  // For demo purposes, create some sample templates if no data is available
  const demoTemplates = [
    {
      id: 1,
      name: "Weekly Team Update",
      subject: "Weekly Team Update - {{week_date}}",
      content: "<p>Hello team,</p><p>Here's our weekly update for {{week_date}}...</p>",
      categoryId: 1,
      categoryName: "Internal",
      usageCount: 42,
      createdAt: "2023-02-15T10:00:00Z",
      updatedAt: "2023-05-01T14:30:00Z",
      isFavorite: true
    },
    {
      id: 2,
      name: "Client Welcome Message",
      subject: "Welcome to our service, {{client_name}}!",
      content: "<p>Dear {{client_name}},</p><p>Welcome to our service! We're excited to have you on board...</p>",
      categoryId: 2,
      categoryName: "Onboarding",
      usageCount: 156,
      createdAt: "2023-01-10T09:15:00Z",
      updatedAt: "2023-04-22T11:45:00Z",
      isFavorite: true
    },
    {
      id: 3,
      name: "Meeting Follow-up",
      subject: "Follow-up: {{meeting_topic}} Discussion",
      content: "<p>Hello {{recipient_name}},</p><p>Thank you for your time today discussing {{meeting_topic}}...</p>",
      categoryId: 3,
      categoryName: "Meetings",
      usageCount: 98,
      createdAt: "2023-03-05T16:20:00Z",
      updatedAt: "2023-04-28T09:10:00Z",
      isFavorite: true
    },
    {
      id: 4,
      name: "Project Status Update",
      subject: "{{project_name}} - Status Update",
      content: "<p>Hi {{recipient_name}},</p><p>Here's the current status of {{project_name}}...</p>",
      categoryId: 4,
      categoryName: "Projects",
      usageCount: 67,
      createdAt: "2023-02-28T14:40:00Z",
      updatedAt: "2023-05-05T15:15:00Z",
      isFavorite: true
    },
    {
      id: 5,
      name: "Sales Proposal",
      subject: "Proposal for {{client_company}}",
      content: "<p>Dear {{recipient_name}},</p><p>Please find attached our proposal for {{client_company}}...</p>",
      categoryId: 5,
      categoryName: "Sales",
      usageCount: 34,
      createdAt: "2023-04-12T11:30:00Z",
      updatedAt: "2023-05-02T10:20:00Z",
      isFavorite: true
    }
  ];
  
  const displayTemplates = templates?.length > 0 ? sortedTemplates : demoTemplates;
  
  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <div className="flex items-center gap-2">
          <h1 className="text-3xl font-bold">Favorite Templates</h1>
          <Star className="h-6 w-6 text-yellow-400 fill-yellow-400" />
        </div>
        
        <div className="mt-4 sm:mt-0 flex gap-2">
          <Link href="/templates/new">
            <Button>
              <FileText className="w-4 h-4 mr-2" />
              New Template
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
                placeholder="Search favorite templates..." 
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
                  <DropdownMenuItem onClick={() => { setSortBy("name"); toggleSortDirection(); }}>
                    By Name {sortBy === "name" && (sortOrder === "asc" ? "(A-Z)" : "(Z-A)")}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => { setSortBy("usage"); toggleSortDirection(); }}>
                    By Usage {sortBy === "usage" && (sortOrder === "asc" ? "(Low to High)" : "(High to Low)")}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => { setSortBy("date"); toggleSortDirection(); }}>
                    By Date {sortBy === "date" && (sortOrder === "asc" ? "(Oldest first)" : "(Newest first)")}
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
              <div className="col-span-4">Template Name</div>
              <div className="col-span-3">Subject</div>
              <div className="col-span-2">Category</div>
              <div className="col-span-2">Usage</div>
              <div className="col-span-1 text-right">Actions</div>
            </div>
            
            <Separator />
            
            {displayTemplates.length === 0 ? (
              <div className="p-8 text-center">
                <Star className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
                <h3 className="mt-2 text-lg font-semibold">No favorite templates</h3>
                <p className="text-sm text-muted-foreground">
                  {searchQuery ? "Try adjusting your search criteria." : "Add templates to your favorites to see them here."}
                </p>
                
                <Button 
                  variant="outline" 
                  className="mt-4"
                >
                  <Link href="/templates">
                    <div className="flex items-center">
                      <FileText className="w-4 h-4 mr-2" />
                      Browse Templates
                    </div>
                  </Link>
                </Button>
              </div>
            ) : (
              displayTemplates.map((template, index) => (
                <div key={template.id} className={`grid grid-cols-12 p-4 text-sm ${index !== displayTemplates.length - 1 ? "border-b" : ""}`}>
                  <div className="col-span-4 font-medium">
                    <div className="flex items-center">
                      <Link href={`/templates/${template.id}`}>
                        <span className="hover:text-primary cursor-pointer">{template.name}</span>
                      </Link>
                      <Star className="ml-2 h-4 w-4 text-yellow-400 fill-yellow-400" />
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      <Clock className="inline-block w-3 h-3 mr-1" />
                      Updated {formatDate(template.updatedAt)}
                    </div>
                  </div>
                  
                  <div className="col-span-3 text-slate-500 truncate">
                    {template.subject}
                  </div>
                  
                  <div className="col-span-2">
                    {template.categoryName ? (
                      <Badge variant="outline" className="bg-slate-50">
                        {template.categoryName}
                      </Badge>
                    ) : (
                      <span className="text-slate-400">Uncategorized</span>
                    )}
                  </div>
                  
                  <div className="col-span-2 text-slate-500">
                    <Badge variant="secondary" className="font-normal">
                      {template.usageCount} uses
                    </Badge>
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
                        <DropdownMenuItem>
                          <Copy className="mr-2 h-4 w-4" />
                          Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <ExternalLink className="mr-2 h-4 w-4" />
                          Use Template
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Star className="mr-2 h-4 w-4" />
                          Remove from Favorites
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