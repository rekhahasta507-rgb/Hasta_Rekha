import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Booking Confirmation — Hasta Rekha",
  description:
    "View your confirmed Hasta Rekha consultation slot, booking ID, and WhatsApp details.",
};

export default function BookingConfirmationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
