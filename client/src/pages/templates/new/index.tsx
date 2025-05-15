import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { COMMON_PLACEHOLDERS, extractPlaceholders } from "@/lib/placeholders";

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  Form, 
  FormControl, 
  FormDescription, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Bold, 
  Italic, 
  Underline, 
  List, 
  ListOrdered, 
  Link as LinkIcon, 
  Image, 
  Tags,
  Check,
  Save,
  FileText,
  ArrowLeft,
  Loader2,
  Plus,
  X,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Type
} from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";

// Template schema for form validation
const templateSchema = z.object({
  name: z.string().min(1, "Template name is required").max(100, "Template name must be less than 100 characters"),
  subject: z.string().min(1, "Subject line is required"),
  content: z.string().min(1, "Content is required"),
  categoryId: z.string().optional(),
  description: z.string().optional(),
});

type TemplateFormValues = z.infer<typeof templateSchema>;

export default function NewTemplate() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [_, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState("edit");
  const [detectedPlaceholders, setDetectedPlaceholders] = useState<string[]>([]);
  const [htmlPreview, setHtmlPreview] = useState(false);
  const [showNewCategoryDialog, setShowNewCategoryDialog] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  
  // Form for creating templates
  const form = useForm<TemplateFormValues>({
    resolver: zodResolver(templateSchema),
    defaultValues: {
      name: "",
      subject: "",
      content: "<p>Dear recipient,</p><p><br></p><p>Your message here...</p><p><br></p><p>Best regards,</p><p>Sender</p>",
      categoryId: "",
      description: "",
    },
  });

  // Watch content for placeholders
  const content = form.watch("content");
  
  // Create template mutation
  const createTemplateMutation = useMutation({
    mutationFn: async (data: TemplateFormValues) => {
      const res = await apiRequest("POST", "/api/templates", {
        ...data,
        organizationId: user?.organizationId,
      });
      return await res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/templates"] });
      toast({
        title: "Template created",
        description: "Your email template has been created successfully.",
      });
      navigate(`/templates/${data.id}`);
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create template",
        description: error.message || "An error occurred while creating the template.",
        variant: "destructive",
      });
    },
  });
  
  // Create category mutation
  const createCategoryMutation = useMutation({
    mutationFn: async (name: string) => {
      const res = await apiRequest("POST", "/api/template-categories", {
        name,
        organizationId: user?.organizationId,
      });
      return await res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/template-categories"] });
      form.setValue("categoryId", data.id.toString());
      setShowNewCategoryDialog(false);
      setNewCategoryName("");
      toast({
        title: "Category created",
        description: "The new category has been created successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create category",
        description: error.message || "An error occurred while creating the category.",
        variant: "destructive",
      });
    },
  });
  
  // Handle form submission
  const onSubmit = (values: TemplateFormValues) => {
    createTemplateMutation.mutate({
      ...values,
      categoryId: values.categoryId || undefined,
    });
  };
  
  // Editor actions - these would connect to a proper rich text editor in a real implementation
  const handleBold = () => {
    const currentContent = form.getValues("content");
    form.setValue("content", currentContent + "<strong>Bold text</strong>");
  };
  
  const handleItalic = () => {
    const currentContent = form.getValues("content");
    form.setValue("content", currentContent + "<em>Italic text</em>");
  };
  
  const handleUnderline = () => {
    const currentContent = form.getValues("content");
    form.setValue("content", currentContent + "<u>Underlined text</u>");
  };
  
  const handleList = () => {
    const currentContent = form.getValues("content");
    form.setValue("content", currentContent + "<ul><li>List item 1</li><li>List item 2</li></ul>");
  };
  
  const handleOrderedList = () => {
    const currentContent = form.getValues("content");
    form.setValue("content", currentContent + "<ol><li>Step 1</li><li>Step 2</li></ol>");
  };
  
  const handleLink = () => {
    const currentContent = form.getValues("content");
    form.setValue("content", currentContent + '<a href="https://example.com">Link text</a>');
  };
  
  const handleImage = () => {
    const currentContent = form.getValues("content");
    form.setValue("content", currentContent + '<img src="https://example.com/image.jpg" alt="Image description" style="max-width: 100%;" />');
  };
  
  const handleInsertPlaceholder = (placeholder: string) => {
    const currentContent = form.getValues("content");
    form.setValue("content", currentContent + `{{${placeholder}}}`);
  };
  
  // Handle new category submission
  const handleCreateCategory = () => {
    if (newCategoryName.trim()) {
      createCategoryMutation.mutate(newCategoryName);
    }
  };
  
  return (
    <div className="container mx-auto py-8">
      <div className="flex items-center mb-6">
        <Button variant="ghost" onClick={() => navigate("/templates")} className="mr-2">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Templates
        </Button>
        <h1 className="text-3xl font-bold">Create New Template</h1>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Create New Email Template</CardTitle>
              <CardDescription>Create a reusable email template for your team</CardDescription>
            </CardHeader>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <CardContent className="space-y-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Template Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Weekly Newsletter, Sales Follow-up" {...field} />
                        </FormControl>
                        <FormDescription>
                          A descriptive name to identify this template.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="subject"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Subject Line</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Your Weekly Update" {...field} />
                        </FormControl>
                        <FormDescription>
                          The subject line of emails using this template.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description (Optional)</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Brief description of when and how to use this template" 
                            {...field} 
                            value={field.value || ""}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div>
                    <FormLabel>Email Content</FormLabel>
                    <div className="border rounded-md">
                      <div className="flex items-center gap-1 p-1 border-b">
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8"
                          onClick={handleBold}
                        >
                          <Bold className="h-4 w-4" />
                        </Button>
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8"
                          onClick={handleItalic}
                        >
                          <Italic className="h-4 w-4" />
                        </Button>
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8"
                          onClick={handleUnderline}
                        >
                          <Underline className="h-4 w-4" />
                        </Button>
                        <Separator orientation="vertical" className="mx-1 h-6" />
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8"
                          onClick={handleList}
                        >
                          <List className="h-4 w-4" />
                        </Button>
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8"
                          onClick={handleOrderedList}
                        >
                          <ListOrdered className="h-4 w-4" />
                        </Button>
                        <Separator orientation="vertical" className="mx-1 h-6" />
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8"
                          onClick={handleLink}
                        >
                          <LinkIcon className="h-4 w-4" />
                        </Button>
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8"
                          onClick={handleImage}
                        >
                          <Image className="h-4 w-4" />
                        </Button>
                        <div className="flex items-center ml-auto mr-2">
                          <span className="text-xs text-slate-500 mr-2">HTML Mode</span>
                          <Switch
                            checked={htmlPreview}
                            onCheckedChange={setHtmlPreview}
                          />
                        </div>
                      </div>
                      
                      <FormField
                        control={form.control}
                        name="content"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              {htmlPreview ? (
                                <textarea
                                  className="flex w-full min-h-[350px] rounded-md border-0 bg-transparent px-3 py-2 text-sm shadow-none focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 font-mono"
                                  {...field}
                                />
                              ) : (
                                <div className="relative">
                                  <div 
                                    className="min-h-[350px] prose max-w-none p-4"
                                    dangerouslySetInnerHTML={{ __html: field.value }} 
                                  />
                                  <textarea
                                    className="sr-only"
                                    {...field}
                                  />
                                </div>
                              )}
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </CardContent>
                
                <CardFooter className="flex justify-between">
                  <Button variant="outline" type="button" onClick={() => navigate("/templates")}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createTemplateMutation.isPending}>
                    {createTemplateMutation.isPending && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    <Save className="mr-2 h-4 w-4" />
                    Save Template
                  </Button>
                </CardFooter>
              </form>
            </Form>
          </Card>
        </div>
        
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Placeholders</CardTitle>
              <CardDescription>
                Insert dynamic content in your template using placeholders.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium mb-2">Recipient Information</p>
                  <div className="flex flex-wrap gap-2">
                    {COMMON_PLACEHOLDERS.filter(p => p.category === 'recipient').map((placeholder) => (
                      <Badge 
                        key={placeholder.name} 
                        variant="outline" 
                        className="cursor-pointer hover:bg-slate-100"
                        onClick={() => handleInsertPlaceholder(placeholder.name)}
                      >
                        <Plus className="w-3 h-3 mr-1" />
                        {`{{${placeholder.name}}}`}
                      </Badge>
                    ))}
                  </div>
                </div>
                
                <div>
                  <p className="text-sm font-medium mb-2">Sender Information</p>
                  <div className="flex flex-wrap gap-2">
                    {COMMON_PLACEHOLDERS.filter(p => p.category === 'sender').map((placeholder) => (
                      <Badge 
                        key={placeholder.name} 
                        variant="outline" 
                        className="cursor-pointer hover:bg-slate-100"
                        onClick={() => handleInsertPlaceholder(placeholder.name)}
                      >
                        <Plus className="w-3 h-3 mr-1" />
                        {`{{${placeholder.name}}}`}
                      </Badge>
                    ))}
                  </div>
                </div>
                
                <div>
                  <p className="text-sm font-medium mb-2">Meeting Information</p>
                  <div className="flex flex-wrap gap-2">
                    {COMMON_PLACEHOLDERS.filter(p => p.category === 'meeting').map((placeholder) => (
                      <Badge 
                        key={placeholder.name} 
                        variant="outline" 
                        className="cursor-pointer hover:bg-slate-100"
                        onClick={() => handleInsertPlaceholder(placeholder.name)}
                      >
                        <Plus className="w-3 h-3 mr-1" />
                        {`{{${placeholder.name}}}`}
                      </Badge>
                    ))}
                  </div>
                </div>
                
                <div>
                  <p className="text-sm font-medium mb-2">Project Information</p>
                  <div className="flex flex-wrap gap-2">
                    {COMMON_PLACEHOLDERS.filter(p => p.category === 'project').map((placeholder) => (
                      <Badge 
                        key={placeholder.name} 
                        variant="outline" 
                        className="cursor-pointer hover:bg-slate-100"
                        onClick={() => handleInsertPlaceholder(placeholder.name)}
                      >
                        <Plus className="w-3 h-3 mr-1" />
                        {`{{${placeholder.name}}}`}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Tips for Great Templates</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-2">
                  <Type className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Use clear subject lines</p>
                    <p className="text-sm text-slate-500">Make your subject line specific and relevant to increase open rates.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-2">
                  <Tags className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Personalize with placeholders</p>
                    <p className="text-sm text-slate-500">Use placeholders to make emails feel personalized.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-2">
                  <FileText className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Keep it concise</p>
                    <p className="text-sm text-slate-500">Shorter emails are more likely to be read and get responses.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-2">
                  <Bold className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Use formatting sparingly</p>
                    <p className="text-sm text-slate-500">Bold or italics can emphasize important points, but don't overuse them.</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}