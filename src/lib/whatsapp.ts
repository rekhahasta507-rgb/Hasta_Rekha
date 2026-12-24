// Free click-to-chat link to the astrologer's WhatsApp.
// No WhatsApp Business API, no paid service — just wa.me deep link.
import { Booking, formatLongDate, formatTime } from "@/lib/bookings";
import { SITE_CONFIG } from "@/lib/site";

export function ownerWhatsAppNumber(): string {
  return SITE_CONFIG.phoneDigits;
}

export function buildOwnerWhatsAppLink(booking: Booking): string | null {
  const num = ownerWhatsAppNumber();
  if (!num) return null;
  const message = [
    "Hello, I booked a consultation on Hasta Rekha.",
    `Booking ID: ${booking.publicId}`,
    `Name: ${booking.customerName}`,
    `Phone: ${booking.phone}`,
    `Date: ${formatLongDate(booking.slotDate)}`,
    `Time: ${formatTime(booking.slotTime)} IST`,
    `Birth Date: ${booking.birthDate}`,
    `Birth Time: ${booking.birthTime}`,
    `Birth Place: ${booking.birthPlace}`,
    booking.question ? `Question: ${booking.question}` : null,
    "",
    "I am attaching clear photos of my palms. Please share the ₹9 payment QR.",
  ]
    .filter((line): line is string => line !== null)
    .join("\n");
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}

// Direct chat link to the customer (used in admin).
export function buildCustomerWhatsAppLink(phone: string, publicId?: string): string {
  const digits = phone.replace(/\D/g, "");
  const intl = digits.length === 10 ? `91${digits}` : digits;
  const text = publicId
    ? encodeURIComponent(`Hello, this is Hasta Rekha regarding your booking ${publicId}.`)
    : "";
  return `https://wa.me/${intl}${text ? `?text=${text}` : ""}`;
}
