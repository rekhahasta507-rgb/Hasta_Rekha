import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us — Hasta Rekha",
  description:
    "Reach Hasta Rekha by email or WhatsApp for booking help, rescheduling, refunds, or privacy requests.",
};

export default function ContactPage() {
  return (
    <LegalPage titleKey="contactTitle">
      <h2>Get in touch</h2>
      <p>
        For booking help, rescheduling, refunds or privacy requests, reach us through any of the
        channels below. Please include your booking ID and registered phone number.
      </p>
      <h2>Email</h2>
      <p>
        <a href={`mailto:${SITE_CONFIG.email}`} className="text-mocha underline decoration-mocha/40">
          {SITE_CONFIG.email}
        </a>
      </p>
      <h2>Phone / WhatsApp</h2>
      <p>
        {SITE_CONFIG.phoneDisplay} ({SITE_CONFIG.supportHoursEn})
      </p>
      <h2>Response time</h2>
      <p>We aim to respond within 24 hours.</p>
    </LegalPage>
  );
}
