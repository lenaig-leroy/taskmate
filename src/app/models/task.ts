// Same values as backend/models/taskValues.js
export const TASK_STATUSES = ['todo', 'done'] as const;
export const TASK_PRIORITIES = ['low', 'medium', 'high'] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

// Same shape as the API responses
export interface Task {
  id?: number;
  user_id?: number;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  /** 'YYYY-MM-DD'; null (or '' in the form) when there is no due date */
  dueDate: string | null;
  createdAt?: string;
  updatedAt?: string;
}
