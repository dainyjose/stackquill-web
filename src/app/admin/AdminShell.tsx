"use client";

import { useState } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { PanelLeftOpen } from "lucide-react";

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen">
      <AdminSidebar
        isCollapsed={isCollapsed}
        isMobileOpen={isMobileOpen}
        onToggle={() => setIsCollapsed(prev => !prev)}
        onClose={() => setIsMobileOpen(false)}
      />

      <main className="min-w-0 flex-1">
        {/* Mobile Header */}
        <header className="flex h-[76px] items-center gap-3 border-b border-border px-4 lg:hidden">
          <button
            onClick={() => setIsMobileOpen(true)}
            className="rounded-md p-2 hover:bg-muted"
            aria-label="Open navigation"
          >
            <PanelLeftOpen size={20} />
          </button>

          <span className="font-semibold">StackQuill</span>
        </header>

        <div className="p-6 md:p-8">{children}</div>
      </main>
    </div>
  );
}
