import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";

const ANON_TOKEN_COOKIE = "fetar_anon_token";

export function getAnonymousToken(req: NextRequest) {
  return req.cookies.get(ANON_TOKEN_COOKIE)?.value;
}

export function setAnonymousToken(res: NextResponse) {
  const token = uuidv4();
  res.cookies.set(ANON_TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365, // 1 year
  });
  return token;
}
