def _create_cat(client, **kwargs):
    return client.post("/api/categories/", json=kwargs)


def test_create_and_list_categories(client):
    resp = _create_cat(client, name="Work", color="#ef4444")
    assert resp.status_code == 201
    data = resp.json()
    assert data["name"] == "Work"
    assert data["color"] == "#ef4444"

    resp = client.get("/api/categories/")
    assert resp.status_code == 200
    assert len(resp.json()) == 1


def test_duplicate_category(client):
    _create_cat(client, name="Work")
    resp = _create_cat(client, name="Work")
    assert resp.status_code == 400


def test_update_category(client):
    resp = _create_cat(client, name="Old")
    cat_id = resp.json()["id"]

    resp = client.put(f"/api/categories/{cat_id}", json={"name": "New", "color": "#22c55e"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["name"] == "New"
    assert data["color"] == "#22c55e"


def test_delete_category(client):
    resp = _create_cat(client, name="Temp")
    cat_id = resp.json()["id"]

    resp = client.delete(f"/api/categories/{cat_id}")
    assert resp.status_code == 204

    resp = client.get(f"/api/categories/{cat_id}")
    assert resp.status_code == 404


def test_get_category_not_found(client):
    resp = client.get("/api/categories/999")
    assert resp.status_code == 404


def test_update_category_not_found(client):
    resp = client.put("/api/categories/999", json={"name": "N/A"})
    assert resp.status_code == 404


def test_delete_category_not_found(client):
    resp = client.delete("/api/categories/999")
    assert resp.status_code == 404


def test_create_category_invalid_data(client):
    resp = client.post("/api/categories/", json={"name": ""})
    assert resp.status_code == 422

    resp = client.post("/api/categories/", json={"color": "not-a-color"})
    assert resp.status_code == 422
