import type { Metadata } from "next";
import { PageHeader, Section, Notice, LinkButton, Demo } from "@/components/ui";
import { OFFICIAL } from "@/lib/site";

export const metadata: Metadata = { title: "Эндаумент и поддержка университета" };
const INIT = [["Стипендиальные инициативы", "Поддержка талантливых студентов."], ["Научные проекты", "Гранты молодым учёным и лабораториям."], ["Развитие инфраструктуры", "Аудитории, лаборатории, кампус."], ["Волонтёрская помощь", "Участие выпускников в мероприятиях и проектах."], ["Наставничество", "Время и опыт как форма поддержки."], ["Партнёрство", "Совместные программы с компаниями выпускников."]];
export default function Page() {
  return (
    <>
      <PageHeader dark crumbs={[{ label: "Выпускники", href: "/alumni" }, { label: "Эндаумент" }]} eyebrow="Поддержка КРСУ" title="Фонд целевого капитала КРСУ" lead="Официальная модель поддержки университета: добровольные пожертвования направляются в Фонд целевого капитала КРСУ.">
        <LinkButton href={OFFICIAL.endowmentSource} variant="inverse">Страница фонда на krsu.kg</LinkButton>
      </PageHeader>
      <Section title="Что такое эндаумент">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="space-y-4 text-lg"><p>Целевой капитал — это фонд, средства которого инвестируются, а доход направляется на поддержку университета.</p><p>По информации Ассоциации, инвестиционный доход может использоваться для программ Ассоциации выпускников, если это предусмотрено договором пожертвования.</p></div>
          <Notice>Финансовые показатели фонда не публикуются в демо и не придумываются. Демо не принимает пожертвования: реальные платежи возможны только через согласованную интеграцию с официальной системой фонда.</Notice>
        </div>
      </Section>
      <Section tone="ivory" title="Направления поддержки">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{INIT.map(([t, d]) => <li key={t} className="border border-line bg-white p-6"><p className="t-h3 !text-xl">{t}</p><p className="mt-2 text-sm text-muted">{d}</p><p className="mt-4"><Demo /></p></li>)}</ul>
      </Section>
    </>
  );
}
