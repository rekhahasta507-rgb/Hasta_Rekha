import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy — Hasta Rekha",
  description:
    "Read Hasta Rekha's rescheduling, cancellation, and manual UPI refund rules for phone consultations.",
};

export default function RefundPage() {
  return (
    <LegalPage titleKey="refundTitle">
      <h2>1. General policy</h2>
      <p>
        Each consultation is a personal service delivered at a scheduled time. Once the
        consultation has been delivered, the ₹9 fee is non-refundable.
      </p>
      <h2>2. Unverified or failed UPI payments</h2>
      <p>
        If you submit a UTR and the payment is marked as not received, the booking is cancelled and
        the slot is released. If ₹9 was debited from your bank account and your booking was not
        confirmed, contact us within 24 hours with your booking ID, 12-digit UTR, and payment
        screenshot so we can verify and confirm or refund you.
      </p>
      <h2>3. Astrologer misses the call</h2>
      <p>
        If the astrologer fails to call at your confirmed slot, contact us within 24 hours with your
        booking ID and UTR. We will offer a free reschedule or a full ₹9 UPI refund.
      </p>
      <h2>4. Customer unavailable</h2>
      <p>
        If you miss the call or are unreachable, please contact us within 24 hours to reschedule
        once. Repeated no-shows may be refused service.
      </p>
      <h2>5. How to request a refund</h2>
      <p>
        Email or WhatsApp us with your booking ID, 12-digit UTR, and registered phone number.
        Approved refunds are processed manually via UPI within 5–7 business days.
      </p>
    </LegalPage>
  );
}
