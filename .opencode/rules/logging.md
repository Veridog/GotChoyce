# Logging Rules

## Levels
The application must use **structured logging** with at least three levels:

- `INFO`: Normal operations (request received, task created/updated/deleted, stats generated).
- `WARNING`: Non-critical issues (missing optional data, deprecated usage).
- `ERROR`: Operation failures, exceptions caught at router level.

## Implementation
- Backend (Python): Use `logging` module from stdlib.
  ```python
  import logging
  logger = logging.getLogger(__name__)
  logger.info("...")
  ```
- Frontend (TypeScript): Use `console.warn` / `console.error` for now (will upgrade to structured logger later).

## Prohibited
- NO `print()` — use `logger.info()` or `logger.error()` instead.
- NO silent exception swallowing — always log errors before handling.
