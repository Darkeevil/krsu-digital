"use client";
import { useState } from "react";
import { Button, Notice } from "@/components/ui";
import { track } from "@/components/client";
export function ApplyButton() {
  const [done, setDone] = useState(false);
  return done ? <Notice tone="ok">Отклик зафиксирован в демо. Работодателю ничего не отправлено.</Notice> : <Button className="w-full" onClick={() => { track("vacancy_apply"); setDone(true); }}>Откликнуться (демо)</Button>;
}
