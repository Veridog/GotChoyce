# Git Rules

## Commit Convention
Use **Conventional Commits** format:

```
<type>: <description>

[optional body]
```

**Types**:
- `feat:` — new feature
- `fix:` — bug fix
- `chore:` — maintenance, dependency updates
- `refactor:` — code restructuring without behavior change
- `test:` — test additions/updates
- `docs:` — documentation
- `style:` — formatting, whitespace (no code changes)

**Examples**:
```
feat: add task CRUD API endpoints
fix: correct quadrant enum serialization in stats
chore: add ruff and mypy configuration
```

## Branch Strategy
- `main` — stable, production-ready code.
- `dev` — active development branch.
- Feature branches: `feature/<name>` or `fix/<name>`.

## Merging
- Merge feature branches into `dev` via Pull Request.
- Merge `dev` into `main` for releases.
