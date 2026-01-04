export interface Goal {
  id: string;
  title: string;
  description?: string;
  deadline: string; // ISO date string
  createdAt: string;
  status: 'pending' | 'achieved' | 'failed';
  completedAt?: string;
}
