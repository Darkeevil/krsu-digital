import type { Metadata } from "next";
import { CheckCircle2, XCircle } from "lucide-react";
import { Container } from "@/components/ui";
import { verifyCard } from "@/lib/alumniId";

export const metadata: Metadata = { title: "Проверка цифровой карты выпускника" };

// Public check endpoint for the QR: reveals status only, never name or contacts.
export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const r = verifyCard((await params).token.slice(0, 64));
  return (
    <Container className="max-w-xl py-20 text-center">
      {r.valid ? <CheckCircle2 className="mx-auto size-14 text-ok" aria-hidden /> : <XCircle className="mx-auto size-14 text-err" aria-hidden />}
      <h1 className="t-h2 mt-4">{r.valid ? "Карта действительна" : r.revoked ? "Карта отозвана" : "Карта не найдена"}</h1>
      {r.valid && <p className="mt-3 text-muted">Выпуск {r.year} · профиль {r.verified ? "подтверждён" : "не подтверждён"}</p>}
      <p className="mt-6 border border-[#e6d3ad] bg-[#fbf6ea] p-4 text-sm">DEMO. Карта не является удостоверением и не подтверждает образование. В production статус проверяется на сервере Ассоциации и может быть отозван.</p>
    </Container>
  );
}
