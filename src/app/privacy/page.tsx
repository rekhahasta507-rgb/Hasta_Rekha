import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy — Hasta Rekha",
  description:
    "Learn how Hasta Rekha collects, protects, and uses your birth details, UTR, and palm photos.",
};

export default function PrivacyPage() {
  return (
    <LegalPage titleKey="privacyTitle">
      <h2>1. Data we collect</h2>
      <p>
        When you book, we collect your name, phone number, date/time/place of birth, an optional
        question, your 12-digit UPI Transaction Reference (UTR), and clear photos of your left and
        right palms that you send on WhatsApp for palmistry analysis. We never collect or store your
        UPI PIN, bank account credentials, or card numbers.
      </p>
      <h2>2. How we use it</h2>
      <p>
        Your birth details and palm photos are used solely to prepare and deliver your personal
        reading, while your UTR is used solely to verify your ₹9 UPI payment. We do not sell,
        publish, or share your palm photos or personal details with third parties except the
        infrastructure providers required to run the service.
      </p>
      <h2>3. Access &amp; retention</h2>
      <p>
        Your booking details and palm photos are accessible only to you and the astrologer. We
        retain booking records only as long as needed to deliver the service and comply with legal
        obligations.
      </p>
      <h2>4. Your rights (DPDP Act 2023)</h2>
      <p>
        You may request access, correction, or deletion of your personal data and palm photos by
        contacting us. We will respond within a reasonable time.
      </p>
      <h2>5. Security</h2>
      <p>
        We use encrypted transport, Clerk authentication, server-side ownership checks, and
        restricted admin access to safeguard your records.
      </p>
    </LegalPage>
  );
}
