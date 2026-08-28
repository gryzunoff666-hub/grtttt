import { useState, type ReactNode } from "react";
import Ticker from "./components/Ticker";
import PhoneFeed from "./components/PhoneFeed";
import LogTerminal from "./components/LogTerminal";
import Pipeline from "./components/Pipeline";
import Matrix from "./components/Matrix";
import CodeBlock from "./components/CodeBlock";
import Deploy from "./components/Deploy";
import Reveal from "./components/Reveal";
import { ARTIFACTS, OUTLINE } from "./data/artifacts";

function Logo() {
  return (
    <svg viewBox="0 0 32 32" width="30" height="30" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#0a2033" stroke="rgba(139,196,225,0.25)" />
      <path
        d="M6 20c3-7 8-10 13-9 3 .5 5.5 2.5 7 5-1.8 0-3 .7-3.6 1.8-.6-1.1-1.8-1.8-3.4-1.8-1.2 2.4-3.6 4-7 4-2.4 0-4.7-.8-6-3Z"
        stroke="#41e8ae"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="22.5" cy="13" r="1" fill="#41e8ae" />
    </svg>
  );
}

function SecHead({
  index,
  over,
  title,
  desc,
}: {
  index: string;
  over: string;
  title: string;
  desc?: string;
}) {
  return (
    <Reveal>
      <div className="mb-8 md:mb-10">
        <div className="sec-over">
          {index} <span className="text-ink-600">/</span> {over}
        </div>
        <h2 className="sec-title mt-2.5">{title}</h2>
        {desc ? (
          <p className="mt-3 max-w-2xl text-[0.88rem] leading-relaxed text-ink-500">{desc}</p>
        ) : null}
      </div>
    </Reveal>
  );
}

function NoteCard({ title, text, icon }: { title: string; text: ReactNode; icon: ReactNode }) {
  return (
    <div className="note-item">
      <span className="note-marker">{icon}</span>
      <div>
        <div className="note-title">{title}</div>
        <div className="note-text">{text}</div>
      </div>
    </div>
  );
}

