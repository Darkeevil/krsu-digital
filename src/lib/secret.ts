// HMAC key for session cookies and Alumni ID tokens. Fails closed in production:
// a known fallback key would let anyone forge an admin session.
export function secret() {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 16) return s;
  if (process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET (16+ chars) is required in production");
  return "dev-only-insecure-secret-change-me";
}
