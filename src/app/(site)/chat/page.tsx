import { Clock3, MapPin, Phone, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/feedback";
import { siteConfig } from "@/config/site";
import { ChatPageClient } from "@/features/chat/components/chat-page-client";

export const metadata: Metadata = { title: "Chat" };

const info = [
  { icon: Clock3, title: "Opening hours", lines: ["Sat – Thu · 8:00 AM – 10:00 PM", "Fri · 3:00 PM – 9:00 PM"] },
  { icon: Phone, title: "Hotline", lines: [`${siteConfig.hotline} · 8 AM – 10 PM`, "Emergency unit open 24/7"] },
  { icon: MapPin, title: "Address", lines: [siteConfig.address] },
  {
    icon: ShieldCheck,
    title: "About this assistant",
    lines: ["Answers from the clinic's own information.", "It can't diagnose or prescribe medicine."],
  },
];

export default function ChatPage() {
  return (
    <section className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:h-[calc(100dvh-4rem)] lg:grid-cols-[1fr_320px] lg:py-8">
      <div className="h-[calc(100dvh-7rem)] min-h-0 lg:h-full">
        <Suspense fallback={<Skeleton className="h-full rounded-2xl" />}>
          <ChatPageClient />
        </Suspense>
      </div>

      <aside className="hidden space-y-4 lg:block" aria-label="Clinic information">
        <div className="rounded-2xl border border-border bg-surface p-5">
          <p className="text-sm font-semibold">{siteConfig.clinicName}</p>
          <p className="font-[family-name:var(--font-bangla)] text-sm text-muted-foreground">
            {siteConfig.clinicNameBn}
          </p>
          <ul className="mt-5 space-y-5">
            {info.map(({ icon: Icon, title, lines }) => (
              <li key={title} className="flex gap-3">
                <Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                <div className="text-sm">
                  <p className="font-medium">{title}</p>
                  {lines.map((line) => (
                    <p key={line} className="text-muted-foreground">
                      {line}
                    </p>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-danger/20 bg-danger-soft p-5 text-sm">
          <p className="font-semibold text-danger">Medical emergency?</p>
          <p className="mt-1 text-red-900">Don&apos;t wait for a chat reply — call 999 or come to our emergency unit.</p>
          <a href="tel:999" className="mt-3 inline-flex font-semibold text-danger underline-offset-4 hover:underline">
            Call 999
          </a>
        </div>
      </aside>
    </section>
  );
}
