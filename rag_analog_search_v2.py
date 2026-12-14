from dataclasses import dataclass
from typing import List

@dataclass
class AnalogCandidate:
    sku: str
    name: str
    score: float
    in_stock: bool
    reason: str

def find_stockout_analogs(target_sku: str, candidates: List[AnalogCandidate], only_in_stock: bool = True) -> List[AnalogCandidate]:
    filtered = [c for c in candidates if (c.in_stock or not only_in_stock) and c.sku != target_sku]
    return sorted(filtered, key=lambda x: x.score, reverse=True)

if __name__ == "__main__":
    sample = [
        AnalogCandidate("SKU-102", "Studio Monitor X1-Lite", 0.91, True, "Same brand & category, matching acoustic profile"),
        AnalogCandidate("SKU-205", "Reference Speaker M2", 0.84, False, "Similar frequency response, currently out of stock"),
        AnalogCandidate("SKU-310", "Compact Desk Amp", 0.72, True, "Complementary setup item"),
    ]
    for item in find_stockout_analogs("SKU-101", sample):
        print(f"{item.sku} | {item.name} | score={item.score:.2f} | {item.reason}")
