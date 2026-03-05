export type EmotionOption = 'calm' | 'confident' | 'anxious' | 'fearful' | 'greedy' | 'frustrated' | 'neutral' | 'excited';
export type TradeResult = 'win' | 'loss' | 'breakeven';

export interface TraderChecklist {
  id: string;
  userId: string;
  date: string;
  marketBiasDefined: boolean;
  keyLevelsMarked: boolean;
  newsChecked: boolean;
  riskPerTrade: number | null;
  maxDailyLoss: number | null;
  createdAt: string;
}

export interface Trade {
  id: string;
  userId: string;
  checklistId: string | null;
  date: string;
  setupFollowed: boolean;
  entryFollowed: boolean;
  stopLossUsed: boolean;
  riskPercent: number;
  riskRewardRatio: number;
  emotionBefore: EmotionOption;
  emotionAfter: EmotionOption;
  result: TradeResult;
  disciplineScore: number | null;
  reviewCompleted: boolean;
  isAplusSetup: boolean | null;
  mainMistake: string | null;
  improvement: string | null;
  createdAt: string;
}

export const EMOTION_OPTIONS: { value: EmotionOption; label: string; emoji: string }[] = [
  { value: 'calm', label: 'Calm', emoji: '😌' },
  { value: 'confident', label: 'Confident', emoji: '💪' },
  { value: 'anxious', label: 'Anxious', emoji: '😰' },
  { value: 'fearful', label: 'Fearful', emoji: '😨' },
  { value: 'greedy', label: 'Greedy', emoji: '🤑' },
  { value: 'frustrated', label: 'Frustrated', emoji: '😤' },
  { value: 'neutral', label: 'Neutral', emoji: '😐' },
  { value: 'excited', label: 'Excited', emoji: '🤩' },
];
