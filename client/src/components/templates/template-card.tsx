import React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { generatePreview } from "@shared/utils";
import { Star, Copy, Edit, MoreVertical, Send } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "wouter";

interface Template {
  id: number;
  name: string;
  subject: string;
  content: string;
  categoryId: number | null;
  isFavorite: boolean;
  usageCount: number;
}

interface TemplateCardProps {
  template: Template;
  categoryName: string;
  onDelete: (id: number) => void;
}

export default function TemplateCard({ template, categoryName, onDelete }: TemplateCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Get preview of template content
  const contentPreview = generatePreview(template.content, 120);
  
  // Toggle favorite mutation
  const toggleFavoriteMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("PUT", `/api/templates/${template.id}`, {
        isFavorite: !template.isFavorite
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/templates"] });
      toast({
        title: template.isFavorite ? "Removed from favorites" : "Added to favorites",
        description: `${template.name} has been ${template.isFavorite ? "removed from" : "added to"} your favorites.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update favorite status",
        description: error.message,
        variant: "destructive",
      });
    },
  });
  
  // Duplicate template mutation
  const duplicateTemplateMutation = useMutation({
    mutationFn: async () => {
      const duplicateData = {
        ...template,
        name: `${template.name} (Copy)`,
      };
      delete duplicateData.id;
      
      const res = await apiRequest("POST", "/api/templates", duplicateData);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/templates"] });
      toast({
        title: "Template duplicated",
        description: `A copy of ${template.name} has been created.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to duplicate template",
        description: error.message,
        variant: "destructive",
      });
    },
  });
  
  const handleToggleFavorite = () => {
    toggleFavoriteMutation.mutate();
  };
  
  const handleDuplicate = () => {
    duplicateTemplateMutation.mutate();
  };
  
  return (
    <Card className="overflow-hidden hover:border-primary/30 transition-colors h-full flex flex-col">
      <CardContent className="p-0">
        <div className="p-4 border-b border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-medium text-slate-800">{template.name}</h3>
              <p className="text-xs text-slate-500 mt-1">{categoryName}</p>
            </div>
            <div className="flex space-x-1">
              <Button
                variant="ghost"
                size="sm"
                className={template.isFavorite ? "text-amber-500" : "text-slate-400 hover:text-amber-500"}
                onClick={handleToggleFavorite}
              >
                <Star className="h-4 w-4" />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="text-slate-400 hover:text-slate-600">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link href={`/compose?templateId=${template.id}`}>
                      <div className="flex items-center cursor-pointer w-full">
                        <Send className="mr-2 h-4 w-4" />
                        Use Template
                      </div>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href={`/templates/edit/${template.id}`}>
                      <div className="flex items-center cursor-pointer w-full">
                        <Edit className="mr-2 h-4 w-4" />
                        Edit Template
                      </div>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleDuplicate}>
                    <Copy className="mr-2 h-4 w-4" />
                    Duplicate
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    className="text-red-500 focus:text-red-500" 
                    onClick={() => onDelete(template.id)}
                  >
                    <Trash className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
        <div className="p-4 text-sm text-slate-600 border-b border-slate-200 min-h-[80px]">
          <p>{contentPreview}</p>
        </div>
      </CardContent>
      <CardFooter className="p-3 bg-slate-50 mt-auto">
        <div className="flex items-center justify-between text-xs w-full">
          <div className="flex space-x-2">
            <Link href={`/templates/edit/${template.id}`}>
              <Button variant="ghost" size="sm" className="h-auto py-1 px-2 text-slate-500 text-xs">
                <Edit className="h-3 w-3 mr-1" /> Edit
              </Button>
            </Link>
            <Button variant="ghost" size="sm" className="h-auto py-1 px-2 text-slate-500 text-xs" onClick={handleDuplicate}>
              <Copy className="h-3 w-3 mr-1" /> Duplicate
            </Button>
          </div>
          <span className="flex items-center text-slate-500">
            <Send className="h-3 w-3 mr-1" /> Used {template.usageCount} times
          </span>
        </div>
      </CardFooter>
    </Card>
  );
}

// Import missing component
import { Trash } from "lucide-react";
