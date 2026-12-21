from dataclasses import dataclass
from typing import List


@dataclass
class Line:
    sku: str
    unit_cents: int
    qty: int


@dataclass
class Order:
    id: str
    customer: str
    lines: List[Line]
