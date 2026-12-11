from dataclasses import dataclass


@dataclass(frozen=True)
class RouteStep:
    machine_type: str
    minutes: int






@dataclass(frozen=True)
class Product:
    id: str
    price_ils: float
    bom: dict[str, float]
    route: tuple[RouteStep, ...]

if __name__ == "__main__":
    dev_board = Product(
        id="dev_board",
        price_ils=60,
        bom={ "pcb_devboard": 1, "mcu": 1, "passives": 120, "connector": 3, "solder_paste": 4 },
        route=(RouteStep("paste_printer",2),
                RouteStep("pick_and_place", 8),
                RouteStep("reflow_oven",6),
                RouteStep("aoi",2),
                RouteStep("functional_test", 4))
    )
    print (dev_board)

    route = RouteStep(
        machine_type="pick_and_place",
        minutes= 8
    )
    print(route)
