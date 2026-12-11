"use client";
import { useState, useSyncExternalStore } from "react";
import { Link2 } from "lucide-react";

export function Share({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const url = useSyncExternalStore(() => () => {}, () => location.href, () => ""); // server snapshot "" keeps hydration consistent
  return (
    <div>
      <p className="t-eyebrow">Поделиться</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <a className="border border-line px-3 py-2 text-sm hover:border-navy" href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`} target="_blank" rel="noopener noreferrer">Telegram</a>
        <a className="border border-line px-3 py-2 text-sm hover:border-navy" href={`https://wa.me/?text=${encodeURIComponent(title + " " + url)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <button className="flex items-center gap-1 border border-line px-3 py-2 text-sm hover:border-navy" onClick={() => navigator.clipboard.writeText(location.href).then(() => setCopied(true))}><Link2 className="size-4" aria-hidden />{copied ? "Скопировано" : "Ссылка"}</button>
      </div>
    </div>
  );
}
