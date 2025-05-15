import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { ChevronDown, Plus } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

interface Organization {
  id: number;
  name: string;
  domain?: string;
  status: string;
  plan: string;
}

export default function OrganizationSwitcher() {
  const { user } = useAuth();
  const [currentOrg, setCurrentOrg] = useState<Organization | null>(null);
  const [userOrgs, setUserOrgs] = useState<Organization[]>([]);
  
  // Get current organization
  const { data: orgData, isLoading: isOrgLoading } = useQuery({
    queryKey: ["/api/organizations/current"],
    enabled: !!user,
  });
  
  // In a real app, we would also fetch all organizations the user belongs to
  // For the demo, we'll just use the current one
  useEffect(() => {
    if (orgData) {
      setCurrentOrg(orgData);
      setUserOrgs([orgData]);
    }
  }, [orgData]);
  
  // In a real app, this would handle switching to a different organization
  const switchOrganization = (orgId: number) => {
    console.log("Switching to organization:", orgId);
    // This would typically change the active organization in the backend session
    // Then reload the page or refetch all data
  };
  
  if (isOrgLoading || !currentOrg) {
    return (
      <div className="ml-6 h-8 w-32 bg-slate-100 animate-pulse rounded-md"></div>
    );
  }
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="ml-6 flex items-center bg-slate-100 hover:bg-slate-200 rounded-md px-3 py-1.5 text-sm font-medium text-slate-700">
          <span>{currentOrg.name}</span>
          <ChevronDown className="ml-2 h-4 w-4" />
        </button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent className="w-64">
        <div className="px-3 py-2 border-b border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase">Your Organizations</p>
        </div>
        
        {userOrgs.map((org) => (
          <DropdownMenuItem 
            key={org.id} 
            onClick={() => switchOrganization(org.id)}
            className="flex items-center justify-between px-3 py-2"
          >
            <span className="text-sm">{org.name}</span>
            {org.id === currentOrg.id && (
              <Badge variant="secondary" className="bg-primary/10 text-primary text-xs">
                Current
              </Badge>
            )}
          </DropdownMenuItem>
        ))}
        
        <DropdownMenuSeparator />
        
        {user?.isSuperAdmin && (
          <DropdownMenuItem asChild>
            <Link href="/admin/organizations/new" className="px-3 py-2 text-sm text-primary cursor-pointer flex items-center">
              <Plus className="h-4 w-4 mr-1" />
              Create Organization
            </Link>
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// Import Link component at the top
import { Link } from "wouter";
