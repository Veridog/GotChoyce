from __future__ import annotations

from datetime import UTC, datetime, timedelta
from typing import Generic, TypeVar

from pydantic import BaseModel, Field, computed_field

from .models import Quadrant, RecurrenceType

T = TypeVar("T")


def _calc_due_status(due_date: datetime | None) -> str:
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


class CategoryCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    color: str = Field(default="#6366f1", pattern=r"^#[0-9a-fA-F]{6}$")


class CategoryUpdate(BaseModel):
    name: str | None = Field(None, min_length=1, max_length=100)
    color: str | None = Field(None, pattern=r"^#[0-9a-fA-F]{6}$")


class CategoryOut(BaseModel):
    id: int
    name: str
    color: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class TaskCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: str = ""
    quadrant: Quadrant = Quadrant.NOT_URGENT_NOT_IMPORTANT
    priority: int = Field(default=0, ge=0, le=10)
    due_date: datetime | None = None
    is_recurring: bool = False
    recurrence_type: RecurrenceType | None = None
    category_id: int | None = None


class TaskUpdate(BaseModel):
    title: str | None = Field(None, min_length=1, max_length=200)
    description: str | None = None
    quadrant: Quadrant | None = None
    priority: int | None = Field(None, ge=0, le=10)
    due_date: datetime | None = None
    is_completed: bool | None = None
    is_recurring: bool | None = None
    recurrence_type: RecurrenceType | None = None
    category_id: int | None = None


class TaskOut(BaseModel):
    id: int
    title: str
    description: str
    quadrant: Quadrant
    priority: int
    due_date: datetime | None
    is_completed: bool
    is_recurring: bool
    recurrence_type: RecurrenceType | None
    category_id: int | None
    created_at: datetime
    updated_at: datetime

    @computed_field  # type: ignore[prop-decorator]
    @property
    def due_status(self) -> str:
        return _calc_due_status(self.due_date)

    model_config = {"from_attributes": True}


class StatsOut(BaseModel):
    total_tasks: int
    completed_tasks: int
    completion_rate: float
    overdue_count: int
    due_today_count: int
    quadrant_distribution: dict[str, int]
    category_distribution: list[dict]


class PaginatedResponse(BaseModel, Generic[T]):  # noqa: UP046
    items: list[T]
    total: int
    page: int
    page_size: int
    total_pages: int
