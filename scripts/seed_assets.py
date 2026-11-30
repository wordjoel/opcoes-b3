"""Seed de ativos a partir de CSV. Idempotente: não duplica tickers existentes."""

import csv
from pathlib import Path


def load_tickers(csv_path: str) -> list[str]:
    tickers = []
    with open(csv_path, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            t = (row.get("ticker") or "").strip().upper()
            if t:
                tickers.append(t)
    return list(dict.fromkeys(tickers))
