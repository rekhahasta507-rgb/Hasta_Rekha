// Server-side payment environment config. Never invent a UPI ID if unset.
import type { PaymentMode, PublicPaymentConfig } from "@/lib/upi";

export function getPaymentMode(): PaymentMode {
  return process.env.PAYMENT_MODE === "razorpay" ? "razorpay" : "manual";
}

export function getPublicPaymentConfig(): PublicPaymentConfig {
  const paymentMode = getPaymentMode();
  const upiId = (process.env.UPI_ID ?? "").trim();
  const upiName = (process.env.UPI_NAME ?? "Hasta Rekha").trim() || "Hasta Rekha";
  return {
    paymentMode,
    upiConfigured: paymentMode === "razorpay" || upiId.length > 0,
    upiId,
    upiName,
  };
}
