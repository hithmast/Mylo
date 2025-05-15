import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import {
  Home,
  Mail,
  Send,
  Clock,
  FileText,
  Tag,
  Star,
  PenTool,
  BookUser,
  BarChart2,
  Users,
  Settings,
  Server,
  Building,
  Shield,
  DollarSign,
  HelpCircle
} from "lucide-react";

interface SidebarProps {
  isVisible: boolean;
}

export default function Sidebar({ isVisible }: SidebarProps) {
  const [location] = useLocation();
  const { user } = useAuth();
  
  const isAdmin = user?.role === "admin" || user?.isSuperAdmin;
  const isSuperAdmin = user?.isSuperAdmin;
  
  const isActive = (path: string) => {
    return location === path;
  };

  return (
    <aside 
      id="sidebar" 
      className={cn(
        "w-64 bg-white border-r border-slate-200 flex-shrink-0 lg:block transition-all",
        isVisible ? "block" : "hidden"
      )}
    >
      <div className="h-full flex flex-col">
        <div className="overflow-y-auto flex-1 py-4">
          <nav className="px-2">
            <div className="space-y-1">
              <Link href="/">
                <a className={cn(
                  "flex items-center px-3 py-2 text-sm font-medium rounded-md",
                  isActive("/") 
                    ? "bg-primary/10 text-primary" 
                    : "text-slate-700 hover:bg-slate-100"
                )}>
                  <Home className="w-5 h-5 mr-2" />
                  Dashboard
                </a>
              </Link>
              
              <Link href="/compose">
                <a className={cn(
                  "flex items-center px-3 py-2 text-sm font-medium rounded-md",
                  isActive("/compose") 
                    ? "bg-primary/10 text-primary" 
                    : "text-slate-700 hover:bg-slate-100"
                )}>
                  <Mail className="w-5 h-5 mr-2" />
                  Compose Email
                </a>
              </Link>
              
              <Link href="/emails/sent">
                <a className={cn(
                  "flex items-center px-3 py-2 text-sm font-medium rounded-md",
                  isActive("/emails/sent") 
                    ? "bg-primary/10 text-primary" 
                    : "text-slate-700 hover:bg-slate-100"
                )}>
                  <Send className="w-5 h-5 mr-2" />
                  Sent Emails
                </a>
              </Link>
              
              <Link href="/emails/scheduled">
                <a className={cn(
                  "flex items-center px-3 py-2 text-sm font-medium rounded-md",
                  isActive("/emails/scheduled") 
                    ? "bg-primary/10 text-primary" 
                    : "text-slate-700 hover:bg-slate-100"
                )}>
                  <Clock className="w-5 h-5 mr-2" />
                  Scheduled
                </a>
              </Link>
              
              <div className="pt-3 mt-3 border-t border-slate-200">
                <h3 className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Templates
                </h3>
                <div className="mt-2 space-y-1">
                  <Link href="/templates">
                    <a className={cn(
                      "flex items-center px-3 py-2 text-sm font-medium rounded-md",
                      isActive("/templates") 
                        ? "bg-primary/10 text-primary" 
                        : "text-slate-700 hover:bg-slate-100"
                    )}>
                      <FileText className="w-5 h-5 mr-2" />
                      All Templates
                    </a>
                  </Link>
                  
                  <Link href="/templates/categories">
                    <a className={cn(
                      "flex items-center px-3 py-2 text-sm font-medium rounded-md",
                      isActive("/templates/categories") 
                        ? "bg-primary/10 text-primary" 
                        : "text-slate-700 hover:bg-slate-100"
                    )}>
                      <Tag className="w-5 h-5 mr-2" />
                      Categories
                    </a>
                  </Link>
                  
                  <Link href="/templates/favorites">
                    <a className={cn(
                      "flex items-center px-3 py-2 text-sm font-medium rounded-md",
                      isActive("/templates/favorites") 
                        ? "bg-primary/10 text-primary" 
                        : "text-slate-700 hover:bg-slate-100"
                    )}>
                      <Star className="w-5 h-5 mr-2" />
                      Favorites
                    </a>
                  </Link>
                </div>
              </div>
              
              <div className="pt-3 mt-3 border-t border-slate-200">
                <h3 className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Management
                </h3>
                <div className="mt-2 space-y-1">
                  <Link href="/signatures">
                    <a className={cn(
                      "flex items-center px-3 py-2 text-sm font-medium rounded-md",
                      isActive("/signatures") 
                        ? "bg-primary/10 text-primary" 
                        : "text-slate-700 hover:bg-slate-100"
                    )}>
                      <PenTool className="w-5 h-5 mr-2" />
                      Signatures
                    </a>
                  </Link>
                  
                  <Link href="/contacts">
                    <a className={cn(
                      "flex items-center px-3 py-2 text-sm font-medium rounded-md",
                      isActive("/contacts") 
                        ? "bg-primary/10 text-primary" 
                        : "text-slate-700 hover:bg-slate-100"
                    )}>
                      <BookUser className="w-5 h-5 mr-2" />
                      Contacts
                    </a>
                  </Link>
                  
                  <Link href="/analytics">
                    <a className={cn(
                      "flex items-center px-3 py-2 text-sm font-medium rounded-md",
                      isActive("/analytics") 
                        ? "bg-primary/10 text-primary" 
                        : "text-slate-700 hover:bg-slate-100"
                    )}>
                      <BarChart2 className="w-5 h-5 mr-2" />
                      Analytics
                    </a>
                  </Link>
                </div>
              </div>
              
              {isAdmin && (
                <div className="pt-3 mt-3 border-t border-slate-200">
                  <h3 className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Admin
                  </h3>
                  <div className="mt-2 space-y-1">
                    <Link href="/admin/users">
                      <a className={cn(
                        "flex items-center px-3 py-2 text-sm font-medium rounded-md",
                        isActive("/admin/users") 
                          ? "bg-primary/10 text-primary" 
                          : "text-slate-700 hover:bg-slate-100"
                      )}>
                        <Users className="w-5 h-5 mr-2" />
                        Users
                      </a>
                    </Link>
                    
                    <Link href="/admin/settings">
                      <a className={cn(
                        "flex items-center px-3 py-2 text-sm font-medium rounded-md",
                        isActive("/admin/settings") 
                          ? "bg-primary/10 text-primary" 
                          : "text-slate-700 hover:bg-slate-100"
                      )}>
                        <Settings className="w-5 h-5 mr-2" />
                        Settings
                      </a>
                    </Link>
                    
                    <Link href="/admin/smtp">
                      <a className={cn(
                        "flex items-center px-3 py-2 text-sm font-medium rounded-md",
                        isActive("/admin/smtp") 
                          ? "bg-primary/10 text-primary" 
                          : "text-slate-700 hover:bg-slate-100"
                      )}>
                        <Server className="w-5 h-5 mr-2" />
                        SMTP Setup
                      </a>
                    </Link>
                  </div>
                </div>
              )}
              
              {isSuperAdmin && (
                <div className="pt-3 mt-3 border-t border-slate-200">
                  <h3 className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider bg-amber-100 text-amber-800 rounded-md">
                    Super Admin
                  </h3>
                  <div className="mt-2 space-y-1">
                    <Link href="/admin/organizations">
                      <a className={cn(
                        "flex items-center px-3 py-2 text-sm font-medium rounded-md",
                        isActive("/admin/organizations") 
                          ? "bg-primary/10 text-primary" 
                          : "text-slate-700 hover:bg-slate-100"
                      )}>
                        <Building className="w-5 h-5 mr-2" />
                        Organizations
                      </a>
                    </Link>
                    
                    <Link href="/admin/global-settings">
                      <a className={cn(
                        "flex items-center px-3 py-2 text-sm font-medium rounded-md",
                        isActive("/admin/global-settings") 
                          ? "bg-primary/10 text-primary" 
                          : "text-slate-700 hover:bg-slate-100"
                      )}>
                        <Shield className="w-5 h-5 mr-2" />
                        Global Settings
                      </a>
                    </Link>
                    
                    <Link href="/admin/billing">
                      <a className={cn(
                        "flex items-center px-3 py-2 text-sm font-medium rounded-md",
                        isActive("/admin/billing") 
                          ? "bg-primary/10 text-primary" 
                          : "text-slate-700 hover:bg-slate-100"
                      )}>
                        <DollarSign className="w-5 h-5 mr-2" />
                        Billing
                      </a>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </nav>
        </div>
        
        <div className="p-4 border-t border-slate-200">
          <div className="bg-slate-50 p-3 rounded-lg">
            <h4 className="font-medium text-sm">Need help?</h4>
            <p className="text-xs text-slate-600 mt-1">Check our documentation or contact support for assistance.</p>
            <a href="#" className="block mt-2 text-xs text-primary font-medium">View Documentation</a>
          </div>
        </div>
      </div>
    </aside>
  );
}
