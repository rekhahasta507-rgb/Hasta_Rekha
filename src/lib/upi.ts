// Pure client/server UPI link and UTR helpers.
export type PaymentMode = "manual" | "razorpay";

export interface PublicPaymentConfig {
  paymentMode: PaymentMode;
  upiConfigured: boolean;
  upiId: string;
  upiName: string;
}

export function buildUpiUri(
  upiId: string,
  upiName: string,
  bookingPublicId: string,
  amountRupees = 9
): string {
  const pa = encodeURIComponent(upiId.trim()).replace(/%40/g, "@");
  const pn = encodeURIComponent(upiName.trim() || "Hasta Rekha");
  const tn = encodeURIComponent(bookingPublicId.trim());
  return `upi://pay?pa=${pa}&pn=${pn}&am=${amountRupees}&cu=INR&tn=${tn}`;
}

export function normalizeUtr(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, 12);
}

export function isValidUtr(utr: string): boolean {
  return /^\d{12}$/.test(utr.trim());
}
