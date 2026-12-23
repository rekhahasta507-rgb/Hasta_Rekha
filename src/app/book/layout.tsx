import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Book a Consultation — Hasta Rekha",
  description:
    "Pick an available 30-minute IST slot and book your personal Jathakam or palmistry phone reading for ₹9.",
};

export default function BookLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
