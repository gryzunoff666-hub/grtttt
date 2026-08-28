import type { ReactNode } from "react";
import Reveal from "./Reveal";

type Step = {
  title: string;
  desc: string;
  icon: ReactNode;
};

const icon = (paths: ReactNode) => (
  <svg
    viewBox="0 0 24 24"
    width="22"
    height="22"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {paths}
  </svg>
);

const STEPS: Step[] = [
  {
    title: "Tronscan API",
    desc: "GET /api/transaction, 20 свежих USDT-транзакций, сортировка −timestamp",
    icon: icon(
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="4.5" />
        <path d="M12 12 18 6" />
        <circle cx="12" cy="12" r="0.6" fill="currentColor" />
      </>
    ),
  },
  {
    title: "Фильтр > 50 000",
    desc: "triggered_value / 1 000 000 — оставляем только крупные переводы",
    icon: icon(
      <>
        <path d="M4 5h16l-6.2 7.4V19l-3.6-2v-4.6L4 5Z" />
      </>
    ),
  },
  {
    title: "Словарь бирж",
    desc: "10+ кошельков: Binance, Bybit, OKX, KuCoin, Gate.io, MEXC…",
    icon: icon(
      <>
        <path d="M3 9.5 12 4l9 5.5" />
        <path d="M5 10v8M9.7 10v8M14.3 10v8M19 10v8" />
        <path d="M3.5 20.5h17" />
      </>
    ),
  },
  {
    title: "Дедупликация",
    desc: "txid пишется в processed_txs.txt и проверяется до отправки",
    icon: icon(
      <>
        <rect x="4.5" y="4.5" width="15" height="15" rx="3" />
        <path d="m8.5 12.2 2.4 2.4 4.6-5" />
      </>
    ),
  },
  {
    title: "Telegram",
    desc: "sendMessage, parse_mode=HTML — 🟢 accumulation / 🔴 dump risk / ⚪ transfer",
    icon: icon(
      <>
        <path d="m21 4-4 16-6.5-5.5L7 17l.5-4.5L21 4Z" />
        <path d="M21 4 10.5 12.5" />
      </>
    ),
  },
];

export default function Pipeline() {
  return (
    <div className="pipeline-wrap">
      <div className="pipeline-rail" aria-hidden="true">
        <div className="pipeline-pulse" />
      </div>
      <div className="pipeline-grid">
        {STEPS.map((step, i) => (
          <Reveal key={step.title} delay={i * 90}>
            <div className="pipe-step">
              <div className="pipe-node">
                {step.icon}
                <span className="pipe-num">{i + 1}</span>
              </div>
              <h3 className="pipe-title">{step.title}</h3>
              <p className="pipe-desc">{step.desc}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
