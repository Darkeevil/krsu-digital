import { FAQ } from "./seed";
import { search, norm } from "./search";

// Demo assistant: retrieval over the approved knowledge base only (FAQ + public index). No LLM, no personal data.
// Production may plug an LLM behind this same contract, grounded on the same sources (see ARCHITECTURE.md).
export function answer(q: string) {
  const nq = norm(q);
  const words = nq.split(/[^a-zа-я0-9]+/).filter((w) => w.length > 3);
  const faq = FAQ.map((f) => ({ f, s: words.filter((w) => norm(f.q).includes(w.slice(0, Math.max(4, w.length - 2)))).length })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s)[0];
  const sources = search(q, undefined, 5);
  if (!faq && !sources.length) return { found: false, text: "В утверждённой базе знаний нет ответа на этот вопрос. Обратитесь в приёмную комиссию или в контакт-центр университета — я не придумываю правила, сроки и стоимость.", sources: [{ title: "Контакты университета", href: "/university/contacts" }] };
  return {
    found: true,
    text: faq ? faq.f.a : "Вот что нашлось в материалах портала:",
    sources: [...(faq ? [{ title: faq.f.q, href: faq.f.topic === "Поступление" ? "/admissions#faq" : faq.f.topic === "Выпускники" ? "/alumni#faq" : "/students#faq" }] : []), ...sources.map((d) => ({ title: `${d.type}: ${d.title}`, href: d.href }))].slice(0, 5),
  };
}
