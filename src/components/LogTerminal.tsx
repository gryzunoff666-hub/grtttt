import { useEffect, useRef, useState } from "react";
import { LOG_LINES, type LogLine } from "../data/artifacts";

const LEVEL_CLS: Record<LogLine["level"], string> = {
  cmd: "text-kelp-300",
  info: "text-ink-300",
  warn: "text-amber-glow",
  error: "text-alarm-400",
};

export default function LogTerminal() {
  const [lines, setLines] = useState<LogLine[]>(() => LOG_LINES.slice(0, 4));
  const idxRef = useRef(4);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = setInterval(() => {
      setLines((prev) => {
        const next = LOG_LINES[idxRef.current % LOG_LINES.length];
        idxRef.current += 1;
        return [...prev, next].slice(-11);
      });
    }, 1500);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  return (
    <div className="term">
      <div className="term-head">
        <span className="term-dot term-r" />
        <span className="term-dot term-y" />
        <span className="term-dot term-g" />
        <span className="term-title">whale@vps: /opt/whale-monitor — tail -f monitor.log</span>
        <span className="term-live">
          <span className="live-dot" />
          поток
        </span>
      </div>
      <div className="term-body" ref={bodyRef}>
        {lines.map((line, i) => (
          <div className={`term-line ${LEVEL_CLS[line.level]}`} key={i}>
            {line.text}
          </div>
        ))}
        <div className="term-line text-ink-500">
          <span className="cursor" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
