"""Sessions 5-6: first LangGraph graph — an LLM decides whether to accept an order.
check_capacity -> decide -> route -> accept / escalate -> END

Run:  uv run --with langgraph --with langchain-google-genai --with python-dotenv --with "cryptography<49" python simulation/playground/03_first_graph.py
"""

from typing import TypedDict, Literal
from langgraph.graph import StateGraph, START, END
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI

load_dotenv()
model = ChatGoogleGenerativeAI(model="gemini-3.5-flash-lite", timeout=30, max_retries=1)


class OrderState(TypedDict):
    boards: int
    capacity: int
    decision: str
    reason: str
    status: str
    shortfall: int

class Decision(TypedDict):
    decision: Literal["accept", "escalate"]
    reason: str


decider = model.with_structured_output(Decision)


def check_capacity(state):
    capacity = 54  # Assume a fixed capacity for this example
    return {"capacity": capacity, "shortfall": max(0, state["boards"] - capacity)}


def decide(state):
    prompt = f"""You are the orders manager of a PCB assembly factory. A customer ordered {state['boards']} boards. Capacity: {state['capacity']}. Shortfall: {state['shortfall']}. If the shortfall is 0, accept. Otherwise, escalate to the manager.
                Explain in one sentence, using only the numbers given."""
    try:
        return decider.invoke(prompt)
    except Exception as e:
        print(f"LLM failed: {e}")
        if state["shortfall"] == 0:
            return {"decision": "accept", "reason": "fallback rule: No shortfall, capacity is sufficient."}
        else:
            return {"decision": "escalate", "reason": f"fallback rule: Shortfall of {state['shortfall']} boards, capacity is insufficient."}
    


def accept(state):
    return {"status": "order accepted"}


def escalate(state):
    return {"status": "waiting for manager approval"}


def route(state):
    return state["decision"]


def main():
    graph = StateGraph(OrderState)
    graph.add_node("check_capacity", check_capacity)
    graph.add_node("accept", accept)
    graph.add_node("escalate", escalate)
    graph.add_node("decide", decide)
    graph.add_edge(START, "check_capacity")
    graph.add_edge("check_capacity", "decide")
    graph.add_conditional_edges("decide", route, ["accept", "escalate"])
    graph.add_edge("accept", END)
    graph.add_edge("escalate", END)
    app = graph.compile()
    print(app.invoke({"boards": 30}))
    print(app.invoke({"boards": 80}))


if __name__ == "__main__":
    main()
