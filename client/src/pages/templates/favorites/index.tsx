import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { getQueryFn, apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  MoreHorizontal, 
  Search, 
  Plus, 
  Star, 
  Copy, 
  Edit as EditIcon, 
  Trash, 
  ExternalLink,
  FileText,
  Mail,
  Filter,
  Loader2,
  ArrowUpDown
} from "lucide-react";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger, 
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";

export default function TemplatesFavorites() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [_, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  
  // Template interface
  interface Template {
    id: number;
    name: string;
    subject: string;
    description?: string;
    content: string;
    categoryId?: number;
    categoryName?: string;
    isFavorite: boolean;
    usageCount: number;
    createdAt: string;
    organizationId: number;
  }
  
  // Fetch templates
  const { data: templates, isLoading, error } = useQuery<Template[]>({
    queryKey: ["/api/templates/favorites"],
    queryFn: getQueryFn({ on401: "throw" }),
    enabled: !!user,
  });
  
  // Toggle favorite mutation
  const toggleFavoriteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("POST", `/api/templates/${id}/favorite`, {});
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/templates"] });
      queryClient.invalidateQueries({ queryKey: ["/api/templates/favorites"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update favorite status",
        variant: "destructive",
      });
    },
  });
  
  // Handle favorite toggle
  const handleToggleFavorite = (id: number) => {
    toggleFavoriteMutation.mutate(id);
  };
  
  // Handle search input change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };
  
  // Filter templates based on search query
  const filteredTemplates = templates?.filter((template: Template) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      template.name.toLowerCase().includes(searchLower) ||
      template.description?.toLowerCase().includes(searchLower) ||
      template.subject.toLowerCase().includes(searchLower)
    );
  });
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }
  
  // For demo purposes, create some sample favorite templates if no data is available
  const demoTemplates = [
    {
      id: 1,
      name: "Weekly Team Update",
      subject: "Weekly Update: {{week_date}}",
      description: "Template for sending weekly team updates",
      content: "<p>Hello Team,</p><p>Here are the updates for this week:</p><ul><li>Project A: On track</li><li>Project B: Slight delay, but we're addressing it</li><li>Project C: Completed ahead of schedule</li></ul><p>Let me know if you have any questions.</p><p>Best regards,</p><p>{{sender_name}}</p>",
      categoryId: 1,
      categoryName: "Internal Communications",
      isFavorite: true,
      usageCount: 42,
      createdAt: "2023-01-15T10:00:00Z",
      organizationId: 1
    },
    {
      id: 2,
      name: "Client Follow-up",
      subject: "Following up on our meeting - {{company_name}}",
      description: "Template for following up after client meetings",
      content: "<p>Dear {{recipient_name}},</p><p>Thank you for taking the time to meet with me yesterday. I appreciated the opportunity to learn more about your needs.</p><p>As promised, I've attached the information we discussed.</p><p>If you have any questions, please don't hesitate to reach out.</p><p>Best regards,</p><p>{{sender_name}}</p>",
      categoryId: 2,
      categoryName: "Sales",
      isFavorite: true,
      usageCount: 28,
      createdAt: "2023-02-10T14:30:00Z",
      organizationId: 1
    },
    {
      id: 3,
      name: "Project Status Update",
      subject: "Status Update: {{project_name}}",
      description: "Template for updating clients on project status",
      content: "<p>Hello {{recipient_name}},</p><p>I wanted to provide you with an update on {{project_name}}.</p><p>Current status: On track</p><p>What we've completed:</p><ul><li>Feature A</li><li>Feature B</li></ul><p>What we're working on next:</p><ul><li>Feature C</li><li>Feature D</li></ul><p>Any questions or concerns? Let me know!</p><p>Best regards,</p><p>{{sender_name}}</p>",
      categoryId: 3,
      categoryName: "Project Management",
      isFavorite: true,
      usageCount: 35,
      createdAt: "2023-03-05T09:15:00Z",
      organizationId: 1
    }
  ];
  
  const displayTemplates: Template[] = (templates && templates.length > 0) ? (filteredTemplates || []) : demoTemplates;
  
  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <h1 className="text-3xl font-bold">Favorite Templates</h1>
        
        <div className="mt-4 sm:mt-0 flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input 
              placeholder="Search templates..." 
              className="pl-9 w-[250px]"
              value={searchQuery}
              onChange={handleSearchChange}
            />
          </div>
          
          <Button onClick={() => navigate("/templates/new")}>
            <Plus className="w-4 h-4 mr-2" />
            Create Template
          </Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayTemplates && displayTemplates.length === 0 ? (
          <div className="col-span-full p-8 text-center border rounded-lg">
            <FileText className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
            <h3 className="mt-2 text-lg font-semibold">No favorite templates found</h3>
            <p className="text-sm text-muted-foreground">
              {searchQuery ? "Try adjusting your search criteria." : "Mark templates as favorites to see them here."}
            </p>
            
            <Button 
              variant="outline" 
              className="mt-4" 
              onClick={() => navigate("/templates")}
            >
              View All Templates
            </Button>
          </div>
        ) : (
          displayTemplates.map((template: Template) => (
            <Card key={template.id} className="relative overflow-hidden">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg">{template.name}</CardTitle>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-yellow-500"
                    onClick={() => handleToggleFavorite(template.id)}
                  >
                    <Star className="h-5 w-5 fill-current" />
                  </Button>
                </div>
                <CardDescription>
                  Subject: {template.subject}
                </CardDescription>
              </CardHeader>
              
              <CardContent className="pb-2">
                {template.categoryName && (
                  <Badge variant="outline" className="mb-2">
                    {template.categoryName}
                  </Badge>
                )}
                <div className="mt-2 line-clamp-3 text-sm text-slate-600">
                  {template.description || "No description provided."}
                </div>
              </CardContent>
              
              <CardFooter className="flex justify-between pt-2">
                <div className="text-xs text-slate-500">
                  Used {template.usageCount} times
                </div>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => navigate(`/compose?template=${template.id}`)}>
                      <Mail className="mr-2 h-4 w-4" />
                      Use in New Email
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate(`/templates/${template.id}`)}>
                      <ExternalLink className="mr-2 h-4 w-4" />
                      View Details
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate(`/templates/${template.id}/edit`)}>
                      <EditIcon className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Copy className="mr-2 h-4 w-4" />
                      Duplicate
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => handleToggleFavorite(template.id)}>
                      <Star className="mr-2 h-4 w-4" />
                      Remove from Favorites
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-destructive">
                      <Trash className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardFooter>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}