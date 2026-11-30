"""Modelos tipados do importador COTAHIST (layout a confirmar com PDF oficial)."""

from dataclasses import dataclass
from datetime import date
from typing import Optional


@dataclass(frozen=True)
class CotahistHeader:
    record_type: str
    generation_date: Optional[date] = None
    source: str = "COTAHIST"


@dataclass(frozen=True)
class CotahistRecord:
    trade_date: date
    ticker: str
    market_type: str
    open: float
    high: float
    low: float
    close: float
    volume: float
    quantity: int
    trades: int
    isin: Optional[str] = None


@dataclass(frozen=True)
class CotahistTrailer:
    record_count: int
