import { AdminShell } from "@/features/admin/components/admin-shell";

// The panel renders only after the browser has checked the admin's session (token in
// localStorage), so its pages cannot be prerendered or validated for instant navigation.
export const instant = false;

export default function AdminPanelLayout({ children }: LayoutProps<"/admin">) {
  return <AdminShell>{children}</AdminShell>;
}
