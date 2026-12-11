import { handler, getSession, setSession, HttpError } from "@/lib/auth";
import { db, save, audit } from "@/lib/store";

// Demo account deletion: hides the profile, drops the user's own requests and ends the session.
export const DELETE = handler(async () => {
  const s = await getSession();
  if (!s) throw new HttpError(401, "Требуется вход");
  const st = db();
  if (s.alumnusId) st.privacy[s.alumnusId] = { visible: false, email: false, phone: false, company: false, city: false };
  st.connections = st.connections.filter((c) => c.from !== s.id);
  st.clubRequests = st.clubRequests.filter((c) => c.userId !== s.id);
  for (const k in st.registrations) st.registrations[k] = st.registrations[k].filter((r) => r.userId !== s.id);
  audit(s, "account.delete", s.id); save();
  await setSession(null);
  return Response.json({ ok: true });
});
