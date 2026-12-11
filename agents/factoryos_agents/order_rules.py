def decide_by_rule(shortfall: int) -> dict:
    if shortfall == 0:
        return {"decision": "accept",
                "reason": "No shortfall, capacity is sufficient."}
    else:
        return {"decision": "escalate",
                "reason": f"Shortfall of {shortfall} boards, capacity is insufficient."}
