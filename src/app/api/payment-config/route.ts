import { NextResponse } from "next/server";
import { getPublicPaymentConfig } from "@/lib/payment";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(getPublicPaymentConfig());
}
