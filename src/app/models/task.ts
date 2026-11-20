export type TaskStatus = 'todo' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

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
