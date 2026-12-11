import "server-only";
import crypto from "node:crypto";
import { ALUMNI } from "./seed";
import { db } from "./store";

// Opaque, non-reversible card token: the QR contains no personal data. Revocation = membership/privacy state on the server.
import { secret } from "@/lib/secret";
export const cardToken = (alumnusId: string) => crypto.createHmac("sha256", secret()).update(`card:${alumnusId}`).digest("base64url").slice(0, 22);
export function verifyCard(token: string) {
  const a = ALUMNI.find((x) => cardToken(x.id) === token);
  if (!a) return { valid: false as const };
  const revoked = db().privacy[a.id]?.visible === false; // demo: deleting the account revokes the card
  return { valid: !revoked, revoked, verified: a.verified, year: a.year };
}
