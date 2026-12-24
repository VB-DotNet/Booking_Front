"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuth } from "@/components/providers/AuthProvider";
export default function DashboardRouteLayout({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
    }
  }, [isLoading, user, router]);

  // Do not render protected content until the refresh-cookie session
  // has been restored and /auth/me has confirmed the current user.
  if (isLoading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F1F5F9]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-4 border-blue-200 border-t-[#2563EB]" />
          <p className="text-sm font-medium text-[#142B4A]">
            Restoring your session...
          </p>
        </div>
      </main>
    );
  }

  return <DashboardLayout>{children}</DashboardLayout>;
}
