import { useQuery } from "@tanstack/react-query";
import { formatDate } from "@/lib/utils";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreHorizontal } from "lucide-react";
import { Link } from "wouter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Email {
  id: number;
  subject: string;
  recipients: string[];
  sentAt: string | null;
  status: string;
  createdAt: string;
}

export default function RecentEmails() {
  const { data: emails, isLoading } = useQuery<Email[]>({
    queryKey: ["/api/emails/sent", { limit: 4 }],
  });
  
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'opened':
        return <Badge className="bg-green-500/10 text-green-500">Opened</Badge>;
      case 'sent':
        return <Badge className="bg-amber-500/10 text-amber-500">Sent</Badge>;
      case 'clicked':
        return <Badge className="bg-blue-500/10 text-blue-500">Clicked</Badge>;
      case 'bounced':
        return <Badge className="bg-red-500/10 text-red-500">Bounced</Badge>;
      case 'failed':
        return <Badge className="bg-red-500/10 text-red-500">Failed</Badge>;
      default:
        return <Badge className="bg-slate-500/10 text-slate-500">{status}</Badge>;
    }
  };
  
  if (isLoading) {
    return (
      <Card className="col-span-2">
        <CardHeader className="py-4 px-4 flex justify-between items-center">
          <h2 className="text-lg font-medium text-slate-800">Recent Emails</h2>
        </CardHeader>
        <CardContent className="px-0 py-0">
          <div className="animate-pulse">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="px-4 py-3 border-b border-slate-200">
                <div className="h-4 bg-slate-200 rounded w-1/3 mb-3"></div>
                <div className="h-3 bg-slate-200 rounded w-1/4 mb-2"></div>
                <div className="h-3 bg-slate-200 rounded w-1/5"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }
  
  if (!emails || emails.length === 0) {
    return (
      <Card className="col-span-2">
        <CardHeader className="py-4 px-4 flex justify-between items-center">
          <h2 className="text-lg font-medium text-slate-800">Recent Emails</h2>
          <Link href="/emails/sent">
            <Button variant="link" className="text-primary p-0">View All</Button>
          </Link>
        </CardHeader>
        <CardContent className="p-8 text-center">
          <p className="text-slate-500">No emails sent yet.</p>
          <Link href="/compose">
            <Button variant="default" className="mt-4">Compose Email</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card className="lg:col-span-2">
      <CardHeader className="py-4 px-4 flex justify-between items-center border-b border-slate-200">
        <h2 className="text-lg font-medium text-slate-800">Recent Emails</h2>
        <Link href="/emails/sent">
          <Button variant="link" className="text-primary p-0">View All</Button>
        </Link>
      </CardHeader>
      <CardContent className="px-0 py-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                <th className="px-4 py-2">Subject</th>
                <th className="px-4 py-2">Recipient</th>
                <th className="px-4 py-2">Sent</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {emails.map((email) => (
                <tr key={email.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-sm font-medium text-slate-800">
                    {email.subject}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">
                    {email.recipients[0]}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">
                    {formatDate(email.sentAt || email.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {getStatusBadge(email.status)}
                  </td>
                  <td className="px-4 py-3 text-sm text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>View Details</DropdownMenuItem>
                        <DropdownMenuItem>Resend</DropdownMenuItem>
                        <DropdownMenuItem>Copy</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
      <CardFooter className="bg-slate-50 px-4 py-3 border-t border-slate-200 text-xs text-slate-500">
        Showing {emails.length} of {emails.length} recent emails
      </CardFooter>
    </Card>
  );
}
