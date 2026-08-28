import monitorPy from "../artifacts/monitor.py?raw";
import requirementsTxt from "../artifacts/requirements.txt?raw";
import envExample from "../artifacts/env.example?raw";
import systemdUnit from "../artifacts/whale-monitor.service?raw";

export type Lang = "python" | "ini" | "bash";

export type Artifact = {
  id: string;
  filename: string;
  lang: Lang;
  note: string;
  code: string;
};

export const ARTIFACTS: Artifact[] = [
  {
    id: "monitor",
    filename: "monitor.py",
    lang: "python",
    note: "Полный исходник бота: опрос Tronscan, классификация, Telegram, дедупликация, логи",
    code: monitorPy,
  },
  {
    id: "requirements",
    filename: "requirements.txt",
    lang: "ini",
    note: "Зависимости: requests и python-dotenv — и ничего лишнего",
    code: requirementsTxt,
  },
  {
    id: "env",
    filename: ".env (образец)",
    lang: "ini",
    note: "TRONSCAN_API_KEY, TELEGRAM_BOT_TOKEN, CHANNEL_ID — читаются через os.getenv",
    code: envExample,
  },
  {
    id: "systemd",
    filename: "whale-monitor.service",
    lang: "ini",
    note: "Юнит systemd для Ubuntu 24.04: автозапуск и рестарт при падении",
    code: systemdUnit,
  },
];

export type OutlineItem = { name: string; desc: string };

export const OUTLINE: OutlineItem[] = [
  { name: "конфигурация", desc: "порог 50 000 USDT, цикл 60 с, retry 3×30 с — константами в шапке" },
  { name: "EXCHANGES", desc: "словарь из 10+ биржевых кошельков: Binance, Bybit, OKX, HTX, KuCoin…" },
  { name: "setup_logging()", desc: "консоль + monitor.log, ротация 5 МБ × 3 файла" },
  { name: "class TxRegistry", desc: "дедупликация txid через processed_txs.txt с усечением" },
  { name: "fetch_transactions()", desc: "запрос Tronscan API, при ошибке retry через 30 с (макс. 3)" },
  { name: "extract_transfer()", desc: "разбор tokenTransferInfo: сумма = triggered_value / 1 000 000" },
  { name: "classify()", desc: "4 сценария: accumulation / dump risk / transfer / пропуск" },
  { name: "format_alert()", desc: "HTML-сообщение 🐋 USDT WHALE ALERT по спецификации" },
  { name: "send_telegram()", desc: "sendMessage с parse_mode=HTML, без превью ссылок" },
  { name: "main()", desc: "бесконечный цикл: опрос → обработка → sleep(60)" },
];

export type TickerItem = { emoji: string; amount: string; text: string };

export const TICKER_ITEMS: TickerItem[] = [
  { emoji: "🟢", amount: "120,000 USDT", text: "withdrawn from Binance" },
  { emoji: "🔴", amount: "87,500 USDT", text: "deposited to OKX" },
  { emoji: "⚪", amount: "210,000 USDT", text: "unknown ⇄ unknown" },
  { emoji: "🟢", amount: "64,200 USDT", text: "withdrawn from Bybit" },
  { emoji: "🔴", amount: "530,000 USDT", text: "deposited to Binance" },
  { emoji: "🟢", amount: "96,400 USDT", text: "withdrawn from KuCoin" },
  { emoji: "⚪", amount: "75,000 USDT", text: "unknown ⇄ unknown" },
  { emoji: "🔴", amount: "58,900 USDT", text: "deposited to Gate.io" },
  { emoji: "🟢", amount: "1,250,000 USDT", text: "withdrawn from HTX" },
  { emoji: "🔴", amount: "73,300 USDT", text: "deposited to MEXC" },
  { emoji: "⚪", amount: "99,800 USDT", text: "unknown ⇄ unknown" },
  { emoji: "🟢", amount: "51,400 USDT", text: "withdrawn from Bitget" },
];

export type PhoneAlert = {
  emoji: string;
  classification: string;
  amount: string;
  exchange: string;
  txid: string;
  time: string;
  kind: "green" | "red" | "white";
};

