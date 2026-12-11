import Link from "next/link";
export default function NotFound() {
  return <main className="mx-auto max-w-xl px-6 py-24 text-ink"><h1 className="text-3xl font-bold">Страница не найдена</h1><p className="mt-3">В демо есть только 5 вариантов формы.</p><Link href="/v/1" className="mt-6 inline-block rounded-full bg-krsu-blue px-6 py-3 font-semibold text-white">К варианту 1</Link></main>;
}
