const API_BASE = "http://localhost:8000/api";

export interface Category {
  id: number;
  name: string;
  color: string;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  quadrant: string;
  priority: number;
  due_date: string | null;
  due_status: string;
  is_completed: boolean;
  is_recurring: boolean;
  recurrence_type: string | null;
  category_id: number | null;
  created_at: string;
  updated_at: string;
}

export interface PaginatedTasks {
  items: Task[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface Stats {
  total_tasks: number;
  completed_tasks: number;
  completion_rate: number;
  overdue_count: number;
  due_today_count: number;
  quadrant_distribution: Record<string, number>;
  category_distribution: { name: string; color: string; count: number }[];
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  health: () => request<{ status: string; service: string }>("/health"),

  tasks: {
    list: (params?: string) => request<PaginatedTasks>(`/tasks/${params ? `?${params}` : ""}`),
    get: (id: number) => request<Task>(`/tasks/${id}`),
    create: (data: Partial<Task>) =>
      request<Task>("/tasks/", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: Partial<Task>) =>
      request<Task>(`/tasks/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) =>
      request<undefined>(`/tasks/${id}`, { method: "DELETE" }),
    autoPromote: () => request<Task[]>("/tasks/auto-promote", { method: "POST" }),
  },

  categories: {
    list: () => request<Category[]>("/categories/"),
    get: (id: number) => request<Category>(`/categories/${id}`),
    create: (data: Partial<Category>) =>
      request<Category>("/categories/", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: Partial<Category>) =>
      request<Category>(`/categories/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) =>
      request<undefined>(`/categories/${id}`, { method: "DELETE" }),
  },

  stats: {
    get: () => request<Stats>("/stats/"),
  },
};
