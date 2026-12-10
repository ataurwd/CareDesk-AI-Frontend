import { Phone, Siren } from "lucide-react";

import type { ChatText } from "../i18n";

export function EmergencyBanner({ text }: { text: ChatText }) {
  return (
    <div role="alert" className="rounded-xl border border-danger/30 bg-danger-soft p-4">
      <p className="flex items-center gap-2 text-sm font-semibold text-danger">
        <Siren className="size-4" aria-hidden />
        {text.emergencyTitle}
      </p>
      <p className="mt-1 text-sm text-red-900">{text.emergencyBody}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <a
          href="tel:999"
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-danger px-4 text-sm font-semibold text-white hover:bg-red-800"
        >
          <Phone className="size-4" aria-hidden />
          {text.callEmergency}
        </a>
        <a
          href="tel:10650"
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-danger/30 bg-surface px-4 text-sm font-medium text-danger hover:bg-red-50"
        >
          {text.callHotline}
        </a>
      </div>
    </div>
  );
}
