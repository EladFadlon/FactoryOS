from factoryos_agents.order_rules import decide_by_rule


def test_no_shortfall_accepts():
    assert decide_by_rule(0)["decision"] == "accept"

def test_shortfall_escalates():
    assert decide_by_rule(26)["decision"] == "escalate"
