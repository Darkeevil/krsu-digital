import { Container, LinkButton } from "@/components/ui";
export default function NotFound() {
  return <Container className="py-24"><p className="t-eyebrow">Ошибка 404</p><h1 className="t-h1 mt-3">Страница не найдена</h1><p className="mt-4 max-w-xl text-muted">Возможно, адрес изменился при переходе на новую структуру сайта. Воспользуйтесь поиском или картой сайта.</p><div className="mt-8 flex gap-3"><LinkButton href="/">На главную</LinkButton><LinkButton href="/site-map" variant="secondary">Карта сайта</LinkButton></div></Container>;
}
