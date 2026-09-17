from fastapi import APIRouter

router = APIRouter()

@router.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "Micraft Lead Intelligence Backend",
        "version": "1.0.0",
        "docker_mode": "compose-v2",
    }
