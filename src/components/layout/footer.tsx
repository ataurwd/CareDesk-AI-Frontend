import { siteConfig } from "@/config/site";

export function Footer() {
  return (
    <footer id="contact" className="border-t border-border bg-surface">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-12 text-sm sm:grid-cols-3">
        <div className="space-y-2">
          <p className="font-semibold text-foreground">{siteConfig.clinicName}</p>
          <p className="text-muted-foreground">{siteConfig.address}</p>
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-foreground">Contact</p>
          <p className="text-muted-foreground">Hotline {siteConfig.hotline} · 8 AM – 10 PM</p>
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-foreground">Emergency</p>
          <p className="text-muted-foreground">
            24/7 emergency unit · Call{" "}
            <a href={`tel:${siteConfig.emergencyNumber}`} className="font-medium text-danger">
              {siteConfig.emergencyNumber}
            </a>
          </p>
        </div>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-6xl px-6 py-6 text-xs text-muted-foreground">
          Portfolio demo. {siteConfig.clinicName} is a fictional clinic. The assistant does not give
          medical advice.
        </p>
      </div>
    </footer>
  );
}
