# GotChoyce — 完整规划方案

---

## 一、App 功能描述（SPEC.MD 草案）

**产品定位**：个人能效管理系统，帮助用户用艾森豪威尔矩阵管理学习/工作/生活任务。

**核心功能模块**：

| 模块 | 描述 |
|------|------|
| 任务 CRUD | 创建、查看、编辑、删除任务（标题、描述、截止时间、优先级、分类） |
| 四象限视图 | 艾森豪威尔矩阵：紧急重要 / 紧急不重要 / 不紧急重要 / 不紧急不重要 |
| 日历视图 | 日/周/月视图，展示有截止日期的任务，支持拖拽改期 |
| 概览视图 | Dashboard：今日任务数、完成率、各象限分布、本周趋势 |
| 分类管理 | 自定义分类（学习/工作/生活等），任务按分类筛选 |
| 任务统计 | 完成率图表、分类占比饼图、象限分布柱状图 |
| 重复任务 | 支持每日/每周/每月循环任务 |

**扩展可能**：任务搜索、子任务、拖拽调整象限、暗色模式。

---

## 二、技术栈

| 层 | 选型 | 理由 |
|----|------|------|
| 前端框架 | **React 18 + TypeScript + Vite** | 手册要求，生态成熟 |
| UI 组件 | **shadcn/ui + Tailwind CSS 4** | 现代组件库，可控性强，不臃肿 |
| 状态管理 | **Zustand** | 轻量，比 Redux 简洁 |
| 图表 | **Recharts** | React 原生，声明式 API |
| 日历 | **@fullcalendar/react** | 功能最全的日历组件 |
| 拖拽 | **@dnd-kit** | 现代、可访问性好 |
| 路由 | **React Router v7** | 标准方案 |
| 后端框架 | **FastAPI (Python 3.12)** | 手册要求，自动生成 OpenAPI 文档 |
| ORM | **SQLAlchemy 2.0** (async) | 行业标准，配合 SQLite |
| 数据校验 | **Pydantic v2** | FastAPI 原生集成 |
| 数据库迁移 | **Alembic** | SQLAlchemy 官方迁移工具 |
| 数据库 | **SQLite** | 零配置，单文件，适合本地应用 |
| 测试 | **pytest + httpx**（后端）/ **vitest**（前端） | 手册要求 pytest |
| 代码质量 | **ruff**（替代 flake8）+ **mypy** | ruff 比 flake8 快 10-100 倍，一个工具搞定 lint+format |

---

## 三、MCP 与 Skills

### MCP 服务器

为 opencode 环境推荐：

| MCP | 用途 | 优先级 |
|-----|------|--------|
| **SQLite MCP** | 开发时直接让 AI 查库、验证数据 | 必装 |
| **Gitee MCP** | 管理 Gitee 仓库/PR/Issue（后续） | 延后 |

> opencode 原生已内置 filesystem、bash、grep、glob 操作，无需额外 MCP。

配置方式 — 项目根目录 `opencode.json`：
```json
{
  "mcp": {
    "sqlite": {
      "type": "local",
      "command": ["uvx", "mcp-server-sqlite", "--db-path", "backend/gotchoyce.db"]
    }
  }
}
```

### Skills（来自 ClawHub）

| Skill | 用途 | 安装方式 |
|-------|------|----------|
| **ui-ux-pro-max** | 设计系统（50+风格、21调色板、50字体配对），指导 UI/UX 方向 | clawhub.ai 下载 → `.opencode/skills/` |
| **frontend-design** | 确保视觉独特性，避免"AI 审美"（渐变紫、纯白卡片堆砌） | clawhub.ai 下载 → `.opencode/skills/` |
| **code-review** | PR 前自动检查代码质量、安全性、性能 | clawhub.ai 下载 → `.opencode/skills/` |

---

## 四、Rules（开发规则）

存储在 `.opencode/rules/` 目录：

