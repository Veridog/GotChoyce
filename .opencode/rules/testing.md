# Testing Rules

## Unit Tests
- After each **new feature**, add corresponding **pytest-based unit tests** in `backend/tests/unit/`.
- Test files must follow the naming convention: `test_<module>.py`.
- Cover: success cases, error cases (404, 400), edge cases (empty data, boundary values).

## Test Updates
- When **code changes** are made, check whether **existing test cases** need to be updated.
- If a function signature changes, update all tests that call it.

## Running Tests
```bash
cd backend
pytest -v
```

## Coverage
- Target: core business logic > 80% line coverage.
- Run with: `pytest --cov=app tests/unit/`
