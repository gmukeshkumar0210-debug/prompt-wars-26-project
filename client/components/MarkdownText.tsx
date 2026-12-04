import type { ReactNode } from "react";

/** Tiny renderer for the lightweight markdown Gemini returns in chat. */
function inline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = pattern.exec(text))) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const token = match[0];
    if (token.startsWith("**")) nodes.push(<strong key={key++}>{token.slice(2, -2)}</strong>);
    else if (token.startsWith("__")) nodes.push(<strong key={key++}>{token.slice(2, -2)}</strong>);
    else nodes.push(<code key={key++} className="rounded bg-white/10 px-1 py-0.5 text-[0.85em]">{token.slice(1, -1)}</code>);
    last = match.index + token.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

export function MarkdownText({ text }: { text: string }) {
  const lines = text.split("\n");
  const blocks: ReactNode[] = [];
  let list: string[] = [];
  let ordered = false;

  const flush = () => {
    if (!list.length) return;
    const Tag = ordered ? "ol" : "ul";
    blocks.push(
      <Tag key={`list-${blocks.length}`} className={ordered ? "ml-4 list-decimal space-y-1" : "ml-4 list-disc space-y-1"}>
        {list.map((item, i) => (
          <li key={i}>{inline(item)}</li>
        ))}
      </Tag>
    );
    list = [];
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (!line.trim()) {
      flush();
      continue;
    }
    const bullet = line.match(/^\s*[-*•]\s+(.*)$/);
    const numbered = line.match(/^\s*\d+[.)]\s+(.*)$/);
    const heading = line.match(/^\s*#{1,3}\s+(.*)$/);
    if (bullet) {
      if (ordered) flush();
      ordered = false;
      list.push(bullet[1]);
      continue;
    }
    if (numbered) {
      if (!ordered) flush();
      ordered = true;
      list.push(numbered[1]);
      continue;
    }
    flush();
    if (heading) {
      blocks.push(
        <p key={`h-${blocks.length}`} className="font-bold">
          {inline(heading[1])}
        </p>
      );
    } else {
      blocks.push(
        <p key={`p-${blocks.length}`} className="whitespace-pre-wrap">
          {inline(line)}
        </p>
      );
    }
  }
  flush();

  return <div className="space-y-2">{blocks}</div>;
}
