from agents.jarbas import JarbasOrchestrator
from tests.helpers import leg

def test_math_validate_consistent():
    orch = JarbasOrchestrator()
    legs = [leg("BUY", "CALL", 40.0, 1.0), leg("SELL", "CALL", 42.0, 0.5)]
    res = orch.handle("math.validate", {"legs": [l.__dict__ for l in legs]})
    assert res["consistent"] is True
    assert res["max_profit"] is not None

def test_unknown_task():
    orch = JarbasOrchestrator()
    res = orch.handle("foo", {})
    assert "error" in res
    assert orch.records[-1].ok is False
