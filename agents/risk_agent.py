"""Agente de Risco (F2) — reutiliza quant.risk e agents.risk_manager."""

from dataclasses import dataclass
from typing import Any

from quant.risk import assess_risk, RiskLimits


@dataclass
class RiskReport:
    approved: bool
    reasons: list[str]
    max_loss: float | None
    risk_reward: float | None


class RiskAgent:
    def run(self, proposal, quotes, spot, t, r, drift, limits: RiskLimits, use_book: bool, events=None, today=None) -> RiskReport:
        risk = assess_risk(proposal, quotes, spot, t, r, drift, limits, use_book, events=events, today=today)
        return RiskReport(
            approved=bool(getattr(risk, "is_approved", True)),
            reasons=list(getattr(risk, "reasons", [])),
            max_loss=getattr(risk, "max_loss", None),
            risk_reward=getattr(risk, "risk_reward_ratio", None),
        )
