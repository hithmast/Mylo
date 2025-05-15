import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import MainLayout from "@/components/layout/main-layout";
import Dashboard from "@/pages/dashboard";
import TemplatesIndex from "@/pages/templates/index";
import TemplateCategories from "@/pages/templates/categories/index";
import TemplatesFavorites from "@/pages/templates/favorites/index";
import NewTemplate from "@/pages/templates/new/index";
import Compose from "@/pages/compose";
import SentEmails from "@/pages/emails/sent";
import ScheduledEmails from "@/pages/emails/scheduled";
import Signatures from "@/pages/signatures/index";
import Contacts from "@/pages/contacts/index";
import Analytics from "@/pages/analytics/index";
import Profile from "@/pages/profile";
import Settings from "@/pages/settings";
import AdminUsers from "@/pages/admin/users";
import AdminOrganizations from "@/pages/admin/organizations";
import Login from "@/pages/auth/login";
import Register from "@/pages/auth/register";
import { AuthProvider } from "@/hooks/use-auth";

// Router component with all routes
function Router() {
  return (
    <Switch>
      {/* Auth routes */}
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      
      {/* Main authenticated routes */}
      <Route path="/">
        <MainLayout>
          <Dashboard />
        </MainLayout>
      </Route>
      
      <Route path="/templates">
        <MainLayout>
          <TemplatesIndex />
        </MainLayout>
      </Route>
      
      <Route path="/templates/categories">
        <MainLayout>
          <TemplateCategories />
        </MainLayout>
      </Route>
      
      <Route path="/templates/favorites">
        <MainLayout>
          <TemplatesFavorites />
        </MainLayout>
      </Route>
      
      <Route path="/templates/new">
        <MainLayout>
          <NewTemplate />
        </MainLayout>
      </Route>
      
      <Route path="/emails/sent">
        <MainLayout>
          <SentEmails />
        </MainLayout>
      </Route>
      
      <Route path="/emails/scheduled">
        <MainLayout>
          <ScheduledEmails />
        </MainLayout>
      </Route>
      
      <Route path="/signatures">
        <MainLayout>
          <Signatures />
        </MainLayout>
      </Route>
      
      <Route path="/contacts">
        <MainLayout>
          <Contacts />
        </MainLayout>
      </Route>
      
      <Route path="/analytics">
        <MainLayout>
          <Analytics />
        </MainLayout>
      </Route>
      
      <Route path="/compose">
        <MainLayout>
          <Compose />
        </MainLayout>
      </Route>
      
      <Route path="/profile">
        <MainLayout>
          <Profile />
        </MainLayout>
      </Route>
      
      <Route path="/settings">
        <MainLayout>
          <Settings />
        </MainLayout>
      </Route>
      
      {/* Admin routes */}
      <Route path="/admin/users">
        <MainLayout>
          <AdminUsers />
        </MainLayout>
      </Route>
      
      <Route path="/admin/organizations">
        <MainLayout>
          <AdminOrganizations />
        </MainLayout>
      </Route>
      
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
