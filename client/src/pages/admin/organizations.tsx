import React, { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import OrganizationTable from "@/components/organizations/organization-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Building, AlertTriangle } from "lucide-react";

export default function OrganizationsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isAddOrgOpen, setIsAddOrgOpen] = useState(false);
  
  // New organization form state
  const [newOrg, setNewOrg] = useState({
    name: "",
    domain: "",
    status: "active",
    plan: "free",
    defaultSenderEmail: "",
    defaultSenderName: "",
  });
  
  // Create organization mutation
  const createOrgMutation = useMutation({
    mutationFn: async (orgData: typeof newOrg) => {
      const res = await apiRequest("POST", "/api/organizations", orgData);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/organizations"] });
      toast({
        title: "Organization created",
        description: "The organization has been successfully created.",
      });
      setIsAddOrgOpen(false);
      setNewOrg({
        name: "",
        domain: "",
        status: "active",
        plan: "free",
        defaultSenderEmail: "",
        defaultSenderName: "",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create organization",
        description: error.message,
        variant: "destructive",
      });
    },
  });
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewOrg({ ...newOrg, [name]: value });
  };
  
  const handleSelectChange = (field: string, value: string) => {
    setNewOrg({ ...newOrg, [field]: value });
  };
  
  const handleAddOrg = (e: React.FormEvent) => {
    e.preventDefault();
    createOrgMutation.mutate(newOrg);
  };
  
  return (
    <div className="max-w-7xl mx-auto">
      {/* Admin Banner */}
      <div className="bg-amber-50 border border-amber-200 rounded-md p-3 mb-6 flex items-center text-amber-800">
        <AlertTriangle className="h-5 w-5 mr-2" />
        <span className="text-sm">You are viewing this page as a Super Administrator.</span>
      </div>
      
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Organizations</h1>
          <p className="text-sm text-slate-500 mt-1">Manage all organizations in the system</p>
        </div>
        <div className="mt-4 md:mt-0">
          <Dialog open={isAddOrgOpen} onOpenChange={setIsAddOrgOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center">
                <Building className="mr-2 h-4 w-4" /> Add Organization
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Organization</DialogTitle>
                <DialogDescription>
                  Add a new organization to the system. This will create a new tenant.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAddOrg}>
                <div className="grid gap-4 py-4">
                  <div>
                    <Label htmlFor="name">Organization Name</Label>
                    <Input
                      id="name"
                      name="name"
                      value={newOrg.name}
                      onChange={handleInputChange}
                      placeholder="Acme Inc"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="domain">Domain (Optional)</Label>
                    <Input
                      id="domain"
                      name="domain"
                      value={newOrg.domain}
                      onChange={handleInputChange}
                      placeholder="acmeinc.com"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="status">Status</Label>
                      <Select
                        value={newOrg.status}
                        onValueChange={(value) => handleSelectChange("status", value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="suspended">Suspended</SelectItem>
                          <SelectItem value="trial">Trial</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="plan">Plan</Label>
                      <Select
                        value={newOrg.plan}
                        onValueChange={(value) => handleSelectChange("plan", value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select plan" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="free">Free</SelectItem>
                          <SelectItem value="pro">Pro</SelectItem>
                          <SelectItem value="enterprise">Enterprise</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="defaultSenderEmail">Default Sender Email</Label>
                    <Input
                      id="defaultSenderEmail"
                      name="defaultSenderEmail"
                      type="email"
                      value={newOrg.defaultSenderEmail}
                      onChange={handleInputChange}
                      placeholder="team@acmeinc.com"
                    />
                  </div>
                  <div>
                    <Label htmlFor="defaultSenderName">Default Sender Name</Label>
                    <Input
                      id="defaultSenderName"
                      name="defaultSenderName"
                      value={newOrg.defaultSenderName}
                      onChange={handleInputChange}
                      placeholder="Acme Team"
                    />
                  </div>
                  <Alert className="bg-blue-50 border-blue-200 text-blue-800">
                    <AlertTitle className="text-blue-800">Note</AlertTitle>
                    <AlertDescription>
                      After creating the organization, you'll need to create an admin user for it.
                    </AlertDescription>
                  </Alert>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={createOrgMutation.isPending}>
                    {createOrgMutation.isPending ? "Creating..." : "Create Organization"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      
      <OrganizationTable />
    </div>
  );
}
