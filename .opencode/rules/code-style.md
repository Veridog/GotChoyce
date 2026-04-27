# Code Style Rules

## Python (Backend)

- **Linter**: `ruff` — configured in `backend/pyproject.toml`.
- **Formatter**: `ruff format` — configured in `backend/pyproject.toml`.
- **Type checker**: `mypy` — configured in `backend/pyproject.toml`.
- Run before commit:
  ```bash
  ruff check backend/
  ruff format backend/ --check
  mypy backend/
  ```

## TypeScript (Frontend)

- **Type checker**: `tsc --noEmit`
- **Linter**: ESLint (to be configured later).
- Run before commit:
  ```bash
  cd frontend && npx tsc --noEmit
  ```

## General

- Use meaningful variable and function names.
- Keep functions small and focused (single responsibility).
- NO commented-out code in committed files.
- Imports: standard library first, then third-party, then internal (separated by blank line).
