import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Bookings — Hasta Rekha",
  description:
    "Check your upcoming and past Hasta Rekha phone astrology and palmistry consultations.",
};

export default function MyBookingsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
