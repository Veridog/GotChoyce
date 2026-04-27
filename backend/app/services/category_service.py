from __future__ import annotations

import logging

from sqlalchemy.orm import Session

from ..models import Category

logger = logging.getLogger(__name__)


def list_categories(db: Session) -> list[Category]:
    logger.info("Listed categories")
    return db.query(Category).order_by(Category.name).all()


def get_category(db: Session, category_id: int) -> Category | None:
    return db.query(Category).filter(Category.id == category_id).first()


def get_category_by_name(db: Session, name: str) -> Category | None:
    return db.query(Category).filter(Category.name == name).first()


def create_category(db: Session, data: dict) -> Category:
    category = Category(**data)
    db.add(category)
    db.commit()
    db.refresh(category)
    logger.info("Created category id=%d name=%s", category.id, category.name)
    return category


def update_category(db: Session, category_id: int, data: dict) -> Category | None:
    category = get_category(db, category_id)
    if not category:
        return None
    for key, value in data.items():
        setattr(category, key, value)
    db.commit()
    db.refresh(category)
    logger.info("Updated category id=%d", category.id)
    return category


def delete_category(db: Session, category_id: int) -> Category | None:
    category = get_category(db, category_id)
    if not category:
        return None
    db.delete(category)
    db.commit()
    logger.info("Deleted category id=%d", category_id)
    return category
