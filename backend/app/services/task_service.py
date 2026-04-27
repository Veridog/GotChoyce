from __future__ import annotations

import logging
from datetime import UTC, datetime, timedelta
from typing import Any

from sqlalchemy import asc, desc, func
from sqlalchemy.orm import Session

from ..models import Category, Quadrant, RecurrenceType, Task

logger = logging.getLogger(__name__)

SORTABLE_FIELDS = {"created_at", "updated_at", "title", "priority", "due_date"}


def build_task_query(
    db: Session,
    quadrant: str | None = None,
    category_id: int | None = None,
    is_completed: bool | None = None,
    search: str | None = None,
) -> Any:
    query = db.query(Task)
    if quadrant:
        query = query.filter(Task.quadrant == quadrant)
    if category_id is not None:
        query = query.filter(Task.category_id == category_id)
    if is_completed is not None:
        query = query.filter(Task.is_completed == is_completed)
    if search:
        pattern = f"%{search}%"
        query = query.filter(Task.title.ilike(pattern) | Task.description.ilike(pattern))
    return query


def list_tasks(
    db: Session,
    quadrant: str | None = None,
    category_id: int | None = None,
    is_completed: bool | None = None,
    search: str | None = None,
    sort_by: str = "created_at",
    sort_order: str = "desc",
    page: int = 1,
    page_size: int = 20,
) -> tuple[list[Task], int, int]:
    query = build_task_query(db, quadrant, category_id, is_completed, search)
    total = query.count()
    total_pages = max(1, (total + page_size - 1) // page_size)

    if sort_by in SORTABLE_FIELDS:
        col = getattr(Task, sort_by)
        query = query.order_by(desc(col) if sort_order == "desc" else asc(col))

    offset = (page - 1) * page_size
    items = query.offset(offset).limit(page_size).all()
    logger.info(
        "Listed tasks page=%d/%d total=%d (filters: q=%s cat=%s comp=%s search=%s)",
        page,
        total_pages,
        total,
        quadrant,
        category_id,
        is_completed,
        search,
    )
    return items, total, total_pages


def get_task(db: Session, task_id: int) -> Task | None:
    return db.query(Task).filter(Task.id == task_id).first()


def create_task(db: Session, data: dict) -> Task:
    task = Task(**data)
    db.add(task)
    db.commit()
    db.refresh(task)
    logger.info("Created task id=%d title=%s", task.id, task.title)
    return task


def update_task(db: Session, task_id: int, data: dict) -> Task | None:
    task = get_task(db, task_id)
    if not task:
        return None

    auto_generate = False
    if data.get("is_completed") and task.is_recurring and not task.is_completed:
        auto_generate = True

    for key, value in data.items():
        setattr(task, key, value)
    db.commit()
    db.refresh(task)
    logger.info("Updated task id=%d", task.id)

    if auto_generate:
        _generate_next_recurrence(db, task)

    return task


def _generate_next_recurrence(db: Session, completed_task: Task) -> None:
    recurrence = completed_task.recurrence_type
    if recurrence is None:
        return

    delta_map = {
        RecurrenceType.DAILY: timedelta(days=1),
        RecurrenceType.WEEKLY: timedelta(weeks=1),
        RecurrenceType.MONTHLY: timedelta(days=30),
    }
    delta = delta_map.get(recurrence)  # type: ignore[call-overload]
    if delta is None:
        return

    next_due = completed_task.due_date
    if next_due:
        base = next_due.replace(tzinfo=UTC) if next_due.tzinfo is None else next_due
        next_due = base + delta
    else:
        next_due = datetime.now(UTC) + delta

    new_data = {
        "title": completed_task.title,
        "description": completed_task.description,
        "quadrant": completed_task.quadrant.value,
        "priority": completed_task.priority,
        "due_date": next_due,
        "is_recurring": True,
        "recurrence_type": recurrence.value,
        "category_id": completed_task.category_id,
    }
    create_task(db, new_data)
    logger.info("Generated next recurring task for id=%d", completed_task.id)


def delete_task(db: Session, task_id: int) -> Task | None:
    task = get_task(db, task_id)
    if not task:
        return None
    db.delete(task)
    db.commit()
    logger.info("Deleted task id=%d", task_id)
    return task


def compute_due_status(due_date: datetime | None) -> str:
    """Return 'overdue' | 'today' | 'tomorrow' | 'this_week' | 'upcoming' | 'none'."""
    if due_date is None:
        return "none"
    now = datetime.now(UTC)
    due = due_date.replace(tzinfo=UTC) if due_date.tzinfo is None else due_date
    if due < now:
        return "overdue"
    delta = due - now
    if delta <= timedelta(hours=24):
        return "today"
    if delta <= timedelta(days=2):
        return "tomorrow"
    if delta <= timedelta(days=7):
        return "this_week"
    if delta <= timedelta(days=30):
        return "upcoming"
    return "none"


def inject_due_status(task: Task) -> Task:
    task.due_status = compute_due_status(task.due_date)  # type: ignore[attr-defined,arg-type]
    return task


def auto_promote_tasks(db: Session) -> list[Task]:
    """Move overdue/today tasks to urgent_important, tomorrow tasks to urgent_not_important."""
    now = datetime.now(UTC)
    tomorrow = now + timedelta(days=1)
    today_end = now + timedelta(hours=24)

    urgent = (Quadrant.URGENT_IMPORTANT, Quadrant.URGENT_NOT_IMPORTANT)

    overdue_or_today = (
        db.query(Task)
        .filter(
            Task.due_date.isnot(None),
            Task.is_completed.is_(False),
            Task.quadrant.notin_(urgent),
        )
        .all()
    )

    changed: list[Task] = []
    for task in overdue_or_today:
        due = task.due_date.replace(tzinfo=UTC) if task.due_date.tzinfo is None else task.due_date
        if due <= today_end:
            task.quadrant = Quadrant.URGENT_IMPORTANT  # type: ignore[assignment]
            changed.append(task)
        elif due <= tomorrow + timedelta(hours=24):
            if task.quadrant == Quadrant.NOT_URGENT_NOT_IMPORTANT:
                task.quadrant = Quadrant.URGENT_NOT_IMPORTANT  # type: ignore[assignment]
                changed.append(task)

    if changed:
        db.commit()
        for t in changed:
            db.refresh(t)
        logger.info("Auto-promoted %d tasks to urgent quadrants", len(changed))
    return changed


def get_stats(db: Session) -> dict:
    total = db.query(Task).count()
    completed = db.query(Task).filter(Task.is_completed.is_(True)).count()
    rate = (completed / total * 100) if total > 0 else 0.0

    now = datetime.now(UTC)
    overdue = (
        db.query(Task)
        .filter(Task.due_date.isnot(None), Task.due_date < now, Task.is_completed.is_(False))
        .count()
    )
    today_end = now + timedelta(hours=24)
    due_today = (
        db.query(Task)
        .filter(
            Task.due_date.isnot(None),
            Task.due_date >= now,
            Task.due_date < today_end,
            Task.is_completed.is_(False),
        )
        .count()
    )

    quadrant_rows = db.query(Task.quadrant, func.count(Task.id)).group_by(Task.quadrant).all()
    quad_dist: dict[str, int] = {q.value: c for q, c in quadrant_rows}
    for q in Quadrant:
        quad_dist.setdefault(q.value, 0)

    cats = db.query(Category).all()
    cat_dist = []
    for cat in cats:
        cnt = db.query(Task).filter(Task.category_id == cat.id).count()
        cat_dist.append({"name": cat.name, "color": cat.color, "count": cnt})

    logger.info("Generated stats (total=%d, completed=%d)", total, completed)
    return {
        "total_tasks": total,
        "completed_tasks": completed,
        "completion_rate": round(rate, 1),
        "overdue_count": overdue,
        "due_today_count": due_today,
        "quadrant_distribution": quad_dist,
        "category_distribution": cat_dist,
    }
