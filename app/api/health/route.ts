import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ status: "not_configured", service: "sanad-api" }, { status: 503 });
  }
  try {
    const result = await db.query("SELECT current_database() AS database, NOW() AS server_time");
    return NextResponse.json({ status: "ok", service: "sanad-api", database: result.rows[0].database, serverTime: result.rows[0].server_time });
  } catch {
    return NextResponse.json({ status: "database_unavailable", service: "sanad-api" }, { status: 503 });
  }
}
