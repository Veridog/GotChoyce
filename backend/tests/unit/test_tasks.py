def _create(client, **kwargs):
    return client.post("/api/tasks/", json=kwargs)


def _list(client, **params):
    qs = "&".join(f"{k}={v}" for k, v in params.items())
    return client.get(f"/api/tasks/?{qs}" if qs else "/api/tasks/")


def test_create_and_list_tasks(client):
    resp = _create(client, title="Test task", quadrant="urgent_important")
    assert resp.status_code == 201
    data = resp.json()
    assert data["title"] == "Test task"
    assert data["quadrant"] == "urgent_important"
    assert data["is_completed"] is False

    resp = client.get("/api/tasks/")
    assert resp.status_code == 200
    page = resp.json()
    assert len(page["items"]) == 1
    assert page["total"] == 1
    assert page["page"] == 1
    assert page["page_size"] == 20
    assert page["total_pages"] == 1


def test_get_task_not_found(client):
    resp = client.get("/api/tasks/999")
    assert resp.status_code == 404


def test_update_task(client):
    resp = _create(client, title="Original")
    task_id = resp.json()["id"]

    resp = client.put(f"/api/tasks/{task_id}", json={"title": "Updated", "priority": 5})
    assert resp.status_code == 200
    data = resp.json()
    assert data["title"] == "Updated"
    assert data["priority"] == 5


def test_delete_task(client):
    resp = _create(client, title="To delete")
    task_id = resp.json()["id"]

    resp = client.delete(f"/api/tasks/{task_id}")
    assert resp.status_code == 204

    resp = client.get(f"/api/tasks/{task_id}")
    assert resp.status_code == 404


def test_filter_by_quadrant(client):
    _create(client, title="Urgent", quadrant="urgent_important")
    _create(client, title="Not urgent", quadrant="not_urgent_not_important")

    resp = client.get("/api/tasks/?quadrant=urgent_important")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data["items"]) == 1
    assert data["items"][0]["title"] == "Urgent"
    assert data["total"] == 1


def test_filter_by_completed(client):
    _create(client, title="Todo")
    resp = _create(client, title="Done", quadrant="not_urgent_not_important")
    task_id = resp.json()["id"]
    client.put(f"/api/tasks/{task_id}", json={"is_completed": True})

    resp = client.get("/api/tasks/?is_completed=true")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data["items"]) == 1
    assert data["items"][0]["is_completed"] is True


def test_filter_by_category(client):
    client.post("/api/categories/", json={"name": "Work", "color": "#ef4444"})
    _create(client, title="Task A", category_id=1)
    _create(client, title="Task B", category_id=1)
    _create(client, title="Task C")

    resp = client.get("/api/tasks/?category_id=1")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data["items"]) == 2
    assert data["total"] == 2


def test_search(client):
    _create(client, title="Buy groceries", description="Weekly shopping")
    _create(client, title="Write report", description="Q3 performance review")
    _create(client, title="Call dentist", description="")

    resp = client.get("/api/tasks/?search=report")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data["items"]) == 1
    assert data["items"][0]["title"] == "Write report"

    resp = client.get("/api/tasks/?search=groceries")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data["items"]) == 1
    assert data["items"][0]["title"] == "Buy groceries"

    resp = client.get("/api/tasks/?search=dentist")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data["items"]) == 1

    resp = client.get("/api/tasks/?search=nonexistent")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data["items"]) == 0
    assert data["total"] == 0


def test_search_case_insensitive(client):
    _create(client, title="TASK TO FIND")
    resp = client.get("/api/tasks/?search=task")
    assert resp.status_code == 200
    assert len(resp.json()["items"]) == 1


def test_sort_by_title_asc(client):
    _create(client, title="Zebra")
    _create(client, title="Apple")
    _create(client, title="Mango")

    resp = client.get("/api/tasks/?sort_by=title&sort_order=asc")
    assert resp.status_code == 200
    titles = [t["title"] for t in resp.json()["items"]]
    assert titles == ["Apple", "Mango", "Zebra"]


