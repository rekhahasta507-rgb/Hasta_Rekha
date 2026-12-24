import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { bookings } from "@/db/schema";
import { expireStalePending, rowToBooking } from "@/lib/server";
import { isAdmin, requireAdmin, requireUser } from "@/lib/auth";
import { notifyCustomerConfirmed } from "@/lib/notify";

export const dynamic = "force-dynamic";

// GET /api/bookings/[id] — owner or admin only
export async function GET(
  _req: NextRequest,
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
    return NextResponse.json({ booking: rowToBooking(row) });
  } catch (e) {
    console.error("booking GET error", e);
    return NextResponse.json({ error: "Failed to load booking" }, { status: 500 });
  }
}

// PATCH /api/bookings/[id] — admin verification & status updates
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const adminId = await requireAdmin();
    if (!adminId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const { status } = await req.json();
    const allowed = ["confirmed", "completed", "missed", "cancelled"] as const;
    if (!allowed.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const [existing] = await db.select().from(bookings).where(eq(bookings.id, id));
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const [row] = await db
      .update(bookings)
      .set({
        status,
        ...(status === "confirmed" || status === "cancelled" ? { expiresAt: null } : {}),
      })
      .where(eq(bookings.id, id))
      .returning();

    const mapped = rowToBooking(row);
    if (status === "confirmed" && existing.status !== "confirmed") {
      await notifyCustomerConfirmed(mapped);
    }

    return NextResponse.json({ booking: mapped });
  } catch (e) {
    console.error("booking PATCH error", e);
    return NextResponse.json({ error: "Failed to update booking" }, { status: 500 });
  }
}

// DELETE /api/bookings/[id] — owner can release an unpaid pending booking before UTR submission
export async function DELETE(
  _req: NextRequest,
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
    if (row.status !== "pending") {
      return NextResponse.json(
        { error: "Only unpaid pending bookings can be cancelled here" },
        { status: 409 }
      );
    }

    const [updated] = await db
      .update(bookings)
      .set({ status: "cancelled", expiresAt: null })
      .where(and(eq(bookings.id, id), eq(bookings.status, "pending")))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Booking could not be cancelled" }, { status: 409 });
    }
    return NextResponse.json({ booking: rowToBooking(updated) });
  } catch (e) {
    console.error("booking DELETE error", e);
    return NextResponse.json({ error: "Failed to cancel booking" }, { status: 500 });
  }
}
