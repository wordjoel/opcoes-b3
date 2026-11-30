"""Validação matemática independente do payoff (grade densa)."""

from collections.abc import Sequence

import numpy as np

from core.types import LegAction, OptionKind, OptionLeg

_GRID_POINTS = 200_001


def independent_pnl(legs: Sequence[OptionLeg], price: float) -> float:
    total = 0.0
    for leg in legs:
        intrinsic = max(price - leg.strike, 0.0) if leg.kind is OptionKind.CALL else max(leg.strike - price, 0.0)
        direction = 1.0 if leg.action is LegAction.BUY else -1.0
        total += direction * (intrinsic - leg.premium) * leg.quantity
    return total


def independent_analysis(legs: Sequence[OptionLeg]) -> dict:
    strikes = sorted({leg.strike for leg in legs})
    lo = 0.0
    hi = max(strikes[-1] * 3.0, 1.0) if strikes else 1.0
    prices = np.linspace(lo, hi, _GRID_POINTS)
    pnls = np.array([independent_pnl(legs, float(p)) for p in prices])
    max_profit = float(pnls.max())
    max_loss = float((-pnls).max())
    be = []
    for i in range(len(prices) - 1):
        if abs(pnls[i]) < 1e-9 and 0 < i < len(prices) - 1 and pnls[i - 1] * pnls[i + 1] < 0:
            be.append(float(prices[i]))
        if abs(pnls[i]) > 1e-9 and abs(pnls[i + 1]) > 1e-9 and pnls[i] * pnls[i + 1] < 0:
            frac = -pnls[i] / (pnls[i + 1] - pnls[i])
            be.append(float(prices[i] + frac * (prices[i + 1] - prices[i])))
    uniq = []
    for b in be:
        if not uniq or abs(b - uniq[-1]) > 1e-3:
            uniq.append(b)
    slope = sum((1 if l.action is LegAction.BUY else -1) * l.quantity for l in legs if l.kind is OptionKind.CALL)
    max_profit_out = None if slope > 0 else max_profit
    max_loss_out = None if slope < 0 else max_loss
    return {
        "max_profit": max_profit_out,
        "max_loss": max_loss_out,
        "breakevens": tuple(uniq),
    }
