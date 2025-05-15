import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { formatDate } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { Edit, Users, Trash } from "lucide-react";
import { Link } from "wouter";

interface Organization {
  id: number;
  name: string;
  domain?: string;
  status: string;
  plan: string;
  createdAt: string;
}

export default function OrganizationTable() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [organizationToDelete, setOrganizationToDelete] = useState<number | null>(null);
  
  const itemsPerPage = 10;
  
  // Fetch organizations
  const { data: organizations, isLoading } = useQuery<Organization[]>({
    queryKey: ["/api/organizations"],
  });
  
  // Delete organization mutation
  const deleteOrganizationMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("DELETE", `/api/organizations/${id}`, {});
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/organizations"] });
      toast({
        title: "Organization deleted",
        description: "The organization has been successfully deleted.",
      });
      setDeleteDialogOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to delete organization",
        description: error.message,
        variant: "destructive",
      });
    },
  });
  
  // Calculate pagination
  const totalItems = organizations?.length || 0;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems);
  
  // Get current page items
  const currentItems = organizations?.slice(startIndex, endIndex) || [];
  
  // Generate plan badge
  const getPlanBadge = (plan: string) => {
    switch (plan.toLowerCase()) {
      case 'enterprise':
        return <Badge className="bg-primary/10 text-primary">Enterprise</Badge>;
      case 'pro':
        return <Badge className="bg-blue-500/10 text-blue-500">Pro</Badge>;
      case 'free':
      default:
        return <Badge className="bg-slate-100 text-slate-600">Free</Badge>;
    }
  };
  
  // Generate status badge
  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return <Badge className="bg-green-500/10 text-green-500">Active</Badge>;
      case 'trial':
        return <Badge className="bg-amber-500/10 text-amber-500">Trial</Badge>;
      case 'suspended':
        return <Badge className="bg-red-500/10 text-red-500">Suspended</Badge>;
      case 'pending':
        return <Badge className="bg-blue-500/10 text-blue-500">Pending</Badge>;
      default:
        return <Badge className="bg-slate-100 text-slate-600">{status}</Badge>;
    }
  };
  
  const handleDeleteClick = (id: number) => {
    setOrganizationToDelete(id);
    setDeleteDialogOpen(true);
  };
  
  const confirmDelete = () => {
    if (organizationToDelete) {
      deleteOrganizationMutation.mutate(organizationToDelete);
    }
  };
  
  if (isLoading) {
    return (
      <div className="animate-pulse">
        <div className="h-12 bg-slate-200 rounded mb-4"></div>
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-slate-200 rounded"></div>
          ))}
        </div>
      </div>
    );
  }
  
  if (!organizations || organizations.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg border border-slate-200">
        <h3 className="text-lg font-medium text-slate-800 mb-2">No organizations found</h3>
        <p className="text-slate-500 mb-6">There are no organizations in the system yet.</p>
        <Link href="/admin/organizations/new">
          <Button>Create Organization</Button>
        </Link>
      </div>
    );
  }
  
  return (
    <div>
      <div className="rounded-lg border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50">
              <TableHead>Organization</TableHead>
              <TableHead>Users</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {currentItems.map((org) => (
              <TableRow key={org.id} className="hover:bg-slate-50">
                <TableCell>
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-primary/10 rounded-md flex items-center justify-center mr-3">
                      <span className="text-primary font-semibold">{org.name.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="font-medium text-slate-800">{org.name}</p>
                      <p className="text-xs text-slate-500">{org.domain || '-'}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center">
                    <span className="font-medium text-slate-800">-</span>
                    <span className="ml-1 text-xs text-slate-500">users</span>
                  </div>
                </TableCell>
                <TableCell>{getPlanBadge(org.plan)}</TableCell>
                <TableCell>{getStatusBadge(org.status)}</TableCell>
                <TableCell>{formatDate(org.createdAt)}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end space-x-2">
                    <Button variant="ghost" size="sm" className="text-slate-500 hover:text-primary">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" className="text-slate-500 hover:text-primary">
                      <Users className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-slate-500 hover:text-red-500"
                      onClick={() => handleDeleteClick(org.id)}
                    >
                      <Trash className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <div className="text-sm text-slate-500">
            Showing <span className="font-medium">{startIndex + 1}</span> to{" "}
            <span className="font-medium">{endIndex}</span> of{" "}
            <span className="font-medium">{totalItems}</span> organizations
          </div>
          
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious 
                  href="#" 
                  onClick={(e) => {
                    e.preventDefault();
                    setCurrentPage(prev => Math.max(prev - 1, 1));
                  }}
                  className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                />
              </PaginationItem>
              
              {[...Array(totalPages)].map((_, i) => (
                <PaginationItem key={i}>
                  <PaginationLink
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      setCurrentPage(i + 1);
                    }}
                    isActive={currentPage === i + 1}
                  >
                    {i + 1}
                  </PaginationLink>
                </PaginationItem>
              ))}
              
              <PaginationItem>
                <PaginationNext 
                  href="#" 
                  onClick={(e) => {
                    e.preventDefault();
                    setCurrentPage(prev => Math.min(prev + 1, totalPages));
                  }}
                  className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
      
      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              organization and all associated data including users, templates, and sent emails.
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
