
"use client";

import { AppProviders } from "@/components/providers/app-providers";

export default function Providers({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppProviders>{children}</AppProviders>;
}
