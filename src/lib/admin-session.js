import crypto from "crypto";

export const ADMIN_COOKIE_NAME = "picklecart_admin_session";
export const ADMIN_SESSION_SECONDS = 60 * 60 * 24 * 7; // 1 week

// Both values come from environment variables. If either is missing, nobody can log in.
function getConfig() {
  const password = (process.env.ADMIN_PASSWORD || "").trim();
  const secret = (process.env.ADMIN_SESSION_SECRET || "").trim();
  return password && secret ? { password, secret } : null;
}

function safeEqual(a, b) {
  const hash = (value) => crypto.createHash("sha256").update(value).digest();
  return crypto.timingSafeEqual(hash(a), hash(b));
}

// The password is part of the key, so changing it also logs out every existing session
function sign(expiresAt, { password, secret }) {
  return crypto
    .createHmac("sha256", JSON.stringify([secret, password]))
    .update(`admin:${expiresAt}`)
    .digest("hex");
}

export function isAdminConfigured() {
  return getConfig() !== null;
}

export function isCorrectPassword(input) {
  const config = getConfig();
  return Boolean(config) && typeof input === "string" && safeEqual(input.trim(), config.password);
}

export function createSessionToken() {
  const config = getConfig();
  if (!config) throw new Error("Admin login is not configured on the server.");
  const expiresAt = Date.now() + ADMIN_SESSION_SECONDS * 1000;
  return `${expiresAt}.${sign(expiresAt, config)}`;
}

export function isValidSessionToken(token) {
  const config = getConfig();
  if (!config || typeof token !== "string") return false;
  const [expiresAt, signature, ...rest] = token.split(".");
  if (rest.length || !signature || !/^\d+$/.test(expiresAt)) return false;
  return safeEqual(signature, sign(expiresAt, config)) && Number(expiresAt) > Date.now();
}
