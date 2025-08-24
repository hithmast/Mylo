import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { getQueryFn, apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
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
  MoreHorizontal, 
  Plus, 
  Edit, 
  Copy, 
  Trash2, 
  CheckCircle,
  PenTool,
  Check,
  Loader2,
  Info
} from "lucide-react";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";

// Signature schema for form validation
const signatureSchema = z.object({
  name: z.string().min(1, "Signature name is required").max(50, "Signature name must be less than 50 characters"),
  content: z.string().min(1, "Signature content is required"),
  isDefault: z.boolean().optional().default(false),
});

type SignatureFormValues = z.infer<typeof signatureSchema>;

export default function Signatures() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedSignature, setSelectedSignature] = useState<any>(null);
  const [htmlPreview, setHtmlPreview] = useState(false);
  
  // Form for creating/editing signatures
  const form = useForm<SignatureFormValues>({
    resolver: zodResolver(signatureSchema),
    defaultValues: {
      name: "",
      content: "",
      isDefault: false,
    },
  });
  
  interface Signature {
    id: number;
    name: string;
    content: string;
    isDefault: boolean;
    userId: number;
    createdAt: string;
    updatedAt: string;
  }
  
  // Fetch user signatures
  const { data: signatures, isLoading, error } = useQuery<Signature[]>({
    queryKey: ["/api/signatures"],
    queryFn: getQueryFn({ on401: "throw" }),
    enabled: !!user,
  });
  
  // Create signature mutation
  const createSignatureMutation = useMutation({
    mutationFn: async (data: SignatureFormValues) => {
      const res = await apiRequest("POST", "/api/signatures", {
        ...data,
        userId: user?.id,
        organizationId: user?.organizationId, 
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/signatures"] });
      setIsCreateDialogOpen(false);
      form.reset();
      toast({
        title: "Signature created",
        description: "Your email signature has been created successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create signature",
        description: error.message || "An error occurred while creating the signature.",
        variant: "destructive",
      });
    },
  });
  
  // Update signature mutation
  const updateSignatureMutation = useMutation({
    mutationFn: async (data: SignatureFormValues & { id: number }) => {
      const { id, ...values } = data;
      const res = await apiRequest("PATCH", `/api/signatures/${id}`, values);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/signatures"] });
      setIsEditDialogOpen(false);
      setSelectedSignature(null);
      form.reset();
      toast({
        title: "Signature updated",
        description: "Your email signature has been updated successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update signature",
        description: error.message || "An error occurred while updating the signature.",
        variant: "destructive",
      });
    },
  });
  
  // Delete signature mutation
  const deleteSignatureMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/signatures/${id}`, {});
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/signatures"] });
      setIsDeleteDialogOpen(false);
      setSelectedSignature(null);
      toast({
        title: "Signature deleted",
        description: "The email signature has been deleted successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to delete signature",
        description: error.message || "An error occurred while deleting the signature.",
        variant: "destructive",
      });
    },
  });
  
  // Set default signature mutation
  const setDefaultMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("POST", `/api/signatures/${id}/default`, {});
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/signatures"] });
      toast({
        title: "Default signature updated",
        description: "Your default email signature has been updated.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update default signature",
        description: error.message || "An error occurred while updating the default signature.",
        variant: "destructive",
      });
    },
  });
  
  // Handle form submission for creating signatures
  const onCreateSubmit = (values: SignatureFormValues) => {
    createSignatureMutation.mutate(values);
  };
  
  // Handle form submission for editing signatures
  const onEditSubmit = (values: SignatureFormValues) => {
    if (selectedSignature) {
      updateSignatureMutation.mutate({
        id: selectedSignature.id,
        ...values,
      });
    }
  };
  
  // Handle signature edit click
  const handleEditClick = (signature: Signature) => {
    setSelectedSignature(signature);
    form.reset({
      name: signature.name,
      content: signature.content,
      isDefault: signature.isDefault,
    });
    setIsEditDialogOpen(true);
  };
  
  // Handle signature delete click
  const handleDeleteClick = (signature: Signature) => {
    setSelectedSignature(signature);
    setIsDeleteDialogOpen(true);
  };
  
  // Handle setting default signature
  const handleSetDefault = (signature: Signature) => {
    setDefaultMutation.mutate(signature.id);
  };
  
  // Confirm signature deletion
  const confirmDelete = () => {
    if (selectedSignature) {
      deleteSignatureMutation.mutate(selectedSignature.id);
    }
  };
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }
  
  // For demo purposes, create some sample signatures if no data is available
  const demoSignatures = [
    {
      id: 1,
      name: "Professional Signature",
      content: "<div style='font-family: Arial, sans-serif;'><p><strong>John Doe</strong><br>Marketing Director<br>Example Company</p><p>Email: john.doe@example.com<br>Phone: (555) 123-4567</p><p style='color: #777;'>This email and any files transmitted with it are confidential...</p></div>",
      isDefault: true,
      userId: 1,
      createdAt: "2023-03-15T10:30:00Z",
      updatedAt: "2023-04-10T14:20:00Z"
    },
    {
      id: 2,
      name: "Simple Signature",
      content: "<div style='font-family: Arial, sans-serif;'><p>John Doe<br>john.doe@example.com<br>(555) 123-4567</p></div>",
      isDefault: false,
      userId: 1,
      createdAt: "2023-02-05T09:15:00Z",
      updatedAt: "2023-02-05T09:15:00Z"
    },
    {
      id: 3,
      name: "With Social Media",
      content: "<div style='font-family: Arial, sans-serif;'><p><strong>John Doe</strong><br>Marketing Director</p><p>Email: john.doe@example.com<br>Phone: (555) 123-4567</p><p>Follow us: <a href='#'>Twitter</a> | <a href='#'>LinkedIn</a> | <a href='#'>Facebook</a></p></div>",
      isDefault: false,
      userId: 1,
      createdAt: "2023-04-22T11:45:00Z",
      updatedAt: "2023-04-22T11:45:00Z"
    }
  ];
  
  const displaySignatures = (signatures ?? []).length > 0 ? signatures ?? [] : demoSignatures;
  
  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <h1 className="text-3xl font-bold">Email Signatures</h1>
        
        <div className="mt-4 sm:mt-0">
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                New Signature
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Signature</DialogTitle>
                <DialogDescription>
                  Create a new email signature to use in your emails.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onCreateSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Signature Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Professional, Simple, Work" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center justify-between">
                          <FormLabel>Signature Content</FormLabel>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-500">Show HTML</span>
                            <Switch
                              checked={htmlPreview}
                              onCheckedChange={setHtmlPreview}
                            />
                          </div>
                        </div>
                        <FormControl>
                          {htmlPreview ? (
                            <textarea
                              className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 font-mono"
                              placeholder="<p>Your Name</p><p>Your Title</p><p>Your Contact Info</p>"
                              {...field}
                            />
                          ) : (
                            <div className="border rounded-md p-4">
                              <div 
                                className="min-h-[120px] prose prose-sm max-w-none"
                                dangerouslySetInnerHTML={{ __html: field.value }} 
                              />
                              <textarea
                                className="sr-only"
                                {...field}
                              />
                            </div>
                          )}
                        </FormControl>
                        <FormDescription>
                          Enter the HTML content for your signature. Include your name, title, contact information, and any other relevant details.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="isDefault"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Set as Default</FormLabel>
                          <FormDescription>
                            Make this your default signature for all emails.
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  
                  <DialogFooter>
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => {
                        form.reset();
                        setIsCreateDialogOpen(false);
                      }}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit"
                      disabled={createSignatureMutation.isPending}
                    >
                      {createSignatureMutation.isPending && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Create Signature
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displaySignatures.length === 0 ? (
          <div className="col-span-full p-8 text-center border rounded-lg">
            <PenTool className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
            <h3 className="mt-2 text-lg font-semibold">No signatures found</h3>
            <p className="text-sm text-muted-foreground">
              Create your first email signature to get started.
            </p>
            
            <Button 
              className="mt-4" 
              onClick={() => setIsCreateDialogOpen(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              New Signature
            </Button>
          </div>
        ) : (
          displaySignatures.map((signature) => (
            <Card key={signature.id} className="relative">
              {signature.isDefault && (
                <Badge className="absolute top-4 right-4 bg-primary text-white">
                  <Check className="w-3 h-3 mr-1" />
                  Default
                </Badge>
              )}
              
              <CardHeader>
                <CardTitle className="flex items-center">
                  <span>{signature.name}</span>
                </CardTitle>
                <CardDescription>
                  Last updated: {new Date(signature.updatedAt).toLocaleDateString()}
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                <div className="border rounded-md p-4 max-h-[200px] overflow-auto">
                  <div 
                    className="prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{ __html: signature.content }} 
                  />
                </div>
              </CardContent>
              
              <CardFooter className="flex justify-between">
                <div>
                  {!signature.isDefault && (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleSetDefault(signature)}
                      disabled={setDefaultMutation.isPending}
                    >
                      {setDefaultMutation.isPending && (
                        <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                      )}
                      Set as Default
                    </Button>
                  )}
                </div>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleEditClick(signature)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => {
                      form.reset({
                        name: `${signature.name} (Copy)`,
                        content: signature.content,
                        isDefault: false,
                      });
                      setIsCreateDialogOpen(true);
                    }}>
                      <Copy className="mr-2 h-4 w-4" />
                      Duplicate
                    </DropdownMenuItem>
                    {!signature.isDefault && (
                      <DropdownMenuItem 
                        className="text-destructive"
                        onClick={() => handleDeleteClick(signature)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardFooter>
            </Card>
          ))
        )}
      </div>
      
      {/* Edit Signature Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Signature</DialogTitle>
            <DialogDescription>
              Update your email signature details.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onEditSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Signature Name</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel>Signature Content</FormLabel>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500">Show HTML</span>
                        <Switch
                          checked={htmlPreview}
                          onCheckedChange={setHtmlPreview}
                        />
                      </div>
                    </div>
                    <FormControl>
                      {htmlPreview ? (
                        <textarea
                          className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 font-mono"
                          {...field}
                        />
                      ) : (
                        <div className="border rounded-md p-4">
                          <div 
                            className="min-h-[120px] prose prose-sm max-w-none"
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
              
              <FormField
                control={form.control}
                name="isDefault"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Set as Default</FormLabel>
                      <FormDescription>
                        Make this your default signature for all emails.
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              
              <DialogFooter>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => {
                    setIsEditDialogOpen(false);
                    setSelectedSignature(null);
                    form.reset();
                  }}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  disabled={updateSignatureMutation.isPending}
                >
                  {updateSignatureMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Save Changes
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Delete Signature Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Signature</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the signature "{selectedSignature?.name}"?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => {
                setIsDeleteDialogOpen(false);
                setSelectedSignature(null);
              }}
            >
              Cancel
            </Button>
            <Button 
              type="button"
              variant="destructive"
              disabled={deleteSignatureMutation.isPending}
              onClick={confirmDelete}
            >
              {deleteSignatureMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Delete Signature
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}