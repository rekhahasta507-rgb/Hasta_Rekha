import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Terms of Service — Hasta Rekha",
  description:
    "Review the Terms of Service for booking and receiving personal phone consultations on Hasta Rekha.",
};

export default function TermsPage() {
  return (
    <LegalPage titleKey="termsTitle">
      <h2>1. Service</h2>
      <p>
        Hasta Rekha provides paid personal phone consultations with an astrologer. Slots must be
        booked at least 2 hours in advance, and each consultation lasts approximately 10 minutes.
        Bookings are confirmed only after your ₹9 UPI payment and 12-digit UTR reference are
        verified by the astrologer.
      </p>
      <h2>2. Booking &amp; Payment</h2>
      <p>
        An unpaid slot is held for 30 minutes while you complete UPI payment and enter your 12-digit
        UTR number. Only one open unpaid booking is permitted per user at a time. Once your UTR is
        submitted, the slot stays held until the astrologer marks the payment as received or not
        received. Prices are shown in INR.
      </p>
      <h2>3. User responsibilities</h2>
      <p>
        You must provide accurate birth details, a valid unique 12-digit UTR from your own ₹9 UPI
        payment, clear photos of your left and right palms on WhatsApp, and a reachable phone number.
        The astrologer will call the number registered on your booking.
      </p>
      <h2>4. Disclaimer</h2>
      <p>
        Astrology guidance is for guidance and entertainment purposes only and is not a substitute
        for medical, legal or financial advice.
      </p>
      <h2>5. Changes</h2>
      <p>
        We may update these terms from time to time. Continued use of the site constitutes
        acceptance.
      </p>
    </LegalPage>
  );
}
