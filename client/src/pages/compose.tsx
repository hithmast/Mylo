import React, { useEffect, useState } from "react";
import EmailComposer from "@/components/emails/email-composer";
import { useLocation } from "wouter";

export default function Compose() {
  const [location] = useLocation();
  const [templateId, setTemplateId] = useState<number | undefined>(undefined);
  
  // Parse URL parameters for any template ID
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('templateId');
    if (id) {
      setTemplateId(parseInt(id));
    }
  }, [location]);
  
  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Compose Email</h1>
        <p className="text-sm text-slate-500 mt-1">Create and send an email from a template or from scratch</p>
      </div>
      
      <EmailComposer initialTemplateId={templateId} />
    </div>
  );
}
