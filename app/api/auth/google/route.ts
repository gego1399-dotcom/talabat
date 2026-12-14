import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { OAuth2Client } from "google-auth-library";

export const runtime = "nodejs";

export async function GET() {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!appUrl || !clientId || !clientSecret) {
    return NextResponse.json(
      { error: "إعدادات Google غير مكتملة." },
      { status: 500 },
    );
  }

  const state = randomBytes(32).toString("hex");

  const client = new OAuth2Client(
    clientId,
    clientSecret,
    `${appUrl}/api/auth/google/callback`,
  );

  const authorizationUrl = client.generateAuthUrl({
    access_type: "online",
    scope: ["openid", "email", "profile"],
    state,
    prompt: "select_account",
  });

  const response = NextResponse.redirect(authorizationUrl);

  response.cookies.set("sanad_google_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });

  return response;
}
