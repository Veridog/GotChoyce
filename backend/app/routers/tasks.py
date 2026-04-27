import logging

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ..database import get_db
from ..schemas import PaginatedResponse, TaskCreate, TaskOut, TaskUpdate
from ..services import task_service

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/", response_model=PaginatedResponse[TaskOut])
def list_tasks(
    quadrant: str | None = None,
    category_id: int | None = None,
    is_completed: bool | None = None,
    search: str | None = None,
    sort_by: str = Query(
        "created_at", pattern=r"^(created_at|updated_at|title|priority|due_date)$"
    ),
    sort_order: str = Query("desc", pattern=r"^(asc|desc)$"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    items, total, total_pages = task_service.list_tasks(
        db, quadrant, category_id, is_completed, search, sort_by, sort_order, page, page_size
    )
    return PaginatedResponse(
        items=items, total=total, page=page, page_size=page_size, total_pages=total_pages
    )


@router.post("/", response_model=TaskOut, status_code=201)
def create_task(task_in: TaskCreate, db: Session = Depends(get_db)):
    return task_service.create_task(db, task_in.model_dump())


@router.get("/{task_id}", response_model=TaskOut)
def get_task(task_id: int, db: Session = Depends(get_db)):
    task = task_service.get_task(db, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task


@router.put("/{task_id}", response_model=TaskOut)
def update_task(task_id: int, task_in: TaskUpdate, db: Session = Depends(get_db)):
    task = task_service.update_task(db, task_id, task_in.model_dump(exclude_unset=True))
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task


@router.delete("/{task_id}", status_code=204)
def delete_task(task_id: int, db: Session = Depends(get_db)):
    if task_service.delete_task(db, task_id) is None:
        raise HTTPException(status_code=404, detail="Task not found")


@router.post("/auto-promote", response_model=list[TaskOut])
def auto_promote(db: Session = Depends(get_db)):
    changed = task_service.auto_promote_tasks(db)
    return changed