export const PHONE_ALERTS: PhoneAlert[] = [
  {
    emoji: "🟢",
    classification: "ACCUMULATION: 120,000.00 USDT withdrawn from Binance",
    amount: "120,000.00",
    exchange: "Binance",
    txid: "e3f1c4d8ab0219f77b6c54d09e88a21b",
    time: "14:02",
    kind: "green",
  },
  {
    emoji: "🔴",
    classification: "DUMP RISK: 87,500.00 USDT deposited to OKX",
    amount: "87,500.00",
    exchange: "OKX",
    txid: "9b44d1f07ce83a2b15d90f6c2177e0a4",
    time: "14:03",
    kind: "red",
  },
  {
    emoji: "⚪",
    classification: "LARGE TRANSFER: 210,000.00 USDT between unknown wallets",
    amount: "210,000.00",
    exchange: "N/A",
    txid: "5c8e22a1d4f0b96c3e77aa19f03b84c2",
    time: "14:04",
    kind: "white",
  },
  {
    emoji: "🟢",
    classification: "ACCUMULATION: 64,200.00 USDT withdrawn from Bybit",
    amount: "64,200.00",
    exchange: "Bybit",
    txid: "7d02aa93e51c48f6b0d2e7a9410cc41f",
    time: "14:06",
    kind: "green",
  },
  {
    emoji: "🔴",
    classification: "DUMP RISK: 530,000.00 USDT deposited to Binance",
    amount: "530,000.00",
    exchange: "Binance",
    txid: "b19f04ce77a2d385c6e1f90b448ad7e3",
    time: "14:07",
    kind: "red",
  },
  {
    emoji: "🟢",
    classification: "ACCUMULATION: 96,400.00 USDT withdrawn from KuCoin",
    amount: "96,400.00",
    exchange: "KuCoin",
    txid: "2fe8d10b93c5a76f4e21d80a6cb3f917",
    time: "14:09",
    kind: "green",
  },
];

export type LogLine = { level: "cmd" | "info" | "warn" | "error"; text: string };

export const LOG_LINES: LogLine[] = [
  { level: "cmd", text: "$ .venv/bin/python monitor.py" },
  { level: "info", text: "2026-02-11 14:00:01 | INFO    | USDT Whale Monitor запущен: порог 50,000 USDT, опрос раз в 60 сек" },
  { level: "info", text: "2026-02-11 14:00:01 | INFO    | Загружено 128 txid из processed_txs.txt" },
  { level: "info", text: "2026-02-11 14:00:02 | INFO    | Получено транзакций: 20" },
  { level: "info", text: "2026-02-11 14:00:03 | INFO    | 🟢 e3f1c4d8ab…  TMuA6Y…reY9 → TXk2vB…9sPq  (120,000.00 USDT)" },
  { level: "info", text: "2026-02-11 14:00:03 | INFO    | Пропуск (exchange → exchange): 7d02aa93e5…" },
  { level: "info", text: "2026-02-11 14:00:04 | INFO    | Отправлено алертов: 1" },
  { level: "info", text: "2026-02-11 14:01:04 | INFO    | Получено транзакций: 20" },
  { level: "warn", text: "2026-02-11 14:01:05 | WARNING | Попытка 1/3 не удалась: HTTPSConnectionPool (timed out)" },
  { level: "warn", text: "2026-02-11 14:01:05 | INFO    | Повтор через 30 сек…" },
  { level: "info", text: "2026-02-11 14:01:36 | INFO    | Получено транзакций: 20" },
  { level: "info", text: "2026-02-11 14:01:37 | INFO    | 🔴 9b44d1f07c…  TQh8mZ…4wR1 → TLLM21…TbHm  (87,500.00 USDT)" },
  { level: "info", text: "2026-02-11 14:01:38 | INFO    | Отправлено алертов: 1" },
  { level: "info", text: "2026-02-11 14:02:38 | INFO    | Получено транзакций: 20" },
  { level: "info", text: "2026-02-11 14:02:39 | INFO    | ⚪ 5c8e22a1d4…  TWj3kQ…m8Yb → TAq7vD…2hNc  (210,000.00 USDT)" },
  { level: "info", text: "2026-02-11 14:02:40 | INFO    | Отправлено алертов: 1" },
];
