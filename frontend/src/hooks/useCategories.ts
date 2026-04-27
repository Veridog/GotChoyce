import { create } from "zustand";
import { api, type Category } from "../services/api";

interface CategoryState {
  categories: Category[];
  loading: boolean;
  selectedId: number | null;

  fetchCategories: () => Promise<void>;
  selectCategory: (id: number | null) => void;
  createCategory: (data: Partial<Category>) => Promise<void>;
  updateCategory: (id: number, data: Partial<Category>) => Promise<void>;
  deleteCategory: (id: number) => Promise<void>;
}

export const useCategoryStore = create<CategoryState>((set, get) => ({
  categories: [],
  loading: false,
  selectedId: null,

  fetchCategories: async () => {
    set({ loading: true });
    try {
      const data = await api.categories.list();
      set({ categories: data });
    } finally {
      set({ loading: false });
    }
  },

  selectCategory: (id) => set({ selectedId: id }),

  createCategory: async (data) => {
    await api.categories.create(data);
    get().fetchCategories();
  },

  updateCategory: async (id, data) => {
    await api.categories.update(id, data);
    get().fetchCategories();
  },

  deleteCategory: async (id) => {
    await api.categories.delete(id);
    set({ selectedId: get().selectedId === id ? null : get().selectedId });
    get().fetchCategories();
  },
}));
