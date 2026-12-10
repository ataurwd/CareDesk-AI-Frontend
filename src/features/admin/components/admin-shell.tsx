"use client";

import {
  BookOpenText,
  CalendarDays,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  MessagesSquare,
  Stethoscope,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { ErrorNote, Spinner } from "@/components/ui/feedback";
import { cn } from "@/lib/utils";

import { useAdmin } from "../auth";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/appointments", label: "Appointments", icon: CalendarDays },
  { href: "/admin/conversations", label: "Conversations", icon: MessagesSquare },
  { href: "/admin/knowledge-base", label: "Knowledge base", icon: BookOpenText },
  { href: "/admin/doctors", label: "Doctors", icon: Stethoscope },
] as const;

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { status, admin, error, logout } = useAdmin();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (status === "anonymous") router.replace("/admin/login");
  }, [status, router]);

  if (status !== "authenticated") {
    return (
      <div className="flex min-h-dvh items-center justify-center p-6">
        {error ? (
          <ErrorNote>Could not reach the API. Check that the backend is running, then reload.</ErrorNote>
        ) : (
          <Spinner label="Checking your session" />
        )}
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background lg:flex-row">
      <aside className="border-b border-border bg-surface lg:sticky lg:top-0 lg:h-dvh lg:w-60 lg:shrink-0 lg:border-r lg:border-b-0">
        <div className="flex h-14 items-center gap-2 px-5 font-semibold lg:h-16">
          <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <HeartPulse className="size-4" aria-hidden />
          </span>
          CareDesk <span className="font-normal text-muted-foreground">Admin</span>
        </div>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:pb-0">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active ? "bg-primary-soft text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="size-4" aria-hidden />
                {label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-end gap-4 border-b border-border bg-surface px-6 lg:h-16">
          <Link href="/" className="mr-auto text-sm text-muted-foreground hover:text-foreground">
            ← Back to site
          </Link>
          <div className="text-right text-sm leading-tight">
            <p className="font-medium">{admin?.name}</p>
            <p className="text-xs text-muted-foreground">{admin?.email}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <LogOut className="size-4" aria-hidden />
            Sign out
          </button>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">{children}</main>
      </div>
    </div>
  );
}
