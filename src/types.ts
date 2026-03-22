export interface Task {
  id: string;
  name: string;
  phase: string;
  dependencies: string[];
  duration: number; // in days
  startDate: string; // ISO format
  endDate: string; // ISO format
  priority: '极高' | '高' | '中' | '低';
  responsible?: string;
  progress: number; // 0 to 100
}

export interface Phase {
  id: string;
  name: string;
  tasks: Task[];
}
