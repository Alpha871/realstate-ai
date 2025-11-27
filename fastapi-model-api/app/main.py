from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .api.v1.endpoints import predict, analyze_image
from .middleware.rate_limiting import RateLimitMiddleware


app = FastAPI()

# app.add_middleware(RateLimitMiddleware, max_requests=5, window_seconds=10)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],

)

app.include_router(predict.router, prefix="/api/v1", tags=["predict"])
app.include_router(analyze_image.router, prefix="/api/v1",
                   tags=["analyze_image"])
