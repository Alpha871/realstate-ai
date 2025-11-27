from pydantic import BaseModel
from typing import List, Optional


class PropertyAnalysisResponse(BaseModel):
    condition: str
    damages: List[str]
    estimated_cost_eur: float
    priority_repairs: List[str]
    timeline_weeks: int
    raw_text: Optional[str] = None
