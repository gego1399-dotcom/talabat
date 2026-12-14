import { NextRequest, NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth/password";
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

  const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
  const phone = normalizeEgyptianPhone(body.phone);
  const password = typeof body.password === "string" ? body.password : "";
  const email = typeof body.email === "string" && body.email.trim()
    ? body.email.trim().toLowerCase()
    : null;

  if (fullName.length < 2 || fullName.length > 160) {
    return NextResponse.json({ error: "اكتب الاسم بالكامل." }, { status: 400 });
  }
  if (!phone) {
    return NextResponse.json({ error: "اكتب رقم موبايل مصري صحيح." }, { status: 400 });
  }
  if (password.length < 8 || password.length > 128) {
    return NextResponse.json({ error: "كلمة المرور لازم تكون 8 أحرف على الأقل." }, { status: 400 });
  }
  if (email && (email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    return NextResponse.json({ error: "البريد الإلكتروني غير صحيح." }, { status: 400 });
  }

  const passwordHash = await hashPassword(password);
  const client = await db.connect();

  try {
    await client.query("BEGIN");
    const role = await client.query("SELECT id FROM roles WHERE code = 'CUSTOMER' LIMIT 1");
    if (!role.rows[0]) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "إعداد أدوار المستخدمين غير مكتمل." }, { status: 503 });
    }

    const inserted = await client.query(
      `INSERT INTO users (full_name, phone, email, password_hash)
       VALUES ($1, $2, $3, $4)
       RETURNING id, full_name, phone`,
      [fullName, phone, email, passwordHash],
    );
    const user = inserted.rows[0];

    await client.query(
      "INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)",
      [user.id, role.rows[0].id],
    );
    await client.query("COMMIT");

    await createSession(user.id);
    return NextResponse.json({
      user: { id: user.id, fullName: user.full_name, phone: user.phone, roles: ["CUSTOMER"] },
    }, { status: 201 });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
      return NextResponse.json({ error: "رقم الموبايل أو البريد الإلكتروني مسجل بالفعل." }, { status: 409 });
    }
    return NextResponse.json({ error: "تعذر إنشاء الحساب حاليًا. حاول مرة أخرى." }, { status: 500 });
  } finally {
    client.release();
  }
}
