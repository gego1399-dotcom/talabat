import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { OAuth2Client } from "google-auth-library";
import { db } from "@/lib/db";
import { createSession } from "@/lib/auth/session";

export const runtime = "nodejs";

function authError(request: NextRequest) {
  const url = new URL("/auth?google_error=1", process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin);
  return NextResponse.redirect(url);
}

export async function GET(request: NextRequest) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!appUrl || !clientId || !clientSecret) return authError(request);

  const callbackUrl = new URL("/api/auth/google/callback", appUrl).toString();
  const client = new OAuth2Client(clientId, clientSecret, callbackUrl);

  const code = request.nextUrl.searchParams.get("code");
  const returnedState = request.nextUrl.searchParams.get("state");
  const savedState = request.cookies.get("sanad_google_state")?.value;

  const clearStateCookie = (response: NextResponse) => {
    response.cookies.set("sanad_google_state", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
    return response;
  };

  if (
    !code ||
    !returnedState ||
    !savedState ||
    !/^[a-f0-9]{64}$/.test(returnedState) ||
    !/^[a-f0-9]{64}$/.test(savedState)
  ) {
    return clearStateCookie(authError(request));
  }

  const stateMatches = timingSafeEqual(
    Buffer.from(returnedState, "hex"),
    Buffer.from(savedState, "hex"),
  );

  if (!stateMatches) return clearStateCookie(authError(request));

  try {
    const { tokens } = await client.getToken(code);
    if (!tokens.id_token) return clearStateCookie(authError(request));

    const ticket = await client.verifyIdToken({
      idToken: tokens.id_token,
      audience: clientId,
    });

    const profile = ticket.getPayload();

    if (
      !profile ||
      !profile.sub ||
      !profile.email ||
      profile.email_verified !== true
    ) {
      return clearStateCookie(authError(request));
    }

    const googleId = profile.sub;
    const email = profile.email.toLowerCase();
    const fullName = (profile.name || "مستخدم Google").slice(0, 160);

    const connection = await db.connect();
    let userId: string;

    try {
      await connection.query("BEGIN");

      const identity = await connection.query(
        `SELECT u.id, u.is_active
           FROM user_identities i
           JOIN users u ON u.id = i.user_id
          WHERE i.provider = 'GOOGLE'
            AND i.provider_user_id = $1
          LIMIT 1`,
        [googleId],
      );

      if (identity.rows[0]) {
        if (!identity.rows[0].is_active) {
          throw new Error("Account is inactive");
        }
        userId = identity.rows[0].id;
      } else {
        const existingEmail = await connection.query(
          "SELECT id FROM users WHERE lower(email) = $1 LIMIT 1",
          [email],
        );

        if (existingEmail.rows.length > 0) {
          throw new Error("Email already belongs to another account");
        }

        const customerRole = await connection.query(
          "SELECT id FROM roles WHERE code = 'CUSTOMER' LIMIT 1",
        );

        if (!customerRole.rows[0]) {
          throw new Error("Customer role is missing");
        }

        const newUser = await connection.query(
          `INSERT INTO users
             (full_name, email, phone, password_hash, email_verified_at)
           VALUES ($1, $2, NULL, NULL, now())
           RETURNING id`,
          [fullName, email],
        );

        userId = newUser.rows[0].id;

        await connection.query(
          "INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)",
          [userId, customerRole.rows[0].id],
        );

        await connection.query(
          `INSERT INTO user_identities
             (user_id, provider, provider_user_id, provider_email)
           VALUES ($1, 'GOOGLE', $2, $3)`,
          [userId, googleId, email],
        );
      }

      await connection.query("COMMIT");
    } catch (error) {
      await connection.query("ROLLBACK");
      throw error;
    } finally {
      connection.release();
    }

    await createSession(userId);

    return clearStateCookie(
      NextResponse.redirect(new URL("/", appUrl)),
    );
  } catch {
    return clearStateCookie(authError(request));
  }
}
