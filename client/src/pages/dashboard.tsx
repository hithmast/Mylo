import React from "react";
import StatsCards from "@/components/dashboard/stats-cards";
import QuickActions from "@/components/dashboard/quick-actions";
import RecentEmails from "@/components/dashboard/recent-emails";
import PopularTemplates from "@/components/dashboard/popular-templates";

export default function Dashboard() {
  return (
    <div className="max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">Overview of your email activities and templates</p>
      </div>
      
      {/* Stats Cards */}
      <StatsCards />
      
      {/* Quick Actions */}
      <QuickActions />
      
      {/* Recent Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Emails */}
        <RecentEmails />
        
        {/* Popular Templates */}
        <PopularTemplates />
      </div>
    </div>
  );
}
