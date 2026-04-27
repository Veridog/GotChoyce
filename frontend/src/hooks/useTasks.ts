import { create } from "zustand";
import { api, type Task, type PaginatedTasks } from "../services/api";

interface TaskState {
  tasks: Task[];
  total: number;
  page: number;
  totalPages: number;
  loading: boolean;
  selectedTask: Task | null;
  formOpen: boolean;
  filters: {
    quadrant: string | null;
    categoryId: number | null;
    isCompleted: boolean | null;
    search: string;
    sortBy: string;
    sortOrder: string;
  };

  fetchTasks: () => Promise<void>;
  setFilter: (key: string, value: unknown) => void;
  setPage: (p: number) => void;
  openForm: (task?: Task | null) => void;
  closeForm: () => void;
  createTask: (data: Partial<Task>) => Promise<void>;
  updateTask: (id: number, data: Partial<Task>) => Promise<void>;
  toggleComplete: (id: number, current: boolean) => Promise<void>;
  changeQuadrant: (id: number, quadrant: string) => Promise<void>;
  deleteTask: (id: number) => Promise<void>;
}

function buildParams(filters: TaskState["filters"], page: number): string {
  const p = new URLSearchParams();
  if (filters.quadrant) p.set("quadrant", filters.quadrant);
  if (filters.categoryId) p.set("category_id", String(filters.categoryId));
  if (filters.isCompleted !== null) p.set("is_completed", String(filters.isCompleted));
  if (filters.search) p.set("search", filters.search);
  p.set("sort_by", filters.sortBy);
  p.set("sort_order", filters.sortOrder);
  p.set("page", String(page));
  p.set("page_size", "20");
  return p.toString();
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  total: 0,
  page: 1,
  totalPages: 1,
  loading: false,
  selectedTask: null,
  formOpen: false,
  filters: {
    quadrant: null,
    categoryId: null,
    isCompleted: null,
    search: "",
    sortBy: "created_at",
    sortOrder: "desc",
  },

  fetchTasks: async () => {
    const { filters, page } = get();
    set({ loading: true });
    try {
      const qs = buildParams(filters, page);
      const data: PaginatedTasks = await api.tasks.list(qs);
      set({ tasks: data.items, total: data.total, totalPages: data.total_pages });
    } finally {
      set({ loading: false });
    }
  },

  setFilter: (key, value) => {
    set((s) => ({ filters: { ...s.filters, [key]: value }, page: 1 }));
    get().fetchTasks();
  },

  setPage: (p) => {
    set({ page: p });
    get().fetchTasks();
  },

  openForm: (task) => set({ selectedTask: task ?? null, formOpen: true }),
  closeForm: () => set({ formOpen: false, selectedTask: null }),

  createTask: async (data) => {
    await api.tasks.create(data);
    get().fetchTasks();
  },

  updateTask: async (id, data) => {
    await api.tasks.update(id, data);
    get().fetchTasks();
  },

  toggleComplete: async (id, current) => {
    await api.tasks.update(id, { is_completed: !current });
    get().fetchTasks();
  },

  changeQuadrant: async (id, quadrant) => {
    await api.tasks.update(id, { quadrant } as Partial<Task>);
    get().fetchTasks();
  },

  deleteTask: async (id) => {
    await api.tasks.delete(id);
    get().fetchTasks();
  },
}));
