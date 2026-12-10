import type { Metadata } from "next";

import { AdminAuthProvider } from "@/features/admin/auth";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · CareDesk Admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <AdminAuthProvider>{children}</AdminAuthProvider>;
}
