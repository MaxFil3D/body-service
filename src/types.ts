export type Language = 'ua' | 'en';
export type Theme = 'light' | 'dark';
export type ProfileId = 'base' | 'canada' | 'ukraine';
export type ServiceStatus = 'ok' | 'soon' | 'due';

export interface HistoryEntry {
  date: string; // YYYY-MM-DD
  note?: string;
}

export interface ServiceItem {
  id: string;
  presetId?: string;
  customTitle?: string;
  intervalMonths: number;
  lastDate: string | null; // YYYY-MM-DD or null if not yet recorded
  note: string;
  history: HistoryEntry[];
  createdAt: string; // YYYY-MM-DD
}

export interface AppState {
  version: 1;
  profile: ProfileId;
  language: Language;
  theme: Theme;
  items: ServiceItem[];
}

export interface EvaluatedServiceItem {
  item: ServiceItem;
  nextDate: string | null;
  daysRemaining: number | null;
  percentRemaining: number;
  status: ServiceStatus;
  isUnmarked: boolean;
}

export interface BodyIndexSummary {
  indexPercent: number;
  counts: {
    ok: number;
    soon: number;
    due: number;
    total: number;
  };
}
