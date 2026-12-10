import { Clock3, Languages, MessageSquareText, ShieldCheck, Stethoscope, CalendarCheck } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { ChatPreview } from "@/features/chat/components/chat-preview";

const highlights = [
  { icon: Languages, title: "Bangla & English", text: "Replies in the language the patient writes in." },
  { icon: Clock3, title: "Available 24/7", text: "Answers questions even when the front desk is closed." },
  { icon: ShieldCheck, title: "Safe by design", text: "No diagnoses — emergencies are routed to 999 instantly." },
];

const steps = [
  {
    icon: MessageSquareText,
    title: "Ask anything about the clinic",
    text: "Doctors, schedules, fees, test prices, reports and policies — answered from the clinic's own knowledge base.",
  },
  {
    icon: Stethoscope,
    title: "Find the right specialist",
    text: "Describe what you need and the assistant suggests the right department and available doctors.",
  },
  {
    icon: CalendarCheck,
    title: "Book in seconds",
    text: "Pick a free slot, confirm your name and phone number, and get your serial by SMS.",
  },
];

const services = [
  "Specialist consultations",
  "Laboratory & home sample collection",
  "X-ray, ultrasound, CT & MRI",
  "ECG, echo & treadmill test",
  "24/7 emergency unit",
  "Physiotherapy & pharmacy",
];

export default function HomePage() {
  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:py-28">
        <div className="space-y-6">
          <Badge variant="primary">AI support assistant · Shasthya Care Clinic</Badge>
          <h1 className="text-4xl font-semibold text-foreground sm:text-5xl">
            Your clinic&apos;s front desk, available around the clock.
          </h1>
          <p className="max-w-xl text-lg leading-8 text-muted-foreground">
            Get instant answers about doctors, schedules, fees and tests — and book an appointment
            in Bangla or English, any time of day.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/chat" className={buttonVariants({ size: "lg" })}>
              Chat with the assistant
            </Link>
            <Link href="/doctors" className={buttonVariants({ variant: "secondary", size: "lg" })}>
              Find a doctor
            </Link>
          </div>
        </div>
        <div className="flex justify-center lg:justify-end">
          <ChatPreview />
        </div>
      </section>

      <section aria-label="Highlights" className="border-y border-border bg-surface">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-10 sm:grid-cols-3">
          {highlights.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex gap-4">
              <Icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
              <div>
                <p className="text-sm font-semibold">{title}</p>
                <p className="text-sm leading-6 text-muted-foreground">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-20">
        <div className="max-w-2xl space-y-3">
          <p className="text-sm font-semibold text-primary">How it works</p>
          <h2 className="text-3xl font-semibold">From question to appointment in one conversation</h2>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }, index) => (
            <Card key={title}>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="text-xs font-medium text-muted-foreground">Step {index + 1}</span>
                </div>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{text}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section id="services" className="scroll-mt-20 border-t border-border bg-surface">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 lg:grid-cols-[1fr_2fr]">
          <div className="space-y-3">
            <p className="text-sm font-semibold text-primary">Services</p>
            <h2 className="text-3xl font-semibold">Everything under one roof</h2>
            <p className="text-muted-foreground">15 specialists across 13 departments in Dhanmondi, Dhaka.</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {services.map((service) => (
              <li
                key={service}
                className="rounded-lg border border-border bg-background px-4 py-3 text-sm font-medium"
              >
                {service}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
