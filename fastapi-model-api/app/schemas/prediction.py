from typing import Optional, Literal, List
from pydantic import BaseModel, Field, validator


class PredictionRequest(BaseModel):
    City: str
    Town: str
    Type: str
    District: str
    Elevator: Literal[False, True]
    EnergyCertificate: Optional[str] = None
    HasParking: Literal[False, True]
    ConstructionYear: int = Field(..., ge=1800, le=2100)
    TotalArea: float = Field(..., gt=0)
    TotalRooms: int = Field(..., gt=0)
    LivingArea: float = Field(..., gt=0)
    NumberOfBathrooms: int = Field(..., ge=0)


class PredictionResponse(BaseModel):
    predictions: List[float]
    rsme: Optional[float] = None
