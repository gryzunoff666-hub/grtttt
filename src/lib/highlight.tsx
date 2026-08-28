import type { ReactNode } from "react";
import type { Lang } from "../data/artifacts";

type Rule = { re: RegExp; cls: string };
type Token = { text: string; cls: string | null };

const PY: Rule[] = [
  { re: /#[^\n]*/y, cls: "tok-com" },
  {
    re: /(?:[rRbBfFuU]{1,2})?(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')/y,
    cls: "tok-str",
  },
  { re: /@[\w.]+/y, cls: "tok-dec" },
  {
    re: /\b(?:def|class|return|if|elif|else|for|while|in|not|and|or|is|import|from|as|with|try|except|finally|raise|pass|break|continue|lambda|yield|assert|del|global|nonlocal)\b/y,
    cls: "tok-kw",
  },
  { re: /\b(?:True|False|None|self|cls)\b/y, cls: "tok-lit" },
  { re: /\b\d[\d_]*(?:\.\d+)?\b/y, cls: "tok-num" },
  { re: /[A-Za-z_]\w*(?=\()/y, cls: "tok-fn" },
  { re: /\b[A-Z][A-Z0-9_]{2,}\b/y, cls: "tok-const" },
];

const INI: Rule[] = [
  { re: /[#;][^\n]*/y, cls: "tok-com" },
  { re: /\[[^\]\n]*\]/y, cls: "tok-dec" },
  { re: /[A-Za-z][\w.-]*(?=\s*=)/y, cls: "tok-kw" },
  { re: /"[^"\n]*"|'[^'\n]*'/y, cls: "tok-str" },
  { re: /@[A-Za-z][\w.-]*/y, cls: "tok-str" },
  { re: /\b\d[\d_]*\b/y, cls: "tok-num" },
];

const BASH: Rule[] = [
  { re: /#[^\n]*/y, cls: "tok-com" },
  { re: /"[^"\n]*"|'[^'\n]*'/y, cls: "tok-str" },
  { re: /\$\{[^}]*\}|\$\w+/y, cls: "tok-lit" },
  {
    re: /\b(?:sudo|apt|systemctl|journalctl|pip|python3|git|mkdir|cd|nano|chown|tail|cp|install|update|daemon-reload|enable|status|venv)\b/y,
    cls: "tok-kw",
  },
  { re: /-{1,2}[\w-]+/y, cls: "tok-dec" },
  { re: /[A-Za-z_][\w./-]*\.(?:py|txt|service|log|env|example)\b/y, cls: "tok-str" },
  { re: /\b\d+\b/y, cls: "tok-num" },
];

const RULES: Record<Lang, Rule[]> = { python: PY, ini: INI, bash: BASH };

function tokenize(code: string, rules: Rule[]): Token[] {
  const out: Token[] = [];
  let plain = "";
  let i = 0;

  const flush = () => {
    if (plain) {
      out.push({ text: plain, cls: null });
      plain = "";
    }
  };

  while (i < code.length) {
    let matched = false;
    for (const rule of rules) {
      rule.re.lastIndex = i;
      const m = rule.re.exec(code);
      if (m && m.index === i && m[0].length > 0) {
        flush();
        out.push({ text: m[0], cls: rule.cls });
        i += m[0].length;
        matched = true;
        break;
      }
    }
    if (!matched) {
      plain += code[i];
      i += 1;
    }
  }
  flush();
  return out;
}

export function Highlight({ code, lang }: { code: string; lang: Lang }) {
  const tokens = tokenize(code, RULES[lang]);
  const lines: Token[][] = [[]];
  for (const t of tokens) {
    const parts = t.text.split("\n");
    parts.forEach((p, idx) => {
      if (idx > 0) lines.push([]);
      if (p) lines[lines.length - 1].push({ text: p, cls: t.cls });
    });
  }
  if (lines.length > 0 && lines[lines.length - 1].length === 0 && code.endsWith("\n")) {
    lines.pop();
  }

  return (
    <>
      {lines.map((line, n) => (
        <div className="code-line" key={n}>
          <span className="code-ln" aria-hidden="true">
            {n + 1}
          </span>
          <span className="code-lc">
            {line.length === 0 ? (
              <span>{"\u00A0"}</span>
            ) : (
              line.map((t, k) =>
                t.cls ? (
                  <span className={t.cls} key={k}>
                    {t.text}
                  </span>
                ) : (
                  <span key={k}>{t.text}</span>
                )
              )
            )}
          </span>
        </div>
      ))}
    </>
  );
}

export type { Lang };
export type HighlightNode = ReactNode;