const noteIcon = (d: string) => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export default function App() {
  const [tabId, setTabId] = useState("monitor");
  const active = ARTIFACTS.find((a) => a.id === tabId) ?? ARTIFACTS[0];

  return (
    <div className="relative min-h-screen">
      <div className="bg-glow" aria-hidden="true" />
      <div className="bg-grid" aria-hidden="true" />
      <div className="bg-noise" aria-hidden="true" />

      {/* ── Навигация ── */}
      <header className="nav">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-5 py-3.5 md:px-8">
          <a href="#top" className="flex items-center gap-2.5 no-underline">
            <Logo />
            <span className="font-display text-[0.82rem] font-bold tracking-wide text-ink-100">
              WHALE<span className="text-kelp-400">·</span>MONITOR
            </span>
          </a>
          <nav className="ml-auto hidden items-center gap-5 md:flex">
            <a className="nav-link" href="#pipeline">
              конвейер
            </a>
            <a className="nav-link" href="#logic">
              логика
            </a>
            <a className="nav-link" href="#code">
              код
            </a>
            <a className="nav-link" href="#deploy">
              деплой
            </a>
            <a className="nav-link" href="#notes">
              заметки
            </a>
          </nav>
          <span className="live-pill">
            <span className="live-dot" />
            TRC20 · LIVE
          </span>
        </div>
      </header>

      {/* ── Бегущая лента алертов ── */}
      <Ticker />

      <main id="top" className="relative z-10 mx-auto max-w-6xl px-5 md:px-8">
        {/* ── Командный пункт ── */}
        <section className="grid items-center gap-12 pb-14 pt-12 md:pt-16 lg:grid-cols-[1.12fr_0.88fr] lg:gap-8">
          <div>
            <Reveal>
              <span className="overline-chip">
                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m8 6-5 6 5 6M16 6l5 6-5 6" />
                </svg>
                monitor.py · python 3.12 · systemd-ready
              </span>
            </Reveal>
            <Reveal delay={80}>
              <h1 className="hero-title mt-6">
                Каждый <span className="text-kelp-400">китовый перевод</span> USDT — в Telegram
                за&nbsp;60&nbsp;секунд
              </h1>
            </Reveal>
            <Reveal delay={160}>
              <p className="mt-6 max-w-xl text-[0.95rem] leading-relaxed text-ink-300">
                Скрипт опрашивает Tronscan, отбирает переводы USDT&nbsp;(TRC20) крупнее{" "}
                <b className="text-ink-100">50&nbsp;000</b>, распознаёт кошельки десяти бирж и шлёт
                в канал классифицированные алерты: накопление, риск дампа, крупные переводы.
                Дедупликация, ретраи и логи — из коробки. Ниже — полный исходник и деплой на
                Ubuntu&nbsp;24.04.
              </p>
            </Reveal>
            <Reveal delay={240}>
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <a href="#code" className="btn btn-primary">
                  Полный код monitor.py
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 4v16m0 0 6-6m-6 6-6-6" />
                  </svg>
                </a>
                <a href="#deploy" className="btn btn-ghost">
                  Деплой за 6 шагов
                </a>
              </div>
            </Reveal>
            <Reveal delay={320}>
              <div className="mt-10 flex flex-wrap gap-x-8 gap-y-5">
                <div className="stat">
                  <div className="stat-num text-kelp-400">60 с</div>
                  <div className="stat-label">цикл опроса</div>
                </div>
                <div className="stat">
                  <div className="stat-num text-sonar-300">50 000+</div>
                  <div className="stat-label">порог, USDT</div>
                </div>
                <div className="stat">
                  <div className="stat-num text-amber-glow">10+</div>
                  <div className="stat-label">бирж в словаре</div>
                </div>
                <div className="stat">
                  <div className="stat-num text-alarm-300">3×30 с</div>
                  <div className="stat-label">retry при ошибке API</div>
                </div>
              </div>
            </Reveal>
          </div>
          <Reveal delay={200}>
            <PhoneFeed />
          </Reveal>
        </section>

        {/* ── Живой лог ── */}
        <section className="pb-6">
          <Reveal>
            <LogTerminal />
          </Reveal>
        </section>

        {/* ── Конвейер ── */}
        <section id="pipeline" className="py-16">
          <SecHead
            index="01"
            over="конвейер"
            title="От свежего блока TRON до пуша в канал"
            desc="Один проход цикла: запрос → фильтр по сумме → сверка со словарём бирж → проверка на повтор → отправка. Всё синхронно, на одной машине, без очередей и баз данных."
          />
          <Pipeline />
        </section>

        {/* ── Логика классификации ── */}
        <section id="logic" className="py-16">
          <SecHead
            index="02"
            over="логика"
            title="Классификация: биржа против неизвестного кошелька"
            desc="Направление перевода решает всё. Отток с биржи — сигнал накопления, приток на биржу — риск распродажи, внутренние перемещения бирж не шумят."
          />
          <Matrix />
        </section>

        {/* ── Исходники ── */}
        <section id="code" className="py-16">
          <SecHead
            index="03"
            over="исходники"
            title="Полный код — без сокращений"
            desc="Четыре файла: сам бот, зависимости, образец .env и юнит systemd. Копируйте прямо со страницы или скачивайте — содержимое идентично файлам проекта."
          />
          <div className="grid gap-6 lg:grid-cols-[1fr_290px]">
            <div>
              <Reveal>
                <div className="mb-4 flex flex-wrap gap-2">
                  {ARTIFACTS.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      className={`tab ${a.id === active.id ? "tab-active" : ""}`}
                      onClick={() => setTabId(a.id)}
                    >
                      {a.filename}
                    </button>
                  ))}
                </div>
              </Reveal>
              <Reveal delay={80}>
                <CodeBlock artifact={active} />
              </Reveal>
            </div>
            <div className="flex flex-col gap-4">
              <Reveal delay={140}>
                <div className="rounded-2xl border border-line bg-abyss-800/40 p-5">
                  <div className="sec-over mb-4">что внутри monitor.py</div>
                  <div className="flex flex-col gap-1">
                    {OUTLINE.map((item) => (
                      <div key={item.name} className="outline-item">
                        <div className="outline-name">{item.name}</div>
                        <div className="outline-desc">{item.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
              <Reveal delay={220}>
                <div className="rounded-2xl border border-line bg-abyss-800/40 p-5">
                  <div className="sec-over mb-3" style={{ color: "#ffc766" }}>
                    формат алерта
                  </div>
                  <pre className="overflow-x-auto font-mono text-[0.66rem] leading-relaxed text-ink-300">
{`<b>🐋 USDT WHALE ALERT</b>
🟢 ACCUMULATION: 120,000.00
   USDT withdrawn from Binance
 Amount: 120,000.00 USDT
🏦 Exchange: Binance
🔗 TX: tronscan.org/#/…
⏰ 2026-02-11 14:02:03 UTC`}
                  </pre>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ── Деплой ── */}
        <section id="deploy" className="py-16">
          <SecHead
            index="04"
            over="деплой"
            title="Ubuntu 24.04: запуск за шесть шагов"
            desc="VPS за рубежом — Telegram API доступен напрямую, без прокси. systemd держит бота в живых: упал — перезапустится через 15 секунд."
          />
          <Deploy />
        </section>

        {/* ── Заметки ── */}
        <section id="notes" className="py-16">
          <SecHead index="05" over="заметки" title="Перед запуском" />
          <div className="grid gap-3.5 md:grid-cols-2">
            <Reveal>
              <NoteCard
                title="Биржи ротируют кошельки"
                icon={noteIcon("M12 3a6 6 0 0 1 6 6c0 4-2.5 5.5-2.5 8h-7C8.5 14.5 6 13 6 9a6 6 0 0 1 6-6ZM9.5 20.5h5")}
                text={
                  <>
                    Binance, Bybit и OKX в словаре — широко известные горячие кошельки. Остальные
                    записи — стартовые: сверяйте адреса по подписанным аккаунтам в Tronscan и
                    дополняйте <span className="font-mono text-kelp-300">EXCHANGES</span> по мере
                    необходимости.
                  </>
                }
              />
            </Reveal>
            <Reveal delay={70}>
              <NoteCard
                title="Tronscan rate limits"
                icon={noteIcon("M12 8v5l3 2M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9Z")}
                text={
                  <>
                    Без ключа лимиты строже — получите бесплатный{" "}
                    <span className="font-mono text-kelp-300">TRONSCAN_API_KEY</span>; скрипт шлёт
                    его в заголовке TRON-PRO-API-KEY. Цикл раз в 60 секунд спокойно укладывается
                    в квоты.
                  </>
                }
              />
            </Reveal>
            <Reveal delay={140}>
              <NoteCard
                title="Бот и канал"
                icon={noteIcon("m21 4-4 16-6.5-5.5L7 17l.5-4.5L21 4Z")}
                text={
                  <>
                    Добавьте бота администратором канала.{" "}
                    <span className="font-mono text-kelp-300">CHANNEL_ID</span> — это{" "}
                    <span className="font-mono">@имя_канала</span> или числовой id вида{" "}
                    <span className="font-mono">-100…</span>
                  </>
                }
              />
            </Reveal>
            <Reveal delay={210}>
              <NoteCard
                title="Тюнинг — в шапке файла"
                icon={noteIcon("M4 7h10M18 7h2M4 17h2M10 17h10M4 12h16M8 5v4M16 15v4")}
                text={
                  <>
                    Порог <span className="font-mono">MIN_AMOUNT</span>, интервал{" "}
                    <span className="font-mono">POLL_INTERVAL</span>, ретраи{" "}
                    <span className="font-mono">MAX_RETRIES / RETRY_DELAY</span> — константы в
                    начале monitor.py, меняются без правки логики.
                  </>
                }
              />
            </Reveal>
            <Reveal delay={280}>
              <NoteCard
                title="Дедупликация не разрастается"
                icon={noteIcon("M4.5 4.5h15v15h-15zM8.5 12.2l2.4 2.4 4.6-5")}
                text={
                  <>
                    <span className="font-mono text-kelp-300">processed_txs.txt</span> хранит до
                    100 000 txid; при переполнении автоматически усечётся до свежей половины —
                    чистить руками не нужно.
                  </>
                }
              />
            </Reveal>
            <Reveal delay={350}>
              <NoteCard
                title="Это мониторинг, не сигнал к сделке"
                icon={noteIcon("M12 4v6m0 4.5v.5M3.5 19h17L12 5 3.5 19Z")}
                text="Китовый перевод — факт перемещения средств, а не рекомендация. Решения по рынку скрипт за вас не принимает и принимать не должен."
              />
            </Reveal>
          </div>
        </section>
      </main>

      {/* ── Футер ── */}
      <footer className="relative z-10 mt-6 border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-7 md:px-8">
          <span className="flex items-center gap-2.5">
            <Logo />
            <span className="font-display text-[0.72rem] font-bold text-ink-300">
              WHALE<span className="text-kelp-400">·</span>MONITOR
            </span>
          </span>
          <span className="font-mono text-[0.68rem] text-ink-600">
            monitor.py + requirements.txt · Python 3.12 · Ubuntu 24.04 · Tronscan API → Telegram
          </span>
          <span className="ml-auto font-mono text-[0.68rem] text-ink-600">
            USDT · TRC20 · TR7NH…j6t
          </span>
        </div>
      </footer>
    </div>
  );
}
