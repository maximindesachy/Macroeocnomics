import React from 'react';

function inline(text, keyBase) {
  const nodes = [];
  let rest = text;
  let i = 0;
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/;
  while (rest.length) {
    const m = rest.match(regex);
    if (!m) {
      nodes.push(rest);
      break;
    }
    if (m.index > 0) nodes.push(rest.slice(0, m.index));
    const tok = m[0];
    const key = `${keyBase}-${i++}`;
    if (tok.startsWith('**')) nodes.push(<strong key={key}>{tok.slice(2, -2)}</strong>);
    else if (tok.startsWith('`')) nodes.push(<code key={key} className="rounded bg-slate-800 px-1 py-0.5 text-[0.85em] text-amber-200">{tok.slice(1, -1)}</code>);
    else if (tok.startsWith('[')) {
      const lm = tok.match(/\[([^\]]+)\]\(([^)]+)\)/);
      nodes.push(<a key={key} href={lm[2]} target="_blank" rel="noreferrer" className="text-sky-400 underline">{lm[1]}</a>);
    } else nodes.push(<em key={key}>{tok.slice(1, -1)}</em>);
    rest = rest.slice(m.index + tok.length);
  }
  return nodes;
}

export function renderMarkdown(src) {
  const lines = String(src).split(/\r?\n/);
  const out = [];
  let list = null;
  let para = [];

  const flushPara = (k) => {
    if (para.length) {
      out.push(<p key={`p${k}`} className="my-1.5 leading-relaxed">{inline(para.join(' '), `p${k}`)}</p>);
      para = [];
    }
  };
  const flushList = (k) => {
    if (list) {
      const items = list;
      out.push(
        list[0].ordered
          ? <ol key={`l${k}`} className="my-1.5 list-decimal space-y-1 pl-5">{items.map((it, j) => <li key={j}>{inline(it.text, `li${k}${j}`)}</li>)}</ol>
          : <ul key={`l${k}`} className="my-1.5 list-disc space-y-1 pl-5">{items.map((it, j) => <li key={j}>{inline(it.text, `li${k}${j}`)}</li>)}</ul>
      );
      list = null;
    }
  };

  lines.forEach((raw, idx) => {
    const line = raw.trimEnd();
    if (/^\s*$/.test(line)) { flushPara(idx); flushList(idx); return; }
    const h = line.match(/^(#{1,4})\s+(.*)/);
    if (h) {
      flushPara(idx); flushList(idx);
      const lvl = h[1].length;
      const cls = ['text-lg font-bold', 'text-base font-bold', 'text-sm font-bold', 'text-sm font-semibold'][lvl - 1];
      out.push(<div key={`h${idx}`} className={`${cls} mt-3 mb-1 text-slate-100`}>{inline(h[2], `h${idx}`)}</div>);
      return;
    }
    if (/^(-{3,}|\*{3,})$/.test(line.trim())) { flushPara(idx); flushList(idx); out.push(<hr key={`hr${idx}`} className="my-3 border-slate-700" />); return; }
    const q = line.match(/^>\s?(.*)/);
    if (q) { flushPara(idx); flushList(idx); out.push(<blockquote key={`q${idx}`} className="my-2 border-l-2 border-slate-600 pl-3 italic text-slate-300">{inline(q[1], `q${idx}`)}</blockquote>); return; }
    const ul = line.match(/^[-*+]\s+(.*)/);
    if (ul) { flushPara(idx); if (!list || list.ordered) { flushList(idx); list = []; list.ordered = false; } list.push({ text: ul[1] }); return; }
    const ol = line.match(/^\d+[.)]\s+(.*)/);
    if (ol) { flushPara(idx); if (!list || !list.ordered) { flushList(idx); list = []; list.ordered = true; } list.push({ text: ol[1] }); return; }
    flushList(idx);
    para.push(line);
  });
  flushPara(999);
  flushList(999);
  return out;
}
