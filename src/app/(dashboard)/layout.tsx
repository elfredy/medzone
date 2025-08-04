// src/app/(dashboard)/layout.tsx
import { ReactNode } from "react";
import Sidebar from "@/components/sidebar";
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 p-6 bg-muted min-h-screen">{children}</main>
    </div>
  );
}