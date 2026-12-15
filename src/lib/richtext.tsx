import Link from "next/link";
import type { ReactNode } from "react";
import { BRAND } from "@/data/brand";
import { formatPKR } from "@/lib/format";

/** The words in {{double braces}}, filled in from the shop's settings. Unknown words are left as they are. */
export function fillTokens(text: string): string {
  const values: Record<string, string> = {
    name: BRAND.name,
    standard: formatPKR(BRAND.delivery.standard),
    express: formatPKR(BRAND.delivery.express),
    freeFrom: formatPKR(BRAND.delivery.freeFrom),
    standardEta: BRAND.eta.standard,
    expressEta: BRAND.eta.express,
    returnDays: String(BRAND.returnDays),
    email: BRAND.contact.email,
    phone: BRAND.contact.phone,
  };
  return text.replace(/\{\{(\w+)\}\}/g, (all, key: string) => values[key] ?? all);
}

/** **bold** and [text](/page) inside one line. Only links to this site or to https pages are made. */
function inline(line: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let n = 0;
  for (let m = re.exec(line); m; m = re.exec(line)) {
    if (m.index > last) out.push(line.slice(last, m.index));
    const key = `${keyBase}-${n++}`;
    if (m[1] !== undefined) out.push(<strong key={key}>{m[1]}</strong>);
    else if (m[3].startsWith("/") && !m[3].startsWith("//")) out.push(<Link key={key} href={m[3]} className="link">{m[2]}</Link>);
    else if (/^https:\/\//.test(m[3])) out.push(<a key={key} href={m[3]} className="link" rel="noopener noreferrer">{m[2]}</a>);
    else out.push(m[2]);
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

/** The small markup described in data/content.ts, as paragraphs, headings and lists. Never raw HTML. */
export function RichText({ text }: { text: string }) {
  const lines = fillTokens(text).split(/\r?\n/);
  const blocks: ReactNode[] = [];
  let list: string[] = [];
  let para: string[] = [];
  const flushList = () => {
    if (!list.length) return;
    const items = list;
    blocks.push(
      <ul key={`u${blocks.length}`}>
        {items.map((item, i) => (
          <li key={i}>{inline(item, `l${blocks.length}-${i}`)}</li>
        ))}
      </ul>,
    );
    list = [];
  };
  const flushPara = () => {
    if (!para.length) return;
    blocks.push(<p key={`p${blocks.length}`}>{inline(para.join(" "), `p${blocks.length}`)}</p>);
    para = [];
  };
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flushList();
      flushPara();
    } else if (line.startsWith("## ")) {
      flushList();
      flushPara();
      blocks.push(<h2 key={`h${blocks.length}`}>{line.slice(3)}</h2>);
    } else if (line.startsWith("- ")) {
      flushPara();
      list.push(line.slice(2));
    } else {
      flushList();
      para.push(line);
    }
  }
  flushList();
  flushPara();
  return <>{blocks}</>;
}
