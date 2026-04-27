import { create } from "zustand";

const zh = {
  app: "诸葛菜",
  overview: "概览",
  matrix: "矩阵",
  calendar: "日历",
  settings: "设置",
  subtitle: "管理你的任务矩阵",
  newTask: "新建任务",
  search: "搜索任务...",
  totalTasks: "总任务数",
  completed: "已完成",
  completionRate: "完成率",
  categories: "分类",
  recentTasks: "最近任务",
  noTasks: "暂无任务，创建一个吧！",
  loading: "加载中...",
  all: "全部",
  editTask: "编辑任务",
  createTask: "创建任务",
  title: "标题",
  description: "描述",
  quadrant: "象限",
  category: "分类",
  none: "无",
  priority: "优先级",
  dueDate: "截止日期",
  cancel: "取消",
  save: "保存",
  saveChanges: "保存修改",
  titlePlaceholder: "需要做什么？",
  descPlaceholder: "添加详情...",
  urgentImportant: "紧急且重要",
  urgentNotImportant: "紧急不重要",
  notUrgentImportant: "不紧急但重要",
  notUrgentNotImportant: "不紧急不重要",
  doFirst: "立刻做",
  schedule: "安排做",
  plan: "计划做",
  delegate: "可委托",
  noTasksHere: "这里没有任务",
  addTask: "添加任务",
  overdue: "已逾期",
  today: "今天截止",
  tomorrow: "明天截止",
  thisWeek: "本周",
  upcoming: "即将到来",
  autoPromote: "一键晋升",
  promoted: "个任务已晋升到紧急象限",
  sortBy: "排序",
  newCategory: "新建分类",
  categoryName: "分类名称",
  color: "颜色",
  quadrantDistribution: "象限分布",
  categoryDistribution: "分类分布",
  language: "语言",
  chinese: "中文",
  english: "English",
  recurring: "重复任务",
  daily: "每天",
  weekly: "每周",
  monthly: "每月",
  complete: "完成",
  uncomplete: "取消完成",
  delete: "删除",
  moveTo: "移动到",
  noDueDate: "无截止日",
  dragHint: "拖拽任务到对应象限",
  completedTasks: "已完成任务",
  showCompleted: "显示已完成",
};

const en: Record<keyof typeof zh, string> = {
  app: "GotChoyce",
  overview: "Overview",
  matrix: "Matrix",
  calendar: "Calendar",
  settings: "Settings",
  subtitle: "Manage your task matrix",
  newTask: "New Task",
  search: "Search tasks...",
  totalTasks: "Total Tasks",
  completed: "Completed",
  completionRate: "Completion Rate",
  categories: "Categories",
  recentTasks: "Recent Tasks",
  noTasks: "No tasks yet. Create one!",
  loading: "Loading...",
  all: "All",
  editTask: "Edit Task",
  createTask: "Create Task",
  title: "Title",
  description: "Description",
  quadrant: "Quadrant",
  category: "Category",
  none: "None",
  priority: "Priority",
  dueDate: "Due Date",
  cancel: "Cancel",
  save: "Create Task",
  saveChanges: "Save Changes",
  titlePlaceholder: "What needs to be done?",
  descPlaceholder: "Add details...",
  urgentImportant: "Urgent & Important",
  urgentNotImportant: "Urgent & Not Important",
  notUrgentImportant: "Not Urgent & Important",
  notUrgentNotImportant: "Not Urgent & Not Important",
  doFirst: "Do First",
  schedule: "Schedule",
  plan: "Plan",
  delegate: "Delegate",
  noTasksHere: "No tasks here",
  addTask: "Add task",
  overdue: "Overdue",
  today: "Due today",
  tomorrow: "Due tomorrow",
  thisWeek: "This week",
  upcoming: "Upcoming",
  autoPromote: "Auto-promote",
  promoted: "tasks promoted to urgent",
  sortBy: "Sort",
  newCategory: "New Category",
  categoryName: "Category Name",
  color: "Color",
  quadrantDistribution: "Quadrant Distribution",
  categoryDistribution: "Category Distribution",
  language: "Language",
  chinese: "中文",
  english: "English",
  recurring: "Recurring",
  daily: "Daily",
  weekly: "Weekly",
  monthly: "Monthly",
  complete: "Complete",
  uncomplete: "Uncomplete",
  delete: "Delete",
  moveTo: "Move to",
  noDueDate: "No due date",
  dragHint: "Drag tasks between quadrants",
  completedTasks: "Completed Tasks",
  showCompleted: "Show completed",
};

export type Lang = "zh" | "en";
type Key = keyof typeof zh;

function loadLang(): Lang {
  try {
    const stored = localStorage.getItem("gotchoyce_lang");
    if (stored === "zh" || stored === "en") return stored;
  } catch {}
  return "zh";
}

function saveLang(lang: Lang) {
  try {
    localStorage.setItem("gotchoyce_lang", lang);
  } catch {}
}

interface I18nState {
  lang: Lang;
  t: (key: Key) => string;
  setLang: (lang: Lang) => void;
}

export const useI18n = create<I18nState>((set) => ({
  lang: loadLang(),
  t: (key: Key) => (useI18n.getState().lang === "zh" ? zh[key] : en[key]),
  setLang: (lang: Lang) => {
    saveLang(lang);
    set({ lang });
  },
}));

export function t(key: Key): string {
  return useI18n.getState().t(key);
}
