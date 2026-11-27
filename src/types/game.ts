export type DifficultyLevel = 1 | 2 | 3 | 4 | 5;

export type CharacterId = 'budi' | 'sari';

export type AppSection = 'game' | 'sandbox' | 'materi' | 'panduan';

export type GameState =
  | 'TITLE_MENU'
  | 'MEMORIZE_LIST'
  | 'PLAYING'
  | 'ROUND_FEEDBACK'
  | 'WARUNG_CHECKPOINT'
  | 'SUMMARY';

export type ObstacleType = 'dog' | 'friend';

export interface Obstacle {
  id: string;
  position: number;
  type: ObstacleType;
  label: string;
  effectSteps: number; // e.g., -2 for dog pushback
  delayMs: number;
}

export interface ArcStep {
  from: number;
  to: number;
  delta: number;
  label: string;
}

export interface ShoppingItem {
  id: string;
  name: string;
  qty: string;
  price: number;
}

export interface ErrandQuestion {
  id: string;
  suruhanNumber: number;
  totalSuruhan: number;
  category: 'penjumlahan' | 'pengurangan' | 'campuran' | 'perkalian' | 'cerita';
  emakPrompt: string;
  expression: string;
  startPos: number;
  targetPos: number;
  minRange: number;
  maxRange: number;
  steps: ArcStep[];
  explanation: string;
  obstacles: Obstacle[];
  bonusCoinPos: number | null;
  shoppingItem: ShoppingItem;
}

export interface LevelConfig {
  level: DifficultyLevel;
  title: string;
  subtitle: string;
  minRange: number;
  maxRange: number;
  itemCount: number;
  totalSuruhan: number;
  hasFriendObstacle: boolean;
  hasDogObstacle: boolean;
  dogPushSteps: number;
  description: string;
}

export interface RoundResult {
  suruhanNumber: number;
  expression: string;
  targetPos: number;
  playerPos: number;
  isCorrect: boolean;
  pointsEarned: number;
}
