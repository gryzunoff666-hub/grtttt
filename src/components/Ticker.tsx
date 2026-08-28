import { TICKER_ITEMS } from "../data/artifacts";

const KIND_COLOR: Record<string, string> = {
  "🟢": "text-kelp-400",
  "🔴": "text-alarm-400",
  "⚪": "text-sonar-300",
};

export default function Ticker() {
  const row = (keyPrefix: string, hidden: boolean) => (
    <div
      className="ticker-group"
      aria-hidden={hidden || undefined}
      key={keyPrefix}
    >
      {TICKER_ITEMS.map((item, i) => (
        <span className="ticker-item" key={`${keyPrefix}-${i}`}>
          <span>{item.emoji}</span>
          <span className={`font-semibold ${KIND_COLOR[item.emoji] ?? "text-ink-100"}`}>
            {item.amount}
          </span>
          <span className="text-ink-500">{item.text}</span>
          <span className="ticker-dot">◆</span>
        </span>
      ))}
    </div>
  );

  return (
    <div className="ticker" role="marquee" aria-label="Лента китовых алертов (демо)">
      <div className="ticker-track">
        {row("a", false)}
        {row("b", true)}
      </div>
    </div>
  );
}
