export type AppLanguage = 'th' | 'km' | 'lo' | 'my';

export type AppTab = 'dashboard' | 'knowledge' | 'anc' | 'birthprep' | 'profile';

export type KnowledgeCategory =
  | 'all'
  | 'food'
  | 'herb'
  | 'trimester'
  | 'anemia'
  | 'birthprep'
  | 'postpartum';

export type HerbSafetyGroup = 'culinary' | 'safe' | 'caution' | 'avoid';

export interface ArticleReference {
  docName: string;
  org: string;
  year: string;
  url?: string;
  localUrl?: string;
  verified: boolean;
}

export interface KnowledgeArticle {
  id: string;
  category: Exclude<KnowledgeCategory, 'all'>;
  herbType?: HerbSafetyGroup;
  herbName?: string;
  partUsed?: string;
  chapter?: string;
  iconEmoji?: string;
  trimester: number[];
  tags: string[];
  matchedSymptoms?: string[];
  title: string;
  summary: string;
  symptomHeading?: string;
  symptom?: string;
  thaiMedicineTheory?: string;
  properties?: string;
  detailHeading?: string;
  recommendedFoods?: string[];
  usage?: string;
  preparationHeading?: string;
  preparation?: string;
  precautionsHeading?: string;
  precautions: string;
  reference: ArticleReference;
}

export interface FetalGrowthStage {
  week: number;
  title?: string;
  size: string;
  length: string;
  weight: string;
  desc: string;
  detail?: string;
  highlight: string;
}

export interface MomProfile {
  name: string;
  lmpDate: string;
  customEdd: string;
  prePregnancyWeight: number;
  height: number;
  bloodType: string;
  hospitalName: string;
  hospitalPhone: string;
  doctorName: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
}

export interface AncAppointment {
  id: string;
  date: string;
  time: string;
  location: string;
  title: string;
  notes?: string;
  completed: boolean;
}

export interface HealthLog {
  id: string;
  date: string;
  weekLabel: string;
  weight: number;
  bpSys: number | null;
  bpDia: number | null;
  fetalKicks: number;
  hb?: string;
  hct?: string;
  urineResult?: string;
  symptoms: string[];
  note: string;
}

export interface HospitalBagItem {
  id: string;
  category: 'เอกสารสำคัญ' | 'ของใช้คุณแม่' | 'ของใช้ลูกน้อย';
  item: string;
  checked: boolean;
}

export interface MedicationItem {
  id: string;
  name: string;
  dosage: string;
  time: string;
  enabled: boolean;
}

export type MedicationDayLog = string[] | Record<string, string>;

export type MedicationLogs = Record<string, MedicationDayLog>;

export interface NotificationSettings {
  ancReminder: boolean;
  weeklyTip: boolean;
  dailyHealthCheck: boolean;
  birthPrepAlert: boolean;
  medReminder: boolean;
}

export interface InAppNotification {
  id: string;
  type: 'appointment' | 'health' | 'prep' | 'tip' | 'medication' | 'anemia';
  title: string;
  desc: string;
  badgeText: string;
  priority: 'amber' | 'sage' | 'pink';
}

export interface PregnancyDetails {
  lmpDate: Date;
  eddDate: Date;
  weeks: number;
  days: number;
  totalDays: number;
  daysRemaining: number;
  trimester: 1 | 2 | 3;
  progressPercent: number;
  fetalInfo: FetalGrowthStage;
}
