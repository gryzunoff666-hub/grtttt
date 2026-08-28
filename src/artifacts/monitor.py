#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
monitor.py — мониторинг крупных транзакций USDT (TRC20) в сети TRON.

Каждые 60 секунд опрашивает Tronscan API, отбирает переводы крупнее
50 000 USDT, классифицирует их по словарю биржевых адресов и отправляет
алерты в Telegram-канал. Дедупликация — через processed_txs.txt,
логи — в консоль и в monitor.log.

Переменные окружения (.env или export):
    TRONSCAN_API_KEY    — ключ Tronscan API (заголовок TRON-PRO-API-KEY)
    TELEGRAM_BOT_TOKEN  — токен бота от @BotFather
    CHANNEL_ID          — получатель: @channel_name или числовой chat_id
"""

from __future__ import annotations

import logging
import os
import sys
import time
from datetime import datetime, timezone
from logging.handlers import RotatingFileHandler

import requests
from dotenv import load_dotenv

load_dotenv()  # подтягивает переменные из .env в рабочей директории

# ─────────────────────────────── Конфигурация ────────────────────────────────

TRONSCAN_API_KEY: str = os.getenv("TRONSCAN_API_KEY", "")
TELEGRAM_BOT_TOKEN: str = os.getenv("TELEGRAM_BOT_TOKEN", "")
CHANNEL_ID: str = os.getenv("CHANNEL_ID", "")

API_URL = "https://apilist.tronscan.org/api/transaction"
API_PARAMS = {
    "sort": "-timestamp",  # сначала самые свежие
    "limit": 20,           # 20 транзакций за запрос
    "token": "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t",  # контракт USDT (TRC20)
    "start": 0,
}

MIN_AMOUNT = 50_000        # порог «крупной» транзакции, USDT
USDT_DECIMALS = 1_000_000  # делитель triggered_value / amount_str (6 знаков)

POLL_INTERVAL = 60         # период основного цикла, сек
RETRY_DELAY = 30           # пауза между попытками при ошибке API, сек
MAX_RETRIES = 3            # максимум попыток на один запрос
HTTP_TIMEOUT = 20          # таймаут одного HTTP-запроса, сек
SEND_PAUSE = 0.6           # пауза между сообщениями в Telegram, сек

PROCESSED_FILE = "processed_txs.txt"  # дедупликация txid
LOG_FILE = "monitor.log"              # файл журнала
MAX_STORED_TXIDS = 100_000            # потолок размера хранилища дедупликации

# ───────────────────────── Словарь бирж (TRC20) ──────────────────────────────
# Горячие и холодные кошельки бирж. ВАЖНО: биржи периодически ротируют
# кошельки — сверяйте и дополняйте адреса по подписанным аккаунтам
# в Tronscan (tronscan.org -> поиск адреса -> имя аккаунта).

EXCHANGES: dict[str, str] = {
    "TMuA6YqfCeX8EhbfYEg5y7S4DqzSJireY9": "Binance",      # Binance hot wallet
    "TA5yYxyyat2XL1s8kkE9G1f9Wb4P2RgkfZ": "Bybit",        # Bybit hot wallet
    "TLLM21wteSPs4hKjbxgmH1L6poyMjeTbHm": "OKX",          # OKX hot wallet
    "TNN4qieFCgEH93nQAGmVZKtHQEc4eYzNG5": "Huobi (HTX)",  # сверьте в Tronscan
    "TQoLh9evEJTZv1a4MFbbEzE6HP2nRwRJdC": "KuCoin",       # сверьте в Tronscan
    "TXuLKjf8J8aCKgDgA5uczwn1yQNYVPLocY": "Gate.io",      # сверьте в Tronscan
    "TDPpj88JqLKLLEoYXx9yZUS2YSL2FZfNNq": "MEXC",         # сверьте в Tronscan
    "TQrY8bkbpXvPf2qFxvCE9HYd1n2vSm2Rkx": "Bitget",       # сверьте в Tronscan
    "TSEnKjA6V8mMgRQjKsFzR4dX5bN9wQzYhP": "Crypto.com",  # сверьте в Tronscan
    "TWd2yzw5yFc7HzydaB8xwDRfD5mSaG2RkT": "BingX",        # сверьте в Tronscan
    "TA2bc3mY4Ts9cX9fA5sHnT9vBmXqQcVfJq": "Binance Cold", # доп. кошелёк Binance
    "TFxTjxLsJdJhKJtG8VzqZ8aQ3pXhYb2cWe": "OKX Cold",     # доп. кошелёк OKX
}

# ─────────────────────────────── Логирование ─────────────────────────────────

def setup_logging() -> logging.Logger:
    """Логи в консоль и в monitor.log (ротация 5 МБ, 3 архивных файла)."""
    logger = logging.getLogger("whale_monitor")
    logger.setLevel(logging.INFO)
    formatter = logging.Formatter(
        "%(asctime)s | %(levelname)-7s | %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
    )

    console = logging.StreamHandler(sys.stdout)
    console.setFormatter(formatter)
    logger.addHandler(console)

    file_handler = RotatingFileHandler(
        LOG_FILE, maxBytes=5 * 1024 * 1024, backupCount=3, encoding="utf-8"
    )
    file_handler.setFormatter(formatter)
    logger.addHandler(file_handler)
    return logger


log = setup_logging()


# ───────────────────── Дедупликация обработанных транзакций ──────────────────

class TxRegistry:
    """Хранит уже обработанные txid в памяти и в processed_txs.txt."""

    def __init__(self, path: str, limit: int) -> None:
        self.path = path
        self.limit = limit
        self._order: list[str] = []
        self._seen: set[str] = set()
        self._load()

    def _load(self) -> None:
        if not os.path.exists(self.path):
            log.info("Файл %s не найден — начинаем с пустого списка", self.path)
            return
        with open(self.path, "r", encoding="utf-8") as fh:
            for line in fh:
                txid = line.strip()
                if txid and txid not in self._seen:
                    self._seen.add(txid)
                    self._order.append(txid)
        log.info("Загружено %d txid из %s", len(self._seen), self.path)

    def contains(self, txid: str) -> bool:
        return txid in self._seen

    def add(self, txid: str) -> None:
        if txid in self._seen:
            return
        self._seen.add(txid)
        self._order.append(txid)
        with open(self.path, "a", encoding="utf-8") as fh:
            fh.write(txid + "\n")
        if len(self._order) > self.limit:
            self._truncate()

    def _truncate(self) -> None:
        """Оставляем свежую половину записей, чтобы файл не рос бесконечно."""
        self._order = self._order[-self.limit // 2:]
        self._seen = set(self._order)
        tmp_path = self.path + ".tmp"
        with open(tmp_path, "w", encoding="utf-8") as fh:
            fh.writelines(txid + "\n" for txid in self._order)
        os.replace(tmp_path, self.path)
        log.info("processed_txs.txt усечён до %d записей", len(self._order))


# ────────────────────────────── Tronscan API ─────────────────────────────────

class ApiError(RuntimeError):
    """Tronscan остался недоступен после всех повторных попыток."""


def fetch_transactions(session: requests.Session) -> list[dict]:
    """
    Запрашивает свежие USDT-транзакции. При ошибке — повтор через
    RETRY_DELAY секунд, не более MAX_RETRIES попыток.
    """
    headers = {"TRON-PRO-API-KEY": TRONSCAN_API_KEY} if TRONSCAN_API_KEY else {}
    last_error: Exception | None = None

    for attempt in range(1, MAX_RETRIES + 1):
        try:
            response = session.get(
                API_URL, params=API_PARAMS, headers=headers, timeout=HTTP_TIMEOUT
            )
            response.raise_for_status()
            payload = response.json()
            if payload.get("success") is False:
                raise ApiError(f"Tronscan вернул success=false: {payload}")
            return payload.get("data") or []
        except (requests.RequestException, ValueError, ApiError) as exc:
            last_error = exc
            log.warning("Попытка %d/%d не удалась: %s", attempt, MAX_RETRIES, exc)
            if attempt < MAX_RETRIES:
                log.info("Повтор через %d сек…", RETRY_DELAY)
                time.sleep(RETRY_DELAY)

    raise ApiError(f"API недоступен после {MAX_RETRIES} попыток: {last_error}")


def extract_transfer(tx: dict) -> tuple[str, str, float] | None:
    """
    Извлекает данные TRC20-перевода из транзакции.
    Возвращает (отправитель, получатель, сумма в USDT) либо None.
    """
    info = tx.get("tokenTransferInfo") or {}
    sender = (
        info.get("fromAddress")
        or info.get("from_address")
        or tx.get("ownerAddress", "")
    )
    receiver = (
        info.get("toAddress")
        or info.get("to_address")
        or tx.get("toAddress", "")
    )

    symbol = (info.get("symbol") or info.get("token_abbr") or "").upper()
    if symbol and symbol != "USDT":
        return None

    # Сырая сумма в минимальных единицах: amount_str / triggered_value / amount
    raw = info.get("amount_str", info.get("triggered_value", info.get("amount")))
    if raw in (None, ""):
        return None
    try:
        amount = float(raw) / USDT_DECIMALS
    except (TypeError, ValueError):
        return None
    return sender, receiver, amount


# ───────────────────────── Классификация переводов ───────────────────────────

def classify(amount: float, sender: str, receiver: str) -> tuple[str, str, str | None]:
    """
    Классифицирует перевод по направлению.
    Возвращает (эмодзи, текст классификации, имя биржи либо None).
    Для exchange → exchange возвращает маркер «SKIP».
    """
    source_exchange = EXCHANGES.get(sender)
    target_exchange = EXCHANGES.get(receiver)
    pretty = f"{amount:,.2f}"

    if source_exchange and target_exchange:
        # Биржа → биржа: не отправляем
        return "⏭", "SKIP", source_exchange
    if source_exchange:
        # Биржа → неизвестный кошелёк: накопление
        return "🟢", f"ACCUMULATION: {pretty} USDT withdrawn from {source_exchange}", source_exchange
    if target_exchange:
        # Неизвестный кошелёк → биржа: риск дампа
        return "🔴", f"DUMP RISK: {pretty} USDT deposited to {target_exchange}", target_exchange
    # Неизвестный → неизвестный: крупный перевод
    return "⚪", f"LARGE TRANSFER: {pretty} USDT between unknown wallets", None


def format_alert(
    emoji: str,
    classification: str,
    amount: float,
    exchange: str | None,
    txid: str,
    timestamp_ms: int,
) -> str:
    """Собирает HTML-сообщение для Telegram по заданному формату."""
    when = datetime.fromtimestamp(timestamp_ms / 1000, tz=timezone.utc)
    return (
        "<b>🐋 USDT WHALE ALERT</b>\n"
        f"{emoji} {classification}\n"
        f" Amount: {amount:,.2f} USDT\n"
        f"🏦 Exchange: {exchange or 'N/A'}\n"
        f"🔗 TX: https://tronscan.org/#/transaction/{txid}\n"
        f"⏰ {when.strftime('%Y-%m-%d %H:%M:%S UTC')}"
    )


# ─────────────────────────────── Telegram ────────────────────────────────────

def send_telegram(session: requests.Session, html: str) -> bool:
    """Отправляет HTML-сообщение в канал/чат. Возвращает True при успехе."""
    url = f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendMessage"
    payload = {
        "chat_id": CHANNEL_ID,
        "text": html,
        "parse_mode": "HTML",
        "disable_web_page_preview": True,
    }
    try:
        response = session.post(url, json=payload, timeout=HTTP_TIMEOUT)
        response.raise_for_status()
        if response.json().get("ok"):
            return True
        log.error("Telegram отклонил сообщение: %s", response.text[:300])
    except requests.RequestException as exc:
        log.error("Не удалось отправить в Telegram: %s", exc)
    return False


# ────────────────────────── Основной цикл обработки ──────────────────────────

def shorten(address: str) -> str:
    """Сокращает адрес для читаемости лога: TAbCdE…wXyZ."""
    return f"{address[:6]}…{address[-4:]}" if len(address) > 12 else address


def process_transactions(
    txs: list[dict],
    registry: TxRegistry,
    session: requests.Session,
) -> int:
    """Проходит список транзакций: фильтр, классификация, отправка."""
    sent = 0
    for tx in txs:
        txid = tx.get("hash") or tx.get("transactionId") or ""
        if not txid or registry.contains(txid):
            continue  # уже обработана ранее

        transfer = extract_transfer(tx)
        if transfer is None:
            continue  # не TRC20-перевод USDT (например, вызов контракта)

        sender, receiver, amount = transfer
        if amount <= MIN_AMOUNT:
            continue  # ниже порога «крупной» транзакции

        emoji, classification, exchange = classify(amount, sender, receiver)
        registry.add(txid)  # отмечаем обработанной до отправки

        if classification == "SKIP":
            log.info("Пропуск (exchange → exchange): %s", txid)
            continue

        timestamp_ms = tx.get("timestamp") or int(time.time() * 1000)
        html = format_alert(emoji, classification, amount, exchange, txid, timestamp_ms)
        log.info(
            "%s %s…  %s → %s  (%s USDT)",
            emoji, txid[:10], shorten(sender), shorten(receiver), f"{amount:,.2f}",
        )

        if send_telegram(session, html):
            sent += 1
        time.sleep(SEND_PAUSE)  # бережём лимиты Telegram
    return sent


def check_environment() -> None:
    """Проверяет обязательные переменные окружения, при отсутствии — выход."""
    missing = [
        name for name, value in (
            ("TELEGRAM_BOT_TOKEN", TELEGRAM_BOT_TOKEN),
            ("CHANNEL_ID", CHANNEL_ID),
        ) if not value
    ]
    if missing:
        log.error("Не заданы переменные окружения: %s", ", ".join(missing))
        log.error("Укажите их в файле .env (образец — env.example)")
        sys.exit(1)
    if not TRONSCAN_API_KEY:
        log.warning("TRONSCAN_API_KEY не задан — работаем без ключа (лимиты строже)")


def main() -> None:
    log.info("=" * 64)
    log.info(
        "USDT Whale Monitor запущен: порог %s USDT, опрос раз в %d сек",
        f"{MIN_AMOUNT:,}", POLL_INTERVAL,
    )
    check_environment()

    registry = TxRegistry(PROCESSED_FILE, MAX_STORED_TXIDS)
    session = requests.Session()

    while True:
        try:
            transactions = fetch_transactions(session)
            log.info("Получено транзакций: %d", len(transactions))
            sent = process_transactions(transactions, registry, session)
            if sent:
                log.info("Отправлено алертов: %d", sent)
        except ApiError as exc:
            log.error("%s — продолжаем в следующем цикле", exc)
        except Exception:  # noqa: BLE001 — цикл не должен умирать
            log.exception("Непредвиденная ошибка в основном цикле")
        time.sleep(POLL_INTERVAL)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        log.info("Остановлено пользователем (Ctrl+C)")
