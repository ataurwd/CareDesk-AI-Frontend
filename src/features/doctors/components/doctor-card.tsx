import { Clock3, Sparkles } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatBdt } from "@/lib/utils";

import type { Doctor, Weekday } from "../types";

const DAY_LABEL: Record<Weekday, string> = {
  sat: "Sat", sun: "Sun", mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu", fri: "Fri",
};

function initials(name: string) {
  return name.replace(/^Dr\.\s*/, "").split(" ").map((part) => part[0]).slice(0, 2).join("");
}

export function DoctorCard({ doctor }: { doctor: Doctor }) {
  return (
    <Card>
      <CardContent className="flex h-full flex-col gap-4">
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary">
            {initials(doctor.name)}
          </span>
          <div className="min-w-0">
            <p className="font-semibold">{doctor.name}</p>
            <p className="font-[family-name:var(--font-bangla)] text-sm text-muted-foreground">
              {doctor.name_bn}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{doctor.designation}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge variant="primary">{doctor.specialty_label}</Badge>
          <Badge>{doctor.experience_years} yrs experience</Badge>
        </div>

        <div className="mt-auto space-y-2 border-t border-border pt-4 text-sm">
          {doctor.schedule.map((s) => (
            <p key={`${s.day}-${s.start}`} className="flex items-center gap-2 text-muted-foreground">
              <Clock3 className="size-3.5" aria-hidden />
              <span className="w-9 font-medium text-foreground">{DAY_LABEL[s.day]}</span>
              {s.start} – {s.end}
            </p>
          ))}
          <p className="pt-1 text-foreground">
            <span className="font-semibold">{formatBdt(doctor.consultation_fee)}</span>
            <span className="text-muted-foreground"> · follow-up {formatBdt(doctor.follow_up_fee)}</span>
          </p>
        </div>

        <Link
          href={`/chat?q=${encodeURIComponent(`I want to book an appointment with ${doctor.name}. When is the next free slot?`)}`}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-primary/20 bg-primary-soft px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
        >
          <Sparkles className="size-4" aria-hidden />
          Ask AI to book
        </Link>
      </CardContent>
    </Card>
  );
}
