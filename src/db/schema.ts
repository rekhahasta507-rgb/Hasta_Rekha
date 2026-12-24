import { sql } from "drizzle-orm";
import {
  date,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const bookingStatusEnum = pgEnum("booking_status", [
  "pending",
  "awaiting_verification",
  "confirmed",
  "completed",
  "missed",
  "cancelled",
  "expired",
]);

export const bookings = pgTable(
  "bookings",
  {
    id: text("id").primaryKey(),
    publicId: text("public_id").notNull().unique(),
    userId: text("user_id").notNull(),
    slotDate: date("slot_date").notNull(),
    slotTime: text("slot_time").notNull(),
    status: bookingStatusEnum("status").notNull().default("pending"),
    customerName: text("customer_name").notNull(),
    phone: text("phone").notNull(),
    birthDate: text("birth_date").notNull(),
    birthTime: text("birth_time").notNull(),
    birthPlace: text("birth_place").notNull(),
    question: text("question").notNull().default(""),
    amountPaise: integer("amount_paise").notNull().default(900),
    utr: text("utr").unique(),
    razorpayOrderId: text("razorpay_order_id"),
    razorpayPaymentId: text("razorpay_payment_id"),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    ownerNotifiedAt: timestamp("owner_notified_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    // One active/held booking per slot — makes double booking impossible.
    activeSlotIdx: uniqueIndex("bookings_active_slot_idx")
      .on(t.slotDate, t.slotTime)
      .where(sql`status IN ('pending','awaiting_verification','confirmed')`),
    // One open unpaid booking per user at a time.
    userOpenPendingIdx: uniqueIndex("bookings_user_open_pending_idx")
      .on(t.userId)
      .where(sql`status = 'pending'`),
  })
);

export const users = pgTable("users", {
  clerkId: text("clerk_id").primaryKey(),
  name: text("name").notNull().default(""),
  email: text("email").notNull().default(""),
  phone: text("phone"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const blockedSlots = pgTable("blocked_slots", {
  id: text("id").primaryKey(),
  slotDate: date("slot_date").notNull(),
  slotTime: text("slot_time").notNull(), // "HH:mm" or "all"
  reason: text("reason").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const webhookEvents = pgTable("webhook_events", {
  id: text("id").primaryKey(),
  providerEventId: text("provider_event_id").notNull().unique(),
  type: text("type").notNull(),
  processedAt: timestamp("processed_at", { withTimezone: true }).notNull().defaultNow(),
});

export type BookingRow = typeof bookings.$inferSelect;
export type NewBookingRow = typeof bookings.$inferInsert;
export type BlockedSlotRow = typeof blockedSlots.$inferSelect;
