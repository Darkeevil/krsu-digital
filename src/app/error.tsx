"use client";
import { Container, Button } from "@/components/ui";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return <Container className="py-24"><p className="t-eyebrow">Ошибка</p><h1 className="t-h1 mt-3">Что-то пошло не так</h1><p className="mt-4 text-muted">Попробуйте ещё раз. Если ошибка повторяется — сообщите в IT-отдел.</p><Button className="mt-8" onClick={reset}>Повторить</Button></Container>;
}
