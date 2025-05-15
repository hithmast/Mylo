import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "wouter";

export default function UserMenu() {
  const { user, logout } = useAuth();
  
  if (!user) {
    return null;
  }
  
  const displayName = user.firstName 
    ? `${user.firstName} ${user.lastName || ''}`
    : user.username;
  
  const handleLogout = async () => {
    await logout();
  };
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center hover:bg-slate-100 rounded-md px-2 py-1.5 ml-2">
          <Avatar className="w-8 h-8">
            <AvatarFallback className="bg-primary text-primary-foreground">
              {getInitials(displayName)}
            </AvatarFallback>
          </Avatar>
          
          <div className="ml-2 text-left hidden sm:block">
            <p className="text-sm font-medium text-slate-700">{displayName}</p>
            <p className="text-xs text-slate-500">{user.email}</p>
          </div>
          
          <ChevronDown className="ml-2 h-4 w-4 text-slate-400" />
        </button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent align="end" className="w-64">
        <div className="px-4 py-3 border-b border-slate-200">
          <p className="text-sm font-medium">{displayName}</p>
          <p className="text-xs text-slate-500">{user.email}</p>
        </div>
        
        <DropdownMenuItem asChild>
          <Link href="/profile" className="cursor-pointer">Your Profile</Link>
        </DropdownMenuItem>
        
        <DropdownMenuItem asChild>
          <Link href="/settings" className="cursor-pointer">Settings</Link>
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem 
          onClick={handleLogout}
          className="text-red-500 cursor-pointer"
        >
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
