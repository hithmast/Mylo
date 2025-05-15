import { Link } from "wouter";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Mail, FileText, PenTool, BookUser } from "lucide-react";

export default function QuickActions() {
  const actions = [
    {
      title: "New Email",
      icon: <Mail className="text-primary" />,
      bgColor: "bg-primary/10",
      link: "/compose"
    },
    {
      title: "New Template",
      icon: <FileText className="text-blue-500" />,
      bgColor: "bg-blue-500/10",
      link: "/templates/new"
    },
    {
      title: "Manage Signatures",
      icon: <PenTool className="text-purple-500" />,
      bgColor: "bg-purple-500/10",
      link: "/signatures"
    },
    {
      title: "Contacts",
      icon: <BookUser className="text-slate-600" />,
      bgColor: "bg-slate-100",
      link: "/contacts"
    }
  ];
  
  return (
    <Card className="mb-6">
      <CardHeader className="py-4 px-4">
        <h2 className="text-lg font-medium text-slate-800">Quick Actions</h2>
      </CardHeader>
      <CardContent className="px-4 pb-4 pt-0">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {actions.map((action, index) => (
            <Link key={index} href={action.link}>
              <a className="flex flex-col items-center p-4 rounded-lg hover:bg-slate-50 transition-colors">
                <div className={`w-12 h-12 ${action.bgColor} rounded-full flex items-center justify-center mb-2`}>
                  {action.icon}
                </div>
                <span className="text-sm font-medium text-slate-700">{action.title}</span>
              </a>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
