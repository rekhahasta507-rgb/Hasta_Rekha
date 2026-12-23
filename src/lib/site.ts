// Single source of truth for public contact details and support schedule.
export const SITE_CONFIG = {
  brand: "Hasta Rekha",
  email: "rekhahasta507@gmail.com",
  phoneDisplay: "+91 89858 37042",
  phoneDigits: (process.env.NEXT_PUBLIC_OWNER_WHATSAPP || "918985837042").replace(/\D/g, ""),
  phonePlaceholder: "89858 37042",
  supportHoursEn: "Daily (Mon–Sun), 9:00 AM – 9:30 PM IST",
  supportHoursTe: "ప్రతిరోజూ (సోమ–ఆది), ఉదయం 9:00 – రాత్రి 9:30 IST",
} as const;
