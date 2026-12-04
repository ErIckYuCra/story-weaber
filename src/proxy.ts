import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, isValidSession } from "@/lib/session";

// Protege toda la app, incluidas las Server Actions (son POST a las páginas).
// Sin sesión solo se puede ver /login y enviar el formulario; por eso /login no
// acepta POST y el formulario va a una ruta aparte.
export function proxy(request: NextRequest) {
  if (isValidSession(request.cookies.get(SESSION_COOKIE)?.value)) return NextResponse.next();

  const { pathname } = request.nextUrl;
  const isRead = request.method === "GET" || request.method === "HEAD";
  if (isRead && (pathname === "/login" || pathname === "/favicon.ico")) return NextResponse.next();
  if (pathname === "/api/login" && request.method === "POST") return NextResponse.next();

  if (isRead && !pathname.startsWith("/api/")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return new NextResponse("No autorizado", { status: 401 });
}

export const config = {
  matcher: ["/((?!_next/static/).*)"],
};
