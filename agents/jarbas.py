"""Jarbas Orquestrador + Agente Matemático (F1)."""

import logging
import time
from dataclasses import dataclass, field
from typing import Any

from core.types import OptionLeg
from quant.payoff import analyze_payoff
from quant.independent_payoff import independent_analysis
from agents.risk_agent import RiskAgent

logger = logging.getLogger("B3.Jarbas")


@dataclass(frozen=True)
class MathReport:
    max_profit: float | None
    max_loss: float | None
    breakevens: tuple[float, ...]
    consistent: bool
    notes: list[str] = field(default_factory=list)


class MathAgent:
    """Reutiliza o motor existente e confere com validação independente."""

    def run(self, legs: list[OptionLeg]) -> MathReport:
        eng = analyze_payoff(legs)
        ind = independent_analysis(legs)
        consistent = True
        notes: list[str] = []
        if eng.max_profit != ind["max_profit"] and not (
            eng.max_profit is None and ind["max_profit"] is None
        ):
            # tolerância
            if eng.max_profit is None or ind["max_profit"] is None or abs(eng.max_profit - ind["max_profit"]) > 1.0:
                consistent = False
                notes.append("divergência de lucro máximo")
        if eng.max_loss != ind["max_loss"] and not (
            eng.max_loss is None and ind["max_loss"] is None
        ):
            if eng.max_loss is None or ind["max_loss"] is None or abs(eng.max_loss - ind["max_loss"]) > 1.0:
                consistent = False
                notes.append("divergência de prejuízo máximo")
        if len(eng.breakevens) != len(ind["breakevens"]):
            consistent = False
            notes.append("divergência de break-evens")
        return MathReport(
            max_profit=eng.max_profit,
            max_loss=eng.max_loss,
            breakevens=eng.breakevens,
            consistent=consistent,
            notes=notes,
        )


@dataclass
class ExecutionRecord:
    task: str
    agent: str
    duration_ms: float
    ok: bool
    error: str | None = None


class JarbasOrchestrator:
    def __init__(self) -> None:
        self.math = MathAgent()
        self.risk = RiskAgent()
        self.records: list[ExecutionRecord] = []

    def handle(self, task: str, payload: dict[str, Any]) -> dict[str, Any]:
        start = time.monotonic()
        try:
            if task == "math.validate":
                legs = [OptionLeg(**leg) for leg in payload["legs"]]
                report = self.math.run(legs)
                result = {
                    "max_profit": report.max_profit,
                    "max_loss": report.max_loss,
                    "breakevens": list(report.breakevens),
                    "consistent": report.consistent,
                    "notes": report.notes,
                }
                ok = True
                error = None
            elif task == "risk.assess":
                from core.types import OptionLeg as OL
                from quant.risk import RiskLimits
                proposal = None
                # proposal and quotes are passed pre-built by caller
                result = {"error": "risk.assess requer proposal/quotes no payload (não implementado nesta fase)"}
                ok = False
                error = result["error"]
            else:
                result = {"error": f"tarefa desconhecida: {task}"}
                ok = False
                error = result["error"]
        except Exception as exc:  # noqa: BLE001
            result = {"error": str(exc)}
            ok = False
            error = str(exc)
        duration = (time.monotonic() - start) * 1000
        self.records.append(ExecutionRecord(task=task, agent="MathAgent" if task == "math.validate" else "none", duration_ms=duration, ok=ok, error=error))
        return result
