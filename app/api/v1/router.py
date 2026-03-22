from fastapi import APIRouter

from app.api.v1.endpoints import athletes, consultations, sponsors, matching, survey

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(athletes.router)
api_router.include_router(consultations.router)
api_router.include_router(sponsors.router)
api_router.include_router(matching.router)
api_router.include_router(survey.router)
