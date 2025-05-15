import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Send } from "lucide-react";

interface Template {
  id: number;
  name: string;
  categoryId: number | null;
  usageCount: number;
  category?: {
    name: string;
  };
}

export default function PopularTemplates() {
  const { data: templates, isLoading } = useQuery<Template[]>({
    queryKey: ["/api/templates/popular"],
  });
  
  const { data: categories } = useQuery<{ id: number; name: string }[]>({
    queryKey: ["/api/template-categories"],
  });
  
  // Find category name by ID
  const getCategoryName = (categoryId: number | null) => {
    if (!categoryId || !categories) return "Uncategorized";
    const category = categories.find(c => c.id === categoryId);
    return category ? category.name : "Uncategorized";
  };
  
  if (isLoading) {
    return (
      <Card>
        <CardHeader className="py-4 px-4">
          <h2 className="text-lg font-medium text-slate-800">Popular Templates</h2>
        </CardHeader>
        <CardContent className="px-4 py-0">
          <div className="animate-pulse space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="p-3 border border-slate-200 rounded-md">
                <div className="h-4 bg-slate-200 rounded w-1/3 mb-3"></div>
                <div className="h-3 bg-slate-200 rounded w-1/4"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }
  
  if (!templates || templates.length === 0) {
    return (
      <Card>
        <CardHeader className="py-4 px-4 flex justify-between items-center">
          <h2 className="text-lg font-medium text-slate-800">Popular Templates</h2>
          <Link href="/templates">
            <Button variant="link" className="text-primary p-0">View All</Button>
          </Link>
        </CardHeader>
        <CardContent className="p-8 text-center">
          <p className="text-slate-500">No templates created yet.</p>
          <Link href="/templates/new">
            <Button variant="default" className="mt-4">Create Template</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card>
      <CardHeader className="py-4 px-4 flex justify-between items-center border-b border-slate-200">
        <h2 className="text-lg font-medium text-slate-800">Popular Templates</h2>
        <Link href="/templates">
          <Button variant="link" className="text-primary p-0">View All</Button>
        </Link>
      </CardHeader>
      <CardContent className="p-4 space-y-3">
        {templates.map((template) => (
          <div 
            key={template.id} 
            className="p-3 border border-slate-200 rounded-md hover:border-primary/30 hover:bg-slate-50 transition-colors"
          >
            <div className="flex items-start justify-between">
              <div>
                <h4 className="font-medium text-slate-800">{template.name}</h4>
                <p className="text-xs text-slate-500 mt-1">{getCategoryName(template.categoryId)}</p>
              </div>
              <div className="flex">
                <span className="bg-slate-100 text-slate-600 text-xs px-2 py-1 rounded-full flex items-center">
                  <Send className="h-3 w-3 mr-1" /> 
                  <span>{template.usageCount}</span>
                </span>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
      <CardFooter className="p-4 border-t border-slate-200">
        <Link href="/templates/new" className="w-full">
          <Button variant="ghost" className="w-full">
            <Plus className="h-4 w-4 mr-1" /> Create New Template
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
