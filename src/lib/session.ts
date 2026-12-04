import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "sw-session";
export const SESSION_SECONDS = 30 * 24 * 60 * 60;

function safeEqual(a: string, b: string): boolean {
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(a), hash(b));
}

// Sin estas variables nadie puede entrar: no hay credenciales por defecto.
function getConfig() {
  const { APP_USER: user, APP_PASSWORD: password, SESSION_SECRET: secret } = process.env;
  return user && password && secret ? { user, password, secret } : null;
}

// La firma incluye las credenciales: al cambiarlas se cierran las sesiones abiertas.
function sign(expires: string, config: NonNullable<ReturnType<typeof getConfig>>): string {
  return createHmac("sha256", config.secret)
    .update(JSON.stringify([expires, config.user, config.password]))
    .digest("hex");
}

export function createSession(user: string, password: string): string | null {
  const config = getConfig();
  if (!config) return null;
  const userOk = safeEqual(user, config.user);
  const passwordOk = safeEqual(password, config.password);
  if (!userOk || !passwordOk) return null;

  const expires = String(Date.now() + SESSION_SECONDS * 1000);
  return `${expires}.${sign(expires, config)}`;
}

export function isValidSession(token: string | undefined): boolean {
  const config = getConfig();
  if (!config || !token) return false;
  const [expires, signature] = token.split(".");
  if (!expires || !signature || !safeEqual(signature, sign(expires, config))) return false;
  return Number(expires) > Date.now();
}
