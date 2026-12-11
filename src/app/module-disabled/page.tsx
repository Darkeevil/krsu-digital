import { Container, LinkButton } from "@/components/ui";
export default function Page() {
  return <Container className="py-24"><h1 className="t-h1">Модуль отключён</h1><p className="mt-4 text-muted">Этот раздел выключен администратором в текущем окружении (feature flag).</p><LinkButton href="/" className="mt-8">На главную</LinkButton></Container>;
}
