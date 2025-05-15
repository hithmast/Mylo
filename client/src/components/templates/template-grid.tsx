import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import TemplateCard from "./template-card";
import TemplateFilter from "./template-filter";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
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

interface Category {
  id: number;
  name: string;
  description?: string;
}

export default function TemplateGrid() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("recent");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<number | null>(null);
  
  // Fetch templates
  const { data: templates, isLoading: isLoadingTemplates } = useQuery<Template[]>({
    queryKey: ["/api/templates"],
  });
  
  // Fetch categories
  const { data: categories, isLoading: isLoadingCategories } = useQuery<Category[]>({
    queryKey: ["/api/template-categories"],
  });
  
  // Delete template mutation
  const deleteTemplateMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/templates/${id}`, {});
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/templates"] });
      toast({
        title: "Template deleted",
        description: "The template has been successfully deleted.",
      });
      setDeleteDialogOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to delete template",
        description: error.message,
        variant: "destructive",
      });
    },
  });
  
  // Filter and sort templates
  const filteredTemplates = templates?.filter(template => {
    // Filter by search term
    const searchMatch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      template.subject.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Filter by category
    let categoryMatch = true;
    if (selectedCategory !== "all") {
      if (selectedCategory === "uncategorized") {
        categoryMatch = template.categoryId === null;
      } else if (selectedCategory === "favorites") {
        categoryMatch = template.isFavorite;
      } else {
        categoryMatch = template.categoryId === parseInt(selectedCategory);
      }
    }
    
    return searchMatch && categoryMatch;
  }).sort((a, b) => {
    // Sort templates
    switch (sortBy) {
      case "name_asc":
        return a.name.localeCompare(b.name);
      case "name_desc":
        return b.name.localeCompare(a.name);
      case "most_used":
        return b.usageCount - a.usageCount;
      case "least_used":
        return a.usageCount - b.usageCount;
      case "recent":
      default:
        // In a real app with createdAt field, we would sort by that
        return b.id - a.id;
    }
  });
  
  // Get category name for a template
  const getCategoryName = (categoryId: number | null): string => {
    if (categoryId === null) return "Uncategorized";
    if (!categories) return "Loading...";
    
    const category = categories.find(c => c.id === categoryId);
    return category ? category.name : "Uncategorized";
  };
  
  const handleDeleteClick = (id: number) => {
    setTemplateToDelete(id);
    setDeleteDialogOpen(true);
  };
  
  const confirmDelete = () => {
    if (templateToDelete) {
      deleteTemplateMutation.mutate(templateToDelete);
    }
  };
  
  if (isLoadingTemplates || isLoadingCategories) {
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div className="h-8 bg-slate-200 rounded w-1/3 animate-pulse"></div>
          <div className="h-10 bg-slate-200 rounded w-1/4 animate-pulse"></div>
        </div>
        <div className="h-16 bg-slate-200 rounded w-full animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-64 bg-slate-200 rounded animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Email Templates</h1>
          <p className="text-sm text-slate-500 mt-1">Manage and organize your email templates</p>
        </div>
        <Link href="/templates/new">
          <Button className="flex items-center">
            <Plus className="mr-2 h-4 w-4" /> New Template
          </Button>
        </Link>
      </div>
      
      <TemplateFilter
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        sortBy={sortBy}
        setSortBy={setSortBy}
        categories={categories || []}
      />
      
      {filteredTemplates && filteredTemplates.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTemplates.map(template => (
            <TemplateCard
              key={template.id}
              template={template}
              categoryName={getCategoryName(template.categoryId)}
              onDelete={handleDeleteClick}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-lg border border-slate-200">
          <h3 className="text-lg font-medium text-slate-800 mb-2">No templates found</h3>
          <p className="text-slate-500 mb-6">
            {searchTerm || selectedCategory !== "all"
              ? "Try changing your search or filter criteria"
              : "Create your first template to get started"}
          </p>
          <Link href="/templates/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Create Template
            </Button>
          </Link>
        </div>
      )}
      
      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              template and remove it from your account.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDelete}
              className="bg-red-500 hover:bg-red-600"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
