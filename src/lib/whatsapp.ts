// Free click-to-chat link to the astrologer's WhatsApp.
// No WhatsApp Business API, no paid service — just wa.me deep link.
import { Booking, formatLongDate, formatTime } from "@/lib/bookings";

const DEFAULT_OWNER_WHATSAPP = "918985837042";

export function ownerWhatsAppNumber(): string {
  const raw = process.env.NEXT_PUBLIC_OWNER_WHATSAPP || DEFAULT_OWNER_WHATSAPP;
  return raw.replace(/\D/g, "");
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
    "Send your hand photo.",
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
