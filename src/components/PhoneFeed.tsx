import { useEffect, useState } from "react";
import { PHONE_ALERTS, type PhoneAlert } from "../data/artifacts";

const KIND_BORDER: Record<PhoneAlert["kind"], string> = {
  green: "tg-green",
  red: "tg-red",
  white: "tg-white",
};

function Message({ alert }: { alert: PhoneAlert }) {
  return (
    <div className={`tg-bubble ${KIND_BORDER[alert.kind]}`}>
      <div className="tg-title">🐋 USDT WHALE ALERT</div>
      <div className="tg-line tg-class">
        {alert.emoji} {alert.classification}
      </div>
      <div className="tg-line">
        {"\u00A0"}Amount: <b>{alert.amount} USDT</b>
      </div>
      <div className="tg-line">🏦 Exchange: {alert.exchange}</div>
      <div className="tg-line tg-tx">
        🔗 TX: tronscan.org/#/transaction/
        <span className="tg-txid">{alert.txid.slice(0, 14)}…</span>
      </div>
      <div className="tg-footer">⏰ 2026-02-11 {alert.time}:00 UTC</div>
    </div>
  );
}

export default function PhoneFeed() {
  const [feed, setFeed] = useState<PhoneAlert[]>(() => PHONE_ALERTS.slice(0, 2));
  const [counter, setCounter] = useState(2);

  useEffect(() => {
    const id = setInterval(() => {
      setFeed((prev) => {
        const next = PHONE_ALERTS[counter % PHONE_ALERTS.length];
        return [next, ...prev].slice(0, 3);
      });
      setCounter((c) => c + 1);
    }, 4600);
    return () => clearInterval(id);
  }, [counter]);

  return (
    <div className="phone-wrap">
      <div className="sonar" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="phone">
        <div className="phone-notch" aria-hidden="true" />
        <div className="phone-head">
          <div className="phone-avatar" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 14c2-5 6-8 10-8 3 0 6 2 8 5-1.5 0-2.5.5-3 1.5-.5-1-1.5-1.5-3-1.5-1 2-3 3.5-6 3.5-2 0-4.5-.5-6-2.5Z" />
              <path d="M3 14c1.5 3.5 5 6 9 6s7.5-2.5 9-6" />
              <path d="M7.5 19.5 6 22M16.5 19.5 18 22" />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="phone-name">USDT Whale Alert</div>
            <div className="phone-sub">канал · бот онлайн</div>
          </div>
          <span className="live-pill">
            <span className="live-dot" />
            LIVE
          </span>
        </div>
        <div className="phone-body">
          {feed.map((alert, i) => (
            <div
              key={`${alert.txid}-${counter}-${i}`}
              className={i === 0 ? "msg-in" : undefined}
            >
              <Message alert={alert} />
            </div>
          ))}
          <div className="phone-date">сегодня</div>
        </div>
      </div>
      <p className="phone-caption">
        Так выглядит каждый алерт в канале — демо-лента, реальные сообщения шлёт{" "}
        <code>send_telegram()</code>
      </p>
    </div>
  );
}
