import { cookies } from "next/headers";
import { SESSION_COOKIE, SESSION_SECONDS, createSession } from "@/lib/session";

export async function POST(request: Request) {
  const form = await request.formData();
  const token = createSession(String(form.get("user") ?? ""), String(form.get("password") ?? ""));
  if (!token) return new Response(null, { status: 303, headers: { Location: "/login?error=1" } });

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  return new Response(null, { status: 303, headers: { Location: "/" } });
}
