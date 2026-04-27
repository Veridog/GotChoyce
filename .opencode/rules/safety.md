# Safety Rules

## Secrets
- NEVER commit secrets, API keys, tokens, or passwords.
- Use `.env` for local configuration. `.env` **MUST** be in `.gitignore`.
- Use environment variables for all sensitive values.

## Database
- SQLite database files (`*.db`) are in `.gitignore`.
- Test databases use separate files (`test_gotchoyce.db`).

## Dependencies
- Pin dependency versions in `requirements.txt` and `package.json`.
- Review new dependencies before adding.

## Data
- No hardcoded credentials.
- No hardcoded URLs pointing to internal services.
- CORS is configured for local development only.
