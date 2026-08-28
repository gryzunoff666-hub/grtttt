import Reveal from "./Reveal";

type Row = {
  from: "exchange" | "unknown";
  to: "exchange" | "unknown";
  emoji: string;
  message: string;
  tag: string;
  tone: "green" | "red" | "ice" | "dim";
};

const ROWS: Row[] = [
  {
    from: "exchange",
    to: "unknown",
    emoji: "🟢",
    message: "ACCUMULATION: {amount} USDT withdrawn from {exchange}",
    tag: "алерт",
    tone: "green",
  },
  {
    from: "unknown",
    to: "exchange",
    emoji: "🔴",
    message: "DUMP RISK: {amount} USDT deposited to {exchange}",
    tag: "алерт",
    tone: "red",
  },
  {
    from: "exchange",
    to: "exchange",
    emoji: "⏭",
    message: "внутренний перевод биржи — тишина",
    tag: "пропуск",
    tone: "dim",
  },
  {
    from: "unknown",
    to: "unknown",
    emoji: "⚪",
    message: "LARGE TRANSFER: {amount} USDT between unknown wallets",
    tag: "алерт",
    tone: "ice",
  },
];

const TONE_CLS: Record<Row["tone"], string> = {
  green: "row-green",
  red: "row-red",
  ice: "row-ice",
  dim: "row-dim",
};

function SideChip({ kind }: { kind: "exchange" | "unknown" }) {
  return (
    <span className={`side-chip ${kind === "exchange" ? "chip-ex" : "chip-un"}`}>
      {kind === "exchange" ? "Exchange" : "Unknown"}
    </span>
  );
}

export default function Matrix() {
  return (
    <div className="matrix">
      {ROWS.map((row, i) => (
        <Reveal key={row.message} delay={i * 70}>
          <div className={`matrix-row ${TONE_CLS[row.tone]}`}>
            <div className="matrix-flow">
              <SideChip kind={row.from} />
              <svg
                viewBox="0 0 34 12"
                className="matrix-arrow"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M1 6h28m0 0-5-4.5M29 6l-5 4.5" />
              </svg>
              <SideChip kind={row.to} />
            </div>
            <div className={`matrix-msg ${row.tone === "dim" ? "line-through decoration-ink-600" : ""}`}>
              <span aria-hidden="true">{row.emoji}</span> {row.message}
            </div>
            <span className={`matrix-tag tag-${row.tone}`}>{row.tag}</span>
          </div>
        </Reveal>
      ))}
    </div>
  );
}
