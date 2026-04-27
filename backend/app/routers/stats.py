import logging

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..schemas import StatsOut
from ..services import task_service

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/", response_model=StatsOut)
def get_stats(db: Session = Depends(get_db)):
    return task_service.get_stats(db)
