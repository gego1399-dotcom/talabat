import { NextRequest, NextResponse } from "next/server";
import { verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { db } from "@/lib/db";

export const runtime = "nodejs";

function normalizeEgyptianPhone(value: unknown): string | null {
  if (typeof value !== "string") return null;
  let phone = value.replace(/[\s()-]/g, "");
  if (phone.startsWith("+20")) phone = `0${phone.slice(3)}`;
  else if (phone.startsWith("20") && phone.length === 12) phone = `0${phone.slice(2)}`;
  return /^01[0125][0-9]{8}$/.test(phone) ? phone : null;
}

export async function POST(request: NextRequest) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "بيانات الطلب غير صحيحة." }, { status: 400 });
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return NextResponse.json({ error: "بيانات الطلب غير صحيحة." }, { status: 400 });
  }
  const body = payload as Record<string, unknown>;

  const phone = normalizeEgyptianPhone(body.phone);
  const password = typeof body.password === "string" ? body.password : "";
  if (!phone || !password || password.length > 128) {
    return NextResponse.json({ error: "رقم الموبايل أو كلمة المرور غير صحيحة." }, { status: 400 });
  }

  try {
    const result = await db.query(
      "SELECT id, full_name, phone, password_hash FROM users WHERE phone = $1 AND is_active = true LIMIT 1",
      [phone],
    );
    const user = result.rows[0];
    if (!user || typeof user.password_hash !== "string" || !(await verifyPassword(password, user.password_hash))) {
      return NextResponse.json({ error: "رقم الموبايل أو كلمة المرور غير صحيحة." }, { status: 401 });
    }

    await createSession(user.id as string);
    const roles = await db.query(
      `SELECT r.code FROM user_roles ur
       JOIN roles r ON r.id = ur.role_id
       WHERE ur.user_id = $1 ORDER BY r.code`,
      [user.id],
    );

    return NextResponse.json({
      user: {
        id: user.id,
        fullName: user.full_name,
        phone: user.phone,
        roles: roles.rows.map((row: { code: string }) => row.code),
      },
    });
  } catch {
    return NextResponse.json({ error: "تعذر تسجيل الدخول حاليًا. حاول مرة أخرى." }, { status: 500 });
  }
}
