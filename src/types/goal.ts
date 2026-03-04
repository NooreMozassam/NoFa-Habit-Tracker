export type GoalPriority = 'high' | 'medium' | 'low';

export interface Goal {
  id: string;
  title: string;
  description?: string;
  deadline: string;
  createdAt: string;
  status: 'pending' | 'achieved' | 'failed';
  completedAt?: string;
  priority: GoalPriority;
  orderIndex: number;
}
