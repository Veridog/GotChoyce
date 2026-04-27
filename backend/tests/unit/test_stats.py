def test_stats_empty(client):
    resp = client.get("/api/stats/")
    assert resp.status_code == 200
    data = resp.json()
    assert data["total_tasks"] == 0
    assert data["completed_tasks"] == 0
    assert data["completion_rate"] == 0.0
    assert data["overdue_count"] == 0
    assert data["due_today_count"] == 0
    assert data["quadrant_distribution"]["urgent_important"] == 0
    assert data["quadrant_distribution"]["not_urgent_not_important"] == 0


def test_stats_with_data(client):
    client.post("/api/categories/", json={"name": "Work"})
    client.post("/api/tasks/", json={"title": "Task 1", "quadrant": "urgent_important", "category_id": 1})
    client.post("/api/tasks/", json={"title": "Task 2", "quadrant": "not_urgent_important"})
    resp = client.post("/api/tasks/", json={"title": "Task 3", "quadrant": "urgent_important"})
    task_id = resp.json()["id"]
    client.put(f"/api/tasks/{task_id}", json={"is_completed": True})

    resp = client.get("/api/stats/")
    assert resp.status_code == 200
    data = resp.json()
    assert data["total_tasks"] == 3
    assert data["completed_tasks"] == 1
    assert round(data["completion_rate"], 1) == 33.3
    assert isinstance(data["overdue_count"], int)
    assert isinstance(data["due_today_count"], int)
    assert data["quadrant_distribution"]["urgent_important"] == 2
    assert data["quadrant_distribution"]["not_urgent_important"] == 1
    assert len(data["category_distribution"]) == 1
    assert data["category_distribution"][0]["name"] == "Work"
    assert data["category_distribution"][0]["count"] == 1
