from quant.independent_payoff import independent_analysis
from quant.payoff import analyze_payoff
from quant.strategies import STRUCTURES
from tests.helpers import EXPIRY, chain, quote
from tests.test_strategies_risk import full_grid, SPOT, candidates_by_key


def test_independent_payoff_matches_engine_for_all_structures():
    built, _ = candidates_by_key()
    for key, cand in built.items():
        legs = cand.proposal.legs
        eng = analyze_payoff(legs)
        ind = independent_analysis(legs)
        # max_profit
        if eng.max_profit is None:
            assert ind["max_profit"] is None or ind["max_profit"] > 1e6
        else:
            assert abs((ind["max_profit"] or 0) - eng.max_profit) < 1.0, (key, ind["max_profit"], eng.max_profit)
        # max_loss
        if eng.max_loss is None:
            assert ind["max_loss"] is None or ind["max_loss"] > 1e6
        else:
            assert abs((ind["max_loss"] or 0) - eng.max_loss) < 1.0, (key, ind["max_loss"], eng.max_loss)
        # breakevens count
        assert len(ind["breakevens"]) == len(eng.breakevens), (key, ind["breakevens"], eng.breakevens)
        for a, b in zip(ind["breakevens"], eng.breakevens):
            assert abs(a - b) < 0.5, (key, a, b)