```
.opencode/rules/
├── testing.md       # 测试规范
├── logging.md       # 日志规范
├── code-style.md    # 代码风格
├── git.md           # Git 提交规范
└── safety.md        # 安全规范
```

核心规则内容：

1. **测试**：每新增功能必须在 `backend/tests/unit/` 下添加 pytest 单元测试；代码变更需同步检查/更新测试
2. **日志**：后端使用 Python `logging`，至少区分 INFO / WARNING / ERROR 三级
3. **风格**：Python 端用 ruff 自动 lint+format；TS 端用 ESLint + Prettier；禁止 print 调试，用 logging
4. **提交**：采用 Conventional Commits（`feat:` / `fix:` / `chore:` / `test:` 等）
5. **安全**：不提交任何密钥/密码/Token；`.env` 加入 `.gitignore`
6. **分支**：日常开发在 `dev` 分支；稳定后合并到 `master`

---

## 五、测试与质量检查

### 后端（Python）

```
backend/
├── tests/
│   ├── unit/              # 单元测试 (test_*.py)
│   │   ├── test_tasks.py
│   │   ├── test_categories.py
│   │   └── test_stats.py
│   ├── conftest.py        # fixtures, 测试用 DB
│   └── integration/       # 集成测试（可选）
└── pyproject.toml         # ruff + mypy + pytest 配置
```

- 测试框架：**pytest** + pytest-asyncio + httpx (TestClient)
- 覆盖率目标：核心逻辑 > 80%
- 质量工具：`ruff check` / `ruff format` / `mypy`

### 前端（React/TS）

```
frontend/
├── src/
│   ├── __tests__/         # vitest 单元测试
│   └── ...
├── vitest.config.ts
└── .eslintrc.js
```

- 测试框架：**vitest** + React Testing Library
- 质量工具：`tsc --noEmit` / ESLint

### Pre-commit 钩子（推荐）

```yaml
# .pre-commit-config.yaml
repos:
  - repo: local
    hooks:
      - id: ruff-check
        name: ruff check
        entry: ruff check
      - id: ruff-format
        name: ruff format
        entry: ruff format --check
      - id: mypy
        name: mypy
        entry: mypy backend/
```

### CI 流水线（Gitee Go，后续配置）

```
步骤: install → lint → type-check → test → build
```

---

## 六、项目目录结构总览

```
GotChoyce/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── routers/       (tasks, categories, stats)
│   │   └── services/      (业务逻辑)
│   ├── tests/unit/
│   ├── pyproject.toml
│   ├── requirements.txt
│   └── alembic.ini + alembic/
├── frontend/
│   ├── src/
│   │   ├── components/    (Quadrant, Calendar, TaskCard, ...)
│   │   ├── pages/         (Dashboard, Matrix, Calendar, Settings)
│   │   ├── hooks/         (useTasks, useCategories)
│   │   ├── services/      (api client)
│   │   └── App.tsx
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
├── .opencode/
│   ├── skills/            (ui-ux-pro-max, frontend-design, code-review)
│   ├── rules/             (testing, logging, code-style, git, safety)
│   └── agents/            (可选)
├── opencode.json          (MCP + 项目配置)
├── SPEC.md                (功能规格说明)
├── .gitignore
└── README.md
```

---

## 七、执行顺序建议

| 阶段 | 内容 |
|------|------|
| **Phase 1** | 环境初始化：后端 FastAPI 脚手架 + 前端 Vite 脚手架 + SQLite 建表 |
| **Phase 2** | 核心后端：Task/Category CRUD API + pytest 测试 |
| **Phase 3** | 核心前端：四象限视图 + 任务列表 + 分类筛选 |
| **Phase 4** | 日历视图 + 概览 Dashboard + 统计图表 |
| **Phase 5** | 重复任务、拖拽等增强功能 |
| **Phase 6** | 质量收尾：全面测试 + ruff/mypy 通过 + SPEC 验收 |
