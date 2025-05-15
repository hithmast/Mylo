import { useState } from "react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { Menu, Bell, HelpCircle, ChevronDown, Mail } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import OrganizationSwitcher from "../organization/organization-switcher";
import UserMenu from "../user/user-menu";

interface TopNavbarProps {
  toggleSidebar: () => void;
}

export default function TopNavbar({ toggleSidebar }: TopNavbarProps) {
  const { user } = useAuth();
  
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="flex items-center justify-between px-4 py-2">
        <div className="flex items-center">
          <button 
            onClick={toggleSidebar}
            className="p-2 rounded-md hover:bg-slate-100 lg:hidden"
            aria-label="Toggle sidebar"
          >
            <Menu className="text-slate-600" />
          </button>
          
          <Link href="/">
            <a className="flex items-center ml-2">
              <div className="bg-primary rounded-md p-1.5">
                <Mail className="text-white text-lg" />
              </div>
              <span className="ml-2 text-xl font-semibold text-primary">TeamMail</span>
            </a>
          </Link>
          
          <OrganizationSwitcher />
        </div>
        
        <div className="flex items-center">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="p-2 rounded-md hover:bg-slate-100 mr-1">
                <Bell className="text-slate-600 h-5 w-5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <div className="p-2 text-center text-sm text-slate-500">
                No new notifications
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="p-2 rounded-md hover:bg-slate-100 mr-1">
                <HelpCircle className="text-slate-600 h-5 w-5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <DropdownMenuItem asChild>
                <a href="#" className="cursor-pointer">Documentation</a>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <a href="#" className="cursor-pointer">FAQs</a>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <a href="#" className="cursor-pointer">Contact Support</a>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
