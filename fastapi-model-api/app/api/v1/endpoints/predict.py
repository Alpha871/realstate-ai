from fastapi import APIRouter, HTTPException

from ....services.predictor import make_prediction
from ....schemas.prediction import PredictionRequest, PredictionResponse

router = APIRouter()


@router.post("/predict", response_model=PredictionResponse)
async def predict(request: PredictionRequest):
    try:
        prediction = make_prediction(request)
        return PredictionResponse(predictions=prediction)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
