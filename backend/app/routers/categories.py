import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..schemas import CategoryCreate, CategoryOut, CategoryUpdate
from ..services import category_service

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/", response_model=list[CategoryOut])
def list_categories(db: Session = Depends(get_db)):
    return category_service.list_categories(db)


@router.post("/", response_model=CategoryOut, status_code=201)
def create_category(cat_in: CategoryCreate, db: Session = Depends(get_db)):
    existing = category_service.get_category_by_name(db, cat_in.name)
    if existing:
        raise HTTPException(status_code=400, detail="Category name already exists")
    return category_service.create_category(db, cat_in.model_dump())


@router.get("/{category_id}", response_model=CategoryOut)
def get_category(category_id: int, db: Session = Depends(get_db)):
    category = category_service.get_category(db, category_id)
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    return category


@router.put("/{category_id}", response_model=CategoryOut)
def update_category(category_id: int, cat_in: CategoryUpdate, db: Session = Depends(get_db)):
    category = category_service.update_category(
        db, category_id, cat_in.model_dump(exclude_unset=True)
    )
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    return category


@router.delete("/{category_id}", status_code=204)
def delete_category(category_id: int, db: Session = Depends(get_db)):
    if category_service.delete_category(db, category_id) is None:
        raise HTTPException(status_code=404, detail="Category not found")
