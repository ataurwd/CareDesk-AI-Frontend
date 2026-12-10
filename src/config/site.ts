export const siteConfig = {
  name: "CareDesk AI",
  clinicName: "Shasthya Care Clinic",
  clinicNameBn: "স্বাস্থ্য কেয়ার ক্লিনিক",
  description:
    "A 24/7 AI assistant for Shasthya Care Clinic — doctors, schedules, test prices and appointments in Bangla and English.",
  hotline: "10650",
  emergencyNumber: "999",
  address: "House 27, Road 11, Dhanmondi, Dhaka 1209",
  nav: [
    { label: "Doctors", href: "/doctors" },
    { label: "Chat assistant", href: "/chat" },
    { label: "Services", href: "/#services" },
    { label: "How it works", href: "/#how-it-works" },
    { label: "Contact", href: "/#contact" },
  ],
} as const;

export const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
