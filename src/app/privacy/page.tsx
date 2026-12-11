import type { Metadata } from "next";
import { Container, PageHeader, Notice } from "@/components/ui";

export const metadata: Metadata = { title: "Конфиденциальность (демо)" };
export default function Page() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Конфиденциальность" }]} title="Обработка персональных данных в демо" />
      <Container className="prose-measure space-y-4 py-10">
        <Notice>Официальная политика конфиденциальности КРСУ: <a className="underline" href="https://www.krsu.kg/politika-konfidencialnosti/">krsu.kg/politika-konfidencialnosti/</a>. Ниже — принципы демо-стенда.</Notice>
        <ul className="list-disc space-y-2 pl-5">
          <li>Все профили выпускников, заявки и запросы — синтетические. Реальные персональные данные не используются.</li>
          <li>Формы сохраняют данные только в локальной демо-базе; ничего не отправляется в университет, по email или третьим лицам.</li>
          <li>Телефон и email выпускников скрыты по умолчанию; видимость каждого поля настраивается в личном кабинете.</li>
          <li>Аналитика — только агрегированные счётчики и только после согласия; данные не передаются в рекламные системы.</li>
          <li>Аккаунт можно удалить в личном кабинете; согласие можно отозвать.</li>
          <li>Требования законодательства Кыргызской Республики и иных применимых юрисдикций проверяются ответственными специалистами до production-запуска.</li>
        </ul>
      </Container>
    </>
  );
}
