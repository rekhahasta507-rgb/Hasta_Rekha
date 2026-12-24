import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { bookings } from "@/db/schema";
import { isAdmin, requireUser } from "@/lib/auth";
import { notifyOwner } from "@/lib/notify";
import { getPublicPaymentConfig } from "@/lib/payment";
import { expireStalePending, rowToBooking } from "@/lib/server";
import { isValidUtr, normalizeUtr } from "@/lib/upi";

export const dynamic = "force-dynamic";

// POST /api/bookings/[id]/pay
// Default PAYMENT_MODE=manual: validates unique 12-digit UTR, holds slot indefinitely
// in awaiting_verification until admin verifies, and emails the owner.
// When PAYMENT_MODE=razorpay: keeps Razorpay order/payment confirmation path.
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userId = await requireUser();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await expireStalePending();
    const [row] = await db.select().from(bookings).where(eq(bookings.id, id));
    if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (row.userId !== userId && !(await isAdmin(userId))) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { paymentMode, upiConfigured } = getPublicPaymentConfig();

    if (paymentMode === "razorpay") {
      if (row.status === "confirmed") {
        await notifyOwner(rowToBooking(row));
        return NextResponse.json({ booking: rowToBooking(row) });
      }
      if (row.status !== "pending") {
        return NextResponse.json({ error: "Booking is no longer payable" }, { status: 409 });
      }
      if (row.expiresAt && row.expiresAt.getTime() <= Date.now()) {
        return NextResponse.json({ error: "Payment hold expired" }, { status: 410 });
      }

      const [updated] = await db
        .update(bookings)
        .set({
          status: "confirmed",
          razorpayOrderId: `order_rzp_${row.id}`,
          razorpayPaymentId: `pay_rzp_${Date.now().toString(36)}`,
          expiresAt: null,
        })
        .where(and(eq(bookings.id, id), eq(bookings.status, "pending")))
        .returning();

      if (!updated) {
        return NextResponse.json({ error: "Booking is no longer payable" }, { status: 409 });
      }

      await notifyOwner(rowToBooking(updated));
      return NextResponse.json({ booking: rowToBooking(updated) });
    }

    // ---- Manual UPI mode ----
    if (!upiConfigured) {
      return NextResponse.json(
        { error: "UPI payment is not configured yet. Please contact support." },
        { status: 503 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const utr = normalizeUtr(String(body?.utr ?? ""));
    if (!isValidUtr(utr)) {
      return NextResponse.json(
        { error: "Enter a valid 12-digit numeric UTR." },
        { status: 400 }
      );
    }

    if (row.status === "awaiting_verification" && row.utr === utr) {
      await notifyOwner(rowToBooking(row));
      return NextResponse.json({ booking: rowToBooking(row) });
    }
    if (row.status !== "pending") {
      return NextResponse.json({ error: "Booking is no longer payable" }, { status: 409 });
    }
    if (row.expiresAt && row.expiresAt.getTime() <= Date.now()) {
      await db.update(bookings).set({ status: "expired" }).where(eq(bookings.id, id));
      return NextResponse.json({ error: "30-minute hold expired. Please pick a slot again." }, { status: 410 });
    }

    const [updated] = await db
      .update(bookings)
      .set({
        status: "awaiting_verification",
        utr,
        expiresAt: null,
      })
      .where(and(eq(bookings.id, id), eq(bookings.status, "pending")))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Booking is no longer payable" }, { status: 409 });
    }

    // Email owner when UTR is submitted (atomic claim inside notifyOwner).
    await notifyOwner(rowToBooking(updated));
    return NextResponse.json({ booking: rowToBooking(updated) });
  } catch (e: unknown) {
    const err = e as { code?: string; message?: string };
    const msg = String(err?.message ?? "");
    if (err?.code === "23505" && (msg.includes("utr") || msg.includes("bookings_utr"))) {
      return NextResponse.json(
        { error: "This 12-digit UTR has already been used for another booking." },
        { status: 409 }
      );
    }
    console.error("pay error", e);
    return NextResponse.json({ error: "Payment submission failed" }, { status: 500 });
  }
}
