import { CalendarCheck, Sparkles } from "lucide-react";

/** Static mock of the assistant used on the landing page (live chat arrives in Phase 5). */
export function ChatPreview() {
  return (
    <div
      aria-label="Example conversation with the assistant"
      className="w-full max-w-md rounded-2xl border border-border bg-surface shadow-(--shadow-soft)"
    >
      <div className="flex items-center gap-3 border-b border-border px-5 py-4">
        <span className="flex size-9 items-center justify-center rounded-full bg-primary-soft text-primary">
          <Sparkles className="size-4" aria-hidden />
        </span>
        <div>
          <p className="text-sm font-semibold">CareDesk Assistant</p>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="size-1.5 rounded-full bg-success" /> Online · বাংলা / English
          </p>
        </div>
      </div>

      <div className="space-y-4 px-5 py-5 text-sm leading-6">
        <p className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-primary-foreground">
          কাল সন্ধ্যায় কার্ডিওলজি ডাক্তার আছেন?
        </p>
        <div className="w-fit max-w-[85%] rounded-2xl rounded-bl-md border border-border bg-background px-4 py-2.5">
          হ্যাঁ, ডা. মাহবুব রহমান (কার্ডিওলজি) সোমবার সন্ধ্যা ৫টা – ৯টা বসেন। ভিজিট ফি ৳১,৫০০। বুক করব?
        </div>
        <div className="flex w-full max-w-[85%] items-center gap-3 rounded-xl border border-primary/20 bg-primary-soft px-4 py-3">
          <CalendarCheck className="size-5 text-primary" aria-hidden />
          <div className="text-xs">
            <p className="font-semibold text-foreground">Dr. Mahbub Rahman · Mon, 6:20 PM</p>
            <p className="text-muted-foreground">Room 301 · Cardiology</p>
          </div>
        </div>
      </div>
    </div>
  );
}
