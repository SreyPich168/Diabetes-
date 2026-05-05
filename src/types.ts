export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  targetGlucoseMin?: number;
  targetGlucoseMax?: number;
  insulinToCarbRatio?: number;
  createdAt: string;
  isPremium?: boolean;
}

export interface GlucoseLog {
  id?: string;
  userId: string;
  value: number;
  timestamp: any; // Firestore Timestamp or Date
  note?: string;
  tags?: string[];
}

export interface NutritionLog {
  id?: string;
  userId: string;
  foodName: string;
  carbs: number;
  protein?: number;
  fat?: number;
  calories?: number;
  timestamp: any;
  imageUrl?: string;
  aiExtracted?: boolean;
}

export interface InsulinLog {
  id?: string;
  userId: string;
  units: number;
  type: 'Bolus' | 'Basal';
  timestamp: any;
}

export interface Insight {
  prediction: string;
  risk: 'low' | 'medium' | 'high';
  suggestions: string[];
}