def test_sort_by_title_desc(client):
    _create(client, title="Zebra")
    _create(client, title="Apple")
    _create(client, title="Mango")

    resp = client.get("/api/tasks/?sort_by=title&sort_order=desc")
    assert resp.status_code == 200
    titles = [t["title"] for t in resp.json()["items"]]
    assert titles == ["Zebra", "Mango", "Apple"]


def test_sort_by_priority(client):
    _create(client, title="Low", priority=1)
    _create(client, title="High", priority=9)
    _create(client, title="Mid", priority=5)

    resp = client.get("/api/tasks/?sort_by=priority&sort_order=desc")
    assert resp.status_code == 200
    priorities = [t["priority"] for t in resp.json()["items"]]
    assert priorities == [9, 5, 1]


def test_sort_invalid_field(client):
    resp = client.get("/api/tasks/?sort_by=invalid_field&sort_order=asc")
    assert resp.status_code == 422


def test_pagination(client):
    for i in range(25):
        _create(client, title=f"Task {i:02d}")

    resp = client.get("/api/tasks/?page=1&page_size=10")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data["items"]) == 10
    assert data["total"] == 25
    assert data["page"] == 1
    assert data["page_size"] == 10
    assert data["total_pages"] == 3

    resp = client.get("/api/tasks/?page=2&page_size=10")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data["items"]) == 10
    assert data["page"] == 2

    resp = client.get("/api/tasks/?page=3&page_size=10")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data["items"]) == 5
    assert data["page"] == 3

    resp = client.get("/api/tasks/?page=99&page_size=10")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data["items"]) == 0
    assert data["total"] == 25


def test_create_task_invalid_data(client):
    resp = client.post("/api/tasks/", json={"title": ""})
    assert resp.status_code == 422

    resp = client.post("/api/tasks/", json={})
    assert resp.status_code == 422

    resp = client.post("/api/tasks/", json={"title": "x" * 201})
    assert resp.status_code == 422


def test_update_task_not_found(client):
    resp = client.put("/api/tasks/999", json={"title": "Nope"})
    assert resp.status_code == 404


def test_delete_task_not_found(client):
    resp = client.delete("/api/tasks/999")
    assert resp.status_code == 404


def test_due_status_overdue(client):
    resp = _create(client, title="Overdue", due_date="2020-01-01T00:00:00")
    assert resp.status_code == 201
    assert resp.json()["due_status"] == "overdue"


def test_due_status_none(client):
    resp = _create(client, title="No date")
    assert resp.status_code == 201
    assert resp.json()["due_status"] == "none"


def test_auto_promote(client):
    _create(client, title="Past task", quadrant="not_urgent_important", due_date="2020-01-01T00:00:00")
    _create(client, title="Future task", quadrant="not_urgent_not_important", due_date="2099-12-31T00:00:00")

    resp = client.post("/api/tasks/auto-promote")
    assert resp.status_code == 200
    changed = resp.json()
    assert len(changed) == 1
    assert changed[0]["title"] == "Past task"
    assert changed[0]["quadrant"] == "urgent_important"

    t = client.get(f"/api/tasks/{changed[0]['id']}").json()
    assert t["quadrant"] == "urgent_important"


def test_auto_promote_no_changes(client):
    _create(client, title="Already urgent", quadrant="urgent_important", due_date="2020-01-01T00:00:00")
    resp = client.post("/api/tasks/auto-promote")
    assert resp.status_code == 200
    assert len(resp.json()) == 0


def test_recurring_task_generates_next(client):
    resp = _create(
        client,
        title="Daily standup",
        is_recurring=True,
        recurrence_type="daily",
        due_date="2026-04-26T10:00:00",
        quadrant="not_urgent_not_important",
    )
    task_id = resp.json()["id"]

    resp = client.put(f"/api/tasks/{task_id}", json={"is_completed": True})
    assert resp.status_code == 200
    assert resp.json()["is_completed"] is True

    resp = client.get("/api/tasks/?search=Daily standup")
    data = resp.json()
    assert data["total"] == 2
    completed = [t for t in data["items"] if t["is_completed"]]
    pending = [t for t in data["items"] if not t["is_completed"]]
    assert len(completed) == 1
    assert len(pending) == 1
    assert pending[0]["is_recurring"] is True
    assert pending[0]["recurrence_type"] == "daily"
