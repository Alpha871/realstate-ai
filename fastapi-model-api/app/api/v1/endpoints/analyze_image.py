from fastapi import APIRouter, File, UploadFile, HTTPException
from app.schemas.property import PropertyAnalysisResponse
from app.services.property_analyzer import analyze_property

router = APIRouter()


@router.post("/analyze-image", response_model=PropertyAnalysisResponse)
async def analyze_property_image(image: UploadFile = File(...)):
    """
    Analyze a property image and return condition, damages, cost, repairs, and timeline.
    """
    try:
        # Get result from analyzer
        result = await analyze_property(image)

        # Extract structured data
        structured = result["structured"]

        # Create response matching PropertyAnalysisResponse schema
        return PropertyAnalysisResponse(
            condition=structured["condition"],
            damages=structured["damages"],
            estimated_cost_eur=structured["estimated_cost_eur"],
            priority_repairs=structured["priority_repairs"],
            timeline_weeks=structured["timeline_weeks"],
            raw_text=result.get("raw_text")
        )

    except Exception as e:
        print(f" Endpoint error: {e}")
        import traceback
        print(traceback.format_exc())
        raise HTTPException(
            status_code=500, detail=f"Analysis failed: {str(e)}")
