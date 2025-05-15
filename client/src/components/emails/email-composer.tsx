import React, { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { extractPlaceholders } from "@/lib/placeholders";
import PlaceholderInput from "./placeholder-input";
import { 
  Bold, 
  Italic, 
  Underline, 
  List, 
  ListOrdered, 
  Link as LinkIcon, 
  Image, 
  Tags,
  Save,
  Clock,
  Send,
  X,
  ChevronDown,
  FileText,
  AlertCircle,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { COMMON_PLACEHOLDERS, getPlaceholderTag } from "@/lib/placeholders";

interface Template {
  id: number;
  name: string;
  subject: string;
  content: string;
  categoryId: number | null;
}

interface Signature {
  id: number;
  name: string;
  content: string;
  isDefault: boolean;
}

interface EmailComposerProps {
  initialTemplateId?: number;
}

export default function EmailComposer({ initialTemplateId }: EmailComposerProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  
  // Form state
  const [from, setFrom] = useState<string>("");
  const [recipients, setRecipients] = useState<string[]>([]);
  const [newRecipient, setNewRecipient] = useState<string>("");
  const [cc, setCc] = useState<string[]>([]);
  const [bcc, setBcc] = useState<string[]>([]);
  const [subject, setSubject] = useState<string>("");
  const [content, setContent] = useState<string>("");
  const [showCcBcc, setShowCcBcc] = useState<boolean>(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(initialTemplateId || null);
  const [selectedSignatureId, setSelectedSignatureId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<string>("all");
  const [placeholders, setPlaceholders] = useState<string[]>([]);
  const [placeholderValues, setPlaceholderValues] = useState<Record<string, string>>({});
  
  // Fetch templates
  const { data: templates } = useQuery<Template[]>({
    queryKey: ["/api/templates"],
  });
  
  // Fetch categories
  const { data: categories } = useQuery<{ id: number, name: string }[]>({
    queryKey: ["/api/template-categories"],
  });
  
  // Fetch signatures
  const { data: signatures } = useQuery<Signature[]>({
    queryKey: ["/api/signatures"],
  });
  
  // Fetch organization data for default sender
  const { data: organization } = useQuery({
    queryKey: ["/api/organizations/current"],
  });
  
  // Set default sender when org data is loaded
  useEffect(() => {
    if (organization && user) {
      setFrom(organization.defaultSenderEmail || user.email);
    }
  }, [organization, user]);
  
  // Set default signature when signatures are loaded
  useEffect(() => {
    if (signatures && signatures.length > 0) {
      const defaultSig = signatures.find(sig => sig.isDefault);
      setSelectedSignatureId(defaultSig ? defaultSig.id : signatures[0].id);
    }
  }, [signatures]);
  
  // Load template when selected
  useEffect(() => {
    if (selectedTemplateId && templates) {
      const template = templates.find(t => t.id === selectedTemplateId);
      if (template) {
        setSubject(template.subject || "");
        setContent(template.content || "");
        
        // Extract placeholders
        const extractedPlaceholders = extractPlaceholders(template.content);
        setPlaceholders(extractedPlaceholders);
        
        // Initialize placeholder values
        const initialValues: Record<string, string> = {};
        extractedPlaceholders.forEach(p => {
          initialValues[p] = placeholderValues[p] || "";
        });
        setPlaceholderValues(initialValues);
      }
    }
  }, [selectedTemplateId, templates]);
  
  // Add signature to content when selected
  useEffect(() => {
    if (selectedSignatureId && signatures) {
      const signature = signatures.find(s => s.id === selectedSignatureId);
      if (signature && content) {
        // Check if content already has a signature
        if (!content.includes("<div class=\"signature\">")) {
          setContent(prevContent => {
            return `${prevContent}\n\n<div class="signature">${signature.content}</div>`;
          });
        } else {
          // Replace existing signature
          setContent(prevContent => {
            return prevContent.replace(
              /<div class="signature">.*?<\/div>/s,
              `<div class="signature">${signature.content}</div>`
            );
          });
        }
      }
    }
  }, [selectedSignatureId, signatures]);
  
  // Send email mutation
  const sendEmailMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/emails/send", data);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Email sent successfully",
        description: "Your email has been sent.",
      });
      
      // Reset form
      setRecipients([]);
      setNewRecipient("");
      setCc([]);
      setBcc([]);
      setSubject("");
      setContent("");
      setPlaceholders([]);
      setPlaceholderValues({});
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to send email",
        description: error.message || "There was an error sending your email.",
        variant: "destructive",
      });
    },
  });
  
  // Handle adding a recipient
  const handleAddRecipient = () => {
    if (newRecipient && !recipients.includes(newRecipient)) {
      setRecipients([...recipients, newRecipient]);
      setNewRecipient("");
    }
  };
  
  // Handle removing a recipient
  const handleRemoveRecipient = (email: string) => {
    setRecipients(recipients.filter(r => r !== email));
  };
  
  // Handle keydown in recipient input
  const handleRecipientKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      handleAddRecipient();
    }
  };
  
  // Handle placeholder value change
  const handlePlaceholderChange = (name: string, value: string) => {
    setPlaceholderValues({
      ...placeholderValues,
      [name]: value
    });
  };
  
  // Handle send button click
  const handleSendEmail = () => {
    if (!recipients.length) {
      toast({
        title: "Missing recipients",
        description: "Please add at least one recipient.",
        variant: "destructive",
      });
      return;
    }
    
    if (!subject) {
      toast({
        title: "Missing subject",
        description: "Please add a subject for your email.",
        variant: "destructive",
      });
      return;
    }
    
    if (!content) {
      toast({
        title: "Missing content",
        description: "Please add content to your email.",
        variant: "destructive",
      });
      return;
    }
    
    // Replace placeholders in content
    let finalContent = content;
    Object.entries(placeholderValues).forEach(([key, value]) => {
      const regex = new RegExp(`\\{\\{\\s*${key}\\s*\\}\\}`, 'g');
      finalContent = finalContent.replace(regex, value || `[${key}]`);
    });
    
    const emailData = {
      templateId: selectedTemplateId,
      subject,
      content: finalContent,
      recipients,
      cc: cc.length > 0 ? cc : undefined,
      bcc: bcc.length > 0 ? bcc : undefined,
      senderEmail: from,
      status: "sent"
    };
    
    sendEmailMutation.mutate(emailData);
  };
  
  // Insert placeholder at cursor position
  const insertPlaceholder = (placeholder: string) => {
    const placeholderTag = getPlaceholderTag(placeholder);
    setContent(prevContent => prevContent + placeholderTag);
  };
  
  // Filter templates by category
  const filteredTemplates = templates?.filter(template => {
    if (activeTab === "all") return true;
    if (activeTab === "uncategorized" && !template.categoryId) return true;
    return template.categoryId === parseInt(activeTab);
  });
  
  return (
    <div className="space-y-6">
      {/* Template Selection */}
      <Card>
        <CardContent className="p-4">
          <h2 className="text-lg font-medium text-slate-800 mb-3">Choose a Template</h2>
          
          {/* Category Tabs */}
          <Tabs
            defaultValue="all"
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="mb-4 border-b border-slate-200 pb-px w-full overflow-x-auto flex flex-nowrap">
              <TabsTrigger value="all" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:shadow-none">
                All
              </TabsTrigger>
              
              {categories?.map(category => (
                <TabsTrigger 
                  key={category.id}
                  value={category.id.toString()}
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:shadow-none"
                >
                  {category.name}
                </TabsTrigger>
              ))}
              
              <TabsTrigger 
                value="uncategorized"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:shadow-none"
              >
                Uncategorized
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value={activeTab} className="mt-0">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* From Scratch Option */}
                <div 
                  className={`border ${selectedTemplateId === null ? 'border-primary bg-blue-50/30' : 'border-dashed border-slate-300'} rounded-lg p-4 flex flex-col items-center justify-center hover:bg-slate-50 cursor-pointer transition-colors`}
                  onClick={() => setSelectedTemplateId(null)}
                >
                  <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-2">
                    <FileText className="text-slate-600 h-5 w-5" />
                  </div>
                  <p className="font-medium text-slate-700">Start from Scratch</p>
                  <p className="text-xs text-slate-500 text-center mt-1">Create a new email without a template</p>
                </div>
                
                {/* Template Options */}
                {filteredTemplates?.map(template => (
                  <div 
                    key={template.id}
                    className={`border ${selectedTemplateId === template.id ? 'border-primary bg-blue-50/30' : 'border-slate-200'} rounded-lg p-4 hover:border-primary hover:bg-blue-50/30 cursor-pointer transition-colors`}
                    onClick={() => setSelectedTemplateId(template.id)}
                  >
                    <h4 className="font-medium text-slate-800">{template.name}</h4>
                    <p className="text-xs text-slate-500 mt-1">
                      {categories?.find(c => c.id === template.categoryId)?.name || 'Uncategorized'}
                    </p>
                    <p className="text-xs text-slate-600 mt-3 line-clamp-2">{template.subject}</p>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      
      {/* Email Compose Form */}
      <Card>
        <CardContent className="p-4">
          <h2 className="text-lg font-medium text-slate-800 mb-3">Email Details</h2>
          
          <div className="space-y-4">
            {/* From Field */}
            <div>
              <Label htmlFor="from">From</Label>
              <Select
                value={from}
                onValueChange={setFrom}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select sender email" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={user?.email || ""}>{user?.email}</SelectItem>
                  {organization?.defaultSenderEmail && (
                    <SelectItem value={organization.defaultSenderEmail}>
                      {organization.defaultSenderName ? `${organization.defaultSenderName} <${organization.defaultSenderEmail}>` : organization.defaultSenderEmail}
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
            
            {/* To Field */}
            <div>
              <Label htmlFor="to">To</Label>
              <div className="flex flex-wrap items-center gap-2 p-2 border border-slate-300 rounded-md focus-within:ring-2 focus-within:ring-primary/50 focus-within:border-primary">
                {recipients.map(email => (
                  <div key={email} className="bg-slate-100 px-2 py-1 rounded-md flex items-center">
                    <span className="text-sm">{email}</span>
                    <button 
                      type="button"
                      className="ml-1 text-slate-400 hover:text-slate-600"
                      onClick={() => handleRemoveRecipient(email)}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                <input
                  type="text"
                  placeholder="Add recipient..."
                  className="flex-1 min-w-[150px] focus:outline-none"
                  value={newRecipient}
                  onChange={(e) => setNewRecipient(e.target.value)}
                  onKeyDown={handleRecipientKeyDown}
                  onBlur={handleAddRecipient}
                />
              </div>
            </div>
            
            {/* CC/BCC Fields */}
            <div className="flex items-center text-sm text-primary cursor-pointer" onClick={() => setShowCcBcc(!showCcBcc)}>
              <span>Show CC & BCC</span>
              <ChevronDown className="ml-1 h-4 w-4" />
            </div>
            
            {showCcBcc && (
              <>
                <div>
                  <Label htmlFor="cc">CC</Label>
                  <Input
                    id="cc"
                    placeholder="Comma separated CC addresses"
                    value={cc.join(", ")}
                    onChange={(e) => setCc(e.target.value.split(",").map(email => email.trim()).filter(Boolean))}
                  />
                </div>
                <div>
                  <Label htmlFor="bcc">BCC</Label>
                  <Input
                    id="bcc"
                    placeholder="Comma separated BCC addresses"
                    value={bcc.join(", ")}
                    onChange={(e) => setBcc(e.target.value.split(",").map(email => email.trim()).filter(Boolean))}
                  />
                </div>
              </>
            )}
            
            {/* Subject Field */}
            <div>
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Email subject"
              />
            </div>
            
            {/* Email Body Editor */}
            <div>
              <Label>Email Body</Label>
              
              {/* Toolbar */}
              <div className="border border-slate-300 border-b-0 rounded-t-md bg-slate-50 px-3 py-2 flex flex-wrap items-center gap-1">
                <Button variant="ghost" size="sm" className="p-1.5 h-auto">
                  <Bold className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" className="p-1.5 h-auto">
                  <Italic className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" className="p-1.5 h-auto">
                  <Underline className="h-4 w-4" />
                </Button>
                <Separator orientation="vertical" className="h-6 mx-1" />
                <Button variant="ghost" size="sm" className="p-1.5 h-auto">
                  <List className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" className="p-1.5 h-auto">
                  <ListOrdered className="h-4 w-4" />
                </Button>
                <Separator orientation="vertical" className="h-6 mx-1" />
                <Button variant="ghost" size="sm" className="p-1.5 h-auto">
                  <LinkIcon className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" className="p-1.5 h-auto">
                  <Image className="h-4 w-4" />
                </Button>
                <Separator orientation="vertical" className="h-6 mx-1" />
                
                {/* Placeholders Button */}
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="secondary" size="sm" className="ml-auto">
                      <Tags className="h-4 w-4 mr-1" />
                      <span className="text-sm">Placeholders</span>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-56 p-0" align="end">
                    <div className="px-3 py-2 border-b border-slate-200">
                      <p className="text-xs font-semibold text-slate-500 uppercase">Insert Placeholder</p>
                    </div>
                    {COMMON_PLACEHOLDERS.map(placeholder => (
                      <Button
                        key={placeholder.name}
                        variant="ghost"
                        size="sm"
                        className="w-full justify-start font-normal px-3 py-2 h-auto"
                        onClick={() => insertPlaceholder(placeholder.name)}
                      >
                        <span className="font-mono text-primary bg-primary/10 px-1 rounded mr-2">
                          {"{{"}{placeholder.name}{"}}"}
                        </span>
                        <span className="text-xs">- {placeholder.description}</span>
                      </Button>
                    ))}
                  </PopoverContent>
                </Popover>
              </div>
              
              {/* Editor Content */}
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Compose your email here..."
                className="min-h-[250px] rounded-t-none"
              />
            </div>
            
            {/* Signature Selection */}
            <div>
              <Label htmlFor="signature">Signature</Label>
              <Select
                value={selectedSignatureId?.toString() || ""}
                onValueChange={(value) => setSelectedSignatureId(parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a signature" />
                </SelectTrigger>
                <SelectContent>
                  {signatures?.map(signature => (
                    <SelectItem key={signature.id} value={signature.id.toString()}>
                      {signature.name} {signature.isDefault && "(Default)"}
                    </SelectItem>
                  ))}
                  <SelectItem value="none">None</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {/* Email Preview */}
            <Card className="bg-slate-50 border-slate-300">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-slate-700">Preview Email</h3>
                  <Button variant="link" size="sm" className="text-primary p-0">
                    Expand Preview
                  </Button>
                </div>
                <div className="bg-white border border-slate-200 rounded-md p-3 text-sm text-slate-600">
                  <p><strong>From:</strong> {from}</p>
                  <p><strong>To:</strong> {recipients.join(", ")}</p>
                  <p><strong>Subject:</strong> {subject}</p>
                  <p className="text-xs text-slate-500 mt-2">Click "Expand Preview" to see full content</p>
                </div>
              </CardContent>
            </Card>
            
            {/* Placeholder Management */}
            {placeholders.length > 0 && (
              <Card className="border-slate-300 overflow-hidden">
                <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
                  <div className="flex items-center">
                    <AlertCircle className="text-amber-500 h-5 w-5 mr-2" />
                    <p className="text-sm text-amber-800">
                      This email contains <span className="font-bold">{placeholders.length} placeholders</span> that need to be filled.
                    </p>
                  </div>
                </div>
                <CardContent className="p-4">
                  <div className="space-y-3">
                    {placeholders.map(placeholder => (
                      <PlaceholderInput
                        key={placeholder}
                        name={placeholder}
                        value={placeholderValues[placeholder] || ""}
                        onChange={(value) => handlePlaceholderChange(placeholder, value)}
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
          
          {/* Submit Buttons */}
          <div className="flex flex-wrap items-center justify-between mt-6 gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="outline" className="flex items-center">
                <Save className="mr-2 h-4 w-4" /> Save as Draft
              </Button>
              <Button type="button" variant="outline" className="flex items-center">
                <Clock className="mr-2 h-4 w-4" /> Schedule
              </Button>
            </div>
            <Button 
              type="button" 
              onClick={handleSendEmail}
              disabled={sendEmailMutation.isPending}
              className="flex items-center"
            >
              {sendEmailMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Send className="mr-2 h-4 w-4" />
              )}
              Send Email
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Import missing components
import { Separator } from "@/components/ui/separator";
