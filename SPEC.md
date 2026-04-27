# GotChoyce — 功能规格说明书 (SPEC)

## 产品概述

GotChoyce（诸葛菜）是一款个人能效管理系统，基于艾森豪威尔矩阵帮助用户管理学习、工作和生活任务。支持中文/English 双语切换。

## 技术栈

| 层 | 技术 |
|----|------|
| 前端 | React 18 + TypeScript + Vite |
| UI 组件 | Lucide Icons + CSS Modules |
| 状态管理 | Zustand |
| 图表 | Recharts |
| 拖拽 | @dnd-kit |
| 日历 | 自定义组件 (date-fns) |
| 后端 | FastAPI (Python 3.12) |
| ORM | SQLAlchemy 2.0 |
| 数据库 | SQLite |
| 迁移 | Alembic |
| 测试 | pytest + httpx |
| 质量 | ruff + mypy |

## API 端点

### 健康检查
| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/health` | 服务状态检查 |

### 任务 (Tasks)
| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/tasks/` | 分页列表（支持筛选/搜索/排序） |
| POST | `/api/tasks/` | 创建任务 |
| GET | `/api/tasks/{id}` | 获取任务详情 |
| PUT | `/api/tasks/{id}` | 更新任务 |
| DELETE | `/api/tasks/{id}` | 删除任务 |
| POST | `/api/tasks/auto-promote` | 一键晋升逾期任务到紧急象限 |

#### 查询参数 (GET /api/tasks/)
| 参数 | 类型 | 说明 |
|------|------|------|
| quadrant | string | 按象限筛选 |
| category_id | int | 按分类筛选 |
| is_completed | bool | 按完成状态筛选 |
| search | string | 模糊搜索标题和描述 |
| sort_by | string | 排序字段 (created_at/updated_at/title/priority/due_date) |
| sort_order | string | asc / desc |
| page | int | 页码 (≥1) |
| page_size | int | 每页数量 (1-100) |

### 分类 (Categories)
| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/categories/` | 分类列表 |
| POST | `/api/categories/` | 创建分类 |
| GET | `/api/categories/{id}` | 获取分类详情 |
| PUT | `/api/categories/{id}` | 更新分类 |
| DELETE | `/api/categories/{id}` | 删除分类 |

### 统计 (Stats)
| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/api/stats/` | 综合统计数据 |

## 数据模型

### Task
```
id: int (PK)
title: str (max 200)
description: str
quadrant: Enum(urgent_important | urgent_not_important | not_urgent_important | not_urgent_not_important)
priority: int (0-10)
due_date: datetime | null
due_status: "overdue" | "today" | "tomorrow" | "this_week" | "upcoming" | "none" (计算字段)
is_completed: bool
is_recurring: bool
recurrence_type: Enum(daily | weekly | monthly) | null
category_id: int (FK → categories.id) | null
created_at: datetime
updated_at: datetime
```

### Category
```
id: int (PK)
name: str (unique, max 100)
color: str (hex, e.g. "#6366f1")
created_at: datetime
updated_at: datetime
```

## 核心功能

### 1. 四象限视图 (Eisenhower Matrix)
- 2×2 网格展示四个象限：立刻做 / 安排做 / 计划做 / 可委托
- 每个象限显示该象限下的任务卡片
- 拖拽任务在象限间移动 (via @dnd-kit)
- 新建任务按钮
- 一键晋升：将逾期/今日截止的非紧急任务自动移入紧急象限

### 2. 日历视图
- 月视图日历，显示有截止日期的任务（彩色圆点）
- 逾期红色 / 今天橙色 / 正常紫色
- 左右翻月
- 右侧面板：今天截止 + 即将到来列表
- 中文日期格式 (yyyy年 M月)

### 3. 概览视图 (Dashboard)
- 5 张统计卡片：总任务数 / 已完成 / 完成率 / 已逾期 / 今天截止
- 象限分布饼图 (Recharts PieChart)
- 分类分布柱状图 (Recharts BarChart)
- 最近 5 条任务列表

### 4. 分类管理
- 管理自定义分类 (名称 + 颜色)
- 任务可按分类筛选
- 分类颜色芯片过滤栏
- 支持新增、编辑、删除分类

### 5. 任务统计
- 总任务数 / 完成数 / 完成率
- 逾期数量和今天截止数量
- 象限分布统计
- 分类分布统计

### 6. 任务 CRUD
- 创建/编辑模态框：标题、描述、象限、分类、优先级 (0-10)、截止日期
- 任务卡片：勾选完成、编辑、删除、换象限下拉框
- 截止状态徽章：逾期(红色) / 今天(红色) / 明天(橙色)
- 分页浏览

### 7. 自动晋升
- `due_status` 自动计算：overdue / today / tomorrow / this_week / upcoming / none
- POST /api/tasks/auto-promote 一键晋升
- 逾期 ≤ 24h 的非紧急任务 → urgent_important
- 明天截止的不紧急不重要 → urgent_not_important

### 8. 重复任务
- 支持 daily / weekly / monthly 重复
- 完成重复任务时自动生成下一个实例
- 下一实例沿用原任务的标题、描述、象限、优先级、分类
- 截止日期按周期自动递增

### 9. 搜索与排序
- 模糊搜索任务标题和描述（大小写不敏感）
- 按创建时间、更新时间、标题、优先级、截止日期排序
- 支持升序/降序

### 10. 国际化 (i18n)
- 中文 / English 双语言切换
- 语言偏好保存在 localStorage
- 所有 UI 文字即时切换

## 质量指标

| 指标 | 值 |
|------|-----|
| 后端测试用例数 | 33 |
| 测试覆盖率 | 92% |
| ruff lint | 0 errors |
| mypy type check | 0 errors |
| tsc type check | 0 errors |
| 前端构建 | 成功 |

## 启动命令

```bash
# 后端
cd backend && source ../.venv/bin/activate && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# 前端
cd frontend && npm run dev
```

- API 文档: http://localhost:8000/docs
- 前端页面: http://localhost:5173
