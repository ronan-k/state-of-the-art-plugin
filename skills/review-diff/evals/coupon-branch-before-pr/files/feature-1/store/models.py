from dataclasses import dataclass
from typing import List, Optional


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
    coupon_code: Optional[str] = None
