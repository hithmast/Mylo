import { useState } from "react";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Save } from "lucide-react";

export default function Settings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [smtpSettings, setSmtpSettings] = useState({
    host: "",
    port: "587",
    username: "",
    password: "",
    defaultSenderEmail: "",
    defaultSenderName: "",
    useSsl: true
  });
  
  const [isLoading, setIsLoading] = useState(true);
  const [isDarkModeEnabled, setIsDarkModeEnabled] = useState(false);
  const [isCompactModeEnabled, setIsCompactModeEnabled] = useState(false);
  const [isAutoSaveEnabled, setIsAutoSaveEnabled] = useState(true);
  
  // SMTP settings mutation
  const smtpSettingsMutation = useMutation({
    mutationFn: async (data: typeof smtpSettings) => {
      const res = await apiRequest("POST", `/api/organizations/${user?.organizationId}/smtp-settings`, data);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "SMTP settings saved",
        description: "Your email server settings have been updated successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to save SMTP settings",
        description: error.message || "An error occurred while saving SMTP settings",
        variant: "destructive",
      });
    },
  });
  
  // Handle input changes
  const handleSmtpSettingsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setSmtpSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };
  
  // Submit SMTP settings
  const handleSmtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    smtpSettingsMutation.mutate(smtpSettings);
  };
  
  // Toggle handlers
  const handleDarkModeToggle = () => {
    setIsDarkModeEnabled(!isDarkModeEnabled);
    toast({
      title: `Dark mode ${!isDarkModeEnabled ? 'enabled' : 'disabled'}`,
    });
  };
  
  const handleCompactModeToggle = () => {
    setIsCompactModeEnabled(!isCompactModeEnabled);
    toast({
      title: `Compact mode ${!isCompactModeEnabled ? 'enabled' : 'disabled'}`,
    });
  };
  
  const handleAutoSaveToggle = () => {
    setIsAutoSaveEnabled(!isAutoSaveEnabled);
    toast({
      title: `Auto-save ${!isAutoSaveEnabled ? 'enabled' : 'disabled'}`,
    });
  };
  
  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">Settings</h1>
      
      <Tabs defaultValue="general">
        <TabsList className="mb-4">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="email">Email Server</TabsTrigger>
          <TabsTrigger value="advanced">Advanced</TabsTrigger>
        </TabsList>
        
        {/* General Settings */}
        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>
                Configure your application appearance and behavior
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Dark Mode</p>
                  <p className="text-sm text-muted-foreground">
                    Switch between light and dark themes
                  </p>
                </div>
                <Switch 
                  checked={isDarkModeEnabled} 
                  onCheckedChange={handleDarkModeToggle}
                />
              </div>
              
              <Separator />
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Compact Mode</p>
                  <p className="text-sm text-muted-foreground">
                    Use a more compact layout for the interface
                  </p>
                </div>
                <Switch 
                  checked={isCompactModeEnabled} 
                  onCheckedChange={handleCompactModeToggle}
                />
              </div>
              
              <Separator />
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Auto-save Drafts</p>
                  <p className="text-sm text-muted-foreground">
                    Automatically save email drafts while composing
                  </p>
                </div>
                <Switch 
                  checked={isAutoSaveEnabled} 
                  onCheckedChange={handleAutoSaveToggle}
                />
              </div>
              
              <Separator />
              
              <div>
                <p className="font-medium mb-2">Default View</p>
                <div className="flex items-center gap-4">
                  <div className="flex items-center space-x-2">
                    <input type="radio" id="default-view-dashboard" name="default-view" className="h-4 w-4" defaultChecked />
                    <label htmlFor="default-view-dashboard">Dashboard</label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <input type="radio" id="default-view-compose" name="default-view" className="h-4 w-4" />
                    <label htmlFor="default-view-compose">Compose</label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <input type="radio" id="default-view-templates" name="default-view" className="h-4 w-4" />
                    <label htmlFor="default-view-templates">Templates</label>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Email Server Settings */}
        <TabsContent value="email">
          <Card>
            <CardHeader>
              <CardTitle>Email Server Settings</CardTitle>
              <CardDescription>
                Configure your SMTP server for sending emails
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSmtpSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="host">SMTP Server</Label>
                    <Input 
                      id="host"
                      name="host"
                      value={smtpSettings.host}
                      onChange={handleSmtpSettingsChange}
                      placeholder="smtp.example.com"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="port">Port</Label>
                    <Input 
                      id="port"
                      name="port"
                      value={smtpSettings.port}
                      onChange={handleSmtpSettingsChange}
                      placeholder="587"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input 
                      id="username"
                      name="username"
                      value={smtpSettings.username}
                      onChange={handleSmtpSettingsChange}
                      placeholder="your-username"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input 
                      id="password"
                      name="password"
                      type="password"
                      value={smtpSettings.password}
                      onChange={handleSmtpSettingsChange}
                      placeholder="●●●●●●●●"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="defaultSenderEmail">Default Sender Email</Label>
                    <Input 
                      id="defaultSenderEmail"
                      name="defaultSenderEmail"
                      value={smtpSettings.defaultSenderEmail}
                      onChange={handleSmtpSettingsChange}
                      placeholder="no-reply@yourcompany.com"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="defaultSenderName">Default Sender Name</Label>
                    <Input 
                      id="defaultSenderName"
                      name="defaultSenderName"
                      value={smtpSettings.defaultSenderName}
                      onChange={handleSmtpSettingsChange}
                      placeholder="Your Company Name"
                    />
                  </div>
                </div>
                
                <div className="flex items-center space-x-2 mt-4">
                  <input 
                    type="checkbox" 
                    id="useSsl" 
                    name="useSsl"
                    className="h-4 w-4" 
                    checked={smtpSettings.useSsl}
                    onChange={handleSmtpSettingsChange}
                  />
                  <Label htmlFor="useSsl">Use SSL/TLS for secure connection</Label>
                </div>
                
                <div className="flex justify-end mt-6">
                  <Button type="button" variant="outline" className="mr-2">
                    Test Connection
                  </Button>
                  
                  <Button type="submit" disabled={smtpSettingsMutation.isPending}>
                    {smtpSettingsMutation.isPending && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    <Save className="mr-2 h-4 w-4" />
                    Save SMTP Settings
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Advanced Settings */}
        <TabsContent value="advanced">
          <Card>
            <CardHeader>
              <CardTitle>Advanced Settings</CardTitle>
              <CardDescription>
                Configure advanced options for your application
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Developer Mode</p>
                  <p className="text-sm text-muted-foreground">
                    Enable additional debugging information
                  </p>
                </div>
                <Switch />
              </div>
              
              <Separator />
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Analytics</p>
                  <p className="text-sm text-muted-foreground">
                    Collect anonymous usage data to improve the application
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              
              <Separator />
              
              <div>
                <p className="font-medium mb-2">Data Storage</p>
                <p className="text-sm text-muted-foreground mb-4">
                  Configure how long to store email data
                </p>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="keep-sent-emails">Keep sent emails for</Label>
                    <select id="keep-sent-emails" className="w-full rounded-md border border-input px-3 py-2">
                      <option value="30">30 days</option>
                      <option value="60">60 days</option>
                      <option value="90">90 days</option>
                      <option value="180">180 days</option>
                      <option value="365">1 year</option>
                      <option value="forever">Forever</option>
                    </select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="keep-analytics">Keep analytics data for</Label>
                    <select id="keep-analytics" className="w-full rounded-md border border-input px-3 py-2">
                      <option value="30">30 days</option>
                      <option value="60">60 days</option>
                      <option value="90">90 days</option>
                      <option value="180">180 days</option>
                      <option value="365">1 year</option>
                    </select>
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <div>
                <Button variant="destructive">
                  Reset All Settings
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}