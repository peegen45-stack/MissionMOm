import { FETAL_GROWTH_DATA } from '../data/knowledgeData';
import type {
  AncAppointment,
  HealthLog,
  KnowledgeArticle,
  KnowledgeCategory,
  MedicationItem,
  MedicationLogs,
  PregnancyDetails,
} from '../types/pregnancy';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * คำนวณอายุครรภ์ วันกำหนดคลอด (Naegele's rule: +280 วันจาก LMP) และไตรมาสปัจจุบัน
 */
export function calculatePregnancyDetails(
  lmpDateStr: string,
  customEddStr: string | null = null,
  referenceDate: Date = new Date()
): PregnancyDetails {
  const today = new Date(referenceDate);
  today.setHours(0, 0, 0, 0);

  let eddDate: Date;
  let lmpDate: Date;

  if (customEddStr) {
    eddDate = new Date(customEddStr);
    eddDate.setHours(0, 0, 0, 0);
    lmpDate = new Date(eddDate.getTime() - 280 * MS_PER_DAY);
  } else {
    lmpDate = new Date(lmpDateStr);
    lmpDate.setHours(0, 0, 0, 0);
    eddDate = new Date(lmpDate.getTime() + 280 * MS_PER_DAY);
  }

  if (isNaN(lmpDate.getTime()) || isNaN(eddDate.getTime())) {
    const fallbackLmp = new Date(today.getTime() - 140 * MS_PER_DAY);
    const fallbackEdd = new Date(today.getTime() + 140 * MS_PER_DAY);
    return {
      lmpDate: fallbackLmp,
      eddDate: fallbackEdd,
      weeks: 20,
      days: 0,
      totalDays: 140,
      daysRemaining: 140,
      trimester: 2,
      progressPercent: 50,
      fetalInfo: FETAL_GROWTH_DATA[20],
    };
  }

  const diffTime = today.getTime() - lmpDate.getTime();
  const totalDays = Math.max(0, Math.min(294, Math.floor(diffTime / MS_PER_DAY)));
  const weeks = Math.floor(totalDays / 7);
  const days = totalDays % 7;

  const remainingTime = eddDate.getTime() - today.getTime();
  const daysRemaining = Math.max(0, Math.ceil(remainingTime / MS_PER_DAY));

  let trimester: 1 | 2 | 3 = 1;
  if (weeks >= 28) trimester = 3;
  else if (weeks >= 14) trimester = 2;

  const progressPercent = Math.min(100, Math.max(0, Math.round((totalDays / 280) * 100)));

  const availableWeeks = Object.keys(FETAL_GROWTH_DATA)
    .map(Number)
    .sort((a, b) => a - b);
  let closestWeek = availableWeeks[0];
  for (const w of availableWeeks) {
    if (weeks >= w) closestWeek = w;
  }

  return {
    lmpDate,
    eddDate,
    weeks,
    days,
    totalDays,
    daysRemaining,
    trimester,
    progressPercent,
    fetalInfo: FETAL_GROWTH_DATA[closestWeek],
  };
}

export function formatThaiDate(dateObj: Date): string {
  if (!dateObj || isNaN(dateObj.getTime())) return '-';
  const months = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.',
  ];
  return `${dateObj.getDate()} ${months[dateObj.getMonth()]} ${dateObj.getFullYear() + 543}`;
}

export function formatThaiDateFull(dateStr: string): string {
  if (!dateStr) return '-';
  const dateObj = new Date(dateStr);
  if (isNaN(dateObj.getTime())) return '-';
  const months = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม',
  ];
  return `${dateObj.getDate()} ${months[dateObj.getMonth()]} ${dateObj.getFullYear() + 543}`;
}

export function calculateDaysUntil(targetDateStr: string, referenceDate: Date = new Date()): number {
  const today = new Date(referenceDate);
  today.setHours(0, 0, 0, 0);
  const target = new Date(targetDateStr);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / MS_PER_DAY);
}

export function getNextAppointment(
  appointments: AncAppointment[],
  referenceDate: Date = new Date()
): AncAppointment | null {
  const todayStr = referenceDate.toISOString().split('T')[0];
  const upcoming = appointments
    .filter((a) => !a.completed && a.date >= todayStr)
    .sort((a, b) => a.date.localeCompare(b.date));
  return upcoming[0] || null;
}

export function isHighBloodPressure(bpSys: number | null, bpDia: number | null): boolean {
  if (bpSys === null || bpDia === null) return false;
  return bpSys >= 140 || bpDia >= 90;
}

/**
 * ค้นหาบทความความรู้แพทย์แผนไทย อาหาร สมุนไพร ไตรมาส และการเตรียมคลอด
 */
export function filterKnowledgeArticles(
  articles: KnowledgeArticle[],
  options: {
    category?: KnowledgeCategory;
    trimesterFilter?: 'all' | '1' | '2' | '3';
    query?: string;
  }
): KnowledgeArticle[] {
  const { category = 'all', trimesterFilter = 'all', query = '' } = options;
  const trimmed = query.trim().toLowerCase();

  return articles.filter((art) => {
    if (!trimmed && category !== 'all' && art.category !== category) {
      return false;
    }

    if (trimesterFilter !== 'all') {
      const tNum = Number(trimesterFilter);
      if (!art.trimester.includes(tNum)) return false;
    }

    if (!trimmed) return true;

    const searchableText = [
      art.title,
      art.summary,
      art.chapter || '',
      ...(art.tags || []),
      art.symptom || '',
      art.thaiMedicineTheory || '',
      art.properties || '',
      art.herbName || '',
      art.preparation || '',
      art.reference?.docName || '',
      ...(art.recommendedFoods || []),
    ]
      .join(' ')
      .toLowerCase();

    // Direct match first
    if (searchableText.includes(trimmed)) return true;

    // Semantic Thai query matching for natural questions
    if ((trimmed.includes('ท้องผูก') || trimmed.includes('ริดสีดวง') || trimmed.includes('ถ่ายยาก') || trimmed.includes('ขี้เหล็ก')) &&
      (searchableText.includes('ท้องผูก') || searchableText.includes('ริดสีดวง') || searchableText.includes('ขี้เหล็ก'))) {
      return true;
    }
    if ((trimmed.includes('คลื่นไส้') || trimmed.includes('แพ้ท้อง') || trimmed.includes('อาเจียน')) &&
      (searchableText.includes('คลื่นไส้') || searchableText.includes('แพ้ท้อง'))) {
      return true;
    }
    if ((trimmed.includes('ท้องอืด') || trimmed.includes('ท้องเฟ้อ') || trimmed.includes('ขับลม')) &&
      (searchableText.includes('ท้องอืด') || searchableText.includes('ขับลม'))) {
      return true;
    }
    if ((trimmed.includes('แสบร้อน') || trimmed.includes('heartburn') || trimmed.includes('กรดไหลย้อน')) &&
      searchableText.includes('แสบร้อนยอดอก')) {
      return true;
    }
    if ((trimmed.includes('ตะคริว') || trimmed.includes('แคลเซียม')) &&
      searchableText.includes('ตะคริว')) {
      return true;
    }
    if ((trimmed.includes('อาหารแสลง') || trimmed.includes('ผิดสำแดง') || trimmed.includes('ห้ามกิน') || trimmed.includes('รสฝาด')) &&
      (searchableText.includes('อาหารแสลง') || searchableText.includes('รสฝาด'))) {
      return true;
    }
    if ((trimmed.includes('นวด') || trimmed.includes('ประคบ') || trimmed.includes('ปวดหลัง')) &&
      (searchableText.includes('นวดไทย') || searchableText.includes('ประคบสมุนไพร'))) {
      return true;
    }
    if ((trimmed.includes('เต้านม') || trimmed.includes('หัวนม') || trimmed.includes('นมแม่')) &&
      searchableText.includes('เต้านม')) {
      return true;
    }
    if ((trimmed.includes('หลังคลอด') || trimmed.includes('น้ำนม') || trimmed.includes('เรือนไฟ')) &&
      (art.category === 'postpartum' || searchableText.includes('หลังคลอด') || searchableText.includes('บำรุงน้ำนม'))) {
      return true;
    }
    if ((trimmed.includes('ซีด') || trimmed.includes('โลหิตจาง') || trimmed.includes('ธาตุเหล็ก')) &&
      (searchableText.includes('ซีด') || searchableText.includes('โลหิตจาง') || searchableText.includes('ธาตุเหล็ก'))) {
      return true;
    }
    if ((trimmed.includes('ยาชโลม') || trimmed.includes('เหงือกปลาหมอ') || trimmed.includes('ผื่นคัน') || trimmed.includes('ร้อนใน')) &&
      (searchableText.includes('ยาชโลม') || searchableText.includes('เหงือกปลาหมอ'))) {
      return true;
    }
    if ((trimmed.includes('ปัสสาวะบ่อย') || trimmed.includes('เลือดออกตามไรฟัน') || trimmed.includes('น้ำถั่วเหลือง') || trimmed.includes('ใบบัวบก')) &&
      (searchableText.includes('ปัสสาวะบ่อย') || searchableText.includes('น้ำถั่วเหลือง'))) {
      return true;
    }
    if ((trimmed.includes('ครรภ์ปริมณฑล') || trimmed.includes('สันนิบาต') || trimmed.includes('ส่งต่อแพทย์')) &&
      (searchableText.includes('ครรภ์ปริมณฑล') || searchableText.includes('สันนิบาต'))) {
      return true;
    }
    if (trimmed.includes('ขิง') && searchableText.includes('ขิง')) return true;
    if (trimmed.includes('น้ำหนักเกิน') && searchableText.includes('น้ำหนักเกิน')) return true;
    if ((trimmed.includes('เตรียม') || trimmed.includes('คลอด')) &&
      (art.category === 'birthprep' || searchableText.includes('เตรียมตัวก่อนคลอด') || searchableText.includes('เตรียมพร้อมคลอด'))) {
      return true;
    }
    if (trimmed.includes('ไตรมาส 1') && art.trimester.includes(1) && (art.category === 'food' || art.category === 'trimester')) return true;
    if (trimmed.includes('ไตรมาส 2') && art.trimester.includes(2) && (art.category === 'food' || art.category === 'trimester')) return true;
    if (trimmed.includes('ไตรมาส 3') && art.trimester.includes(3) && (art.category === 'food' || art.category === 'trimester' || art.category === 'birthprep')) return true;

    return false;
  });
}

const LEGACY_SYMPTOM_ALIASES: Record<string, string> = {
  'คลื่นไส้/แพ้ท้อง': 'วิงเวียน/แพ้ท้อง',
  'ปวดหลัง/เอว': 'ปวดหลัง/ปวดบั้นเอว',
};

export interface SymptomArticleRecommendation {
  article: KnowledgeArticle;
  matchedSymptoms: string[];
}

/**
 * จับคู่อาการเช็กอินประจำวันของแม่กับบทความคลังความรู้ที่แนะนำให้อ่าน
 */
export function getRecommendedArticlesForSymptoms(
  symptoms: string[],
  articles: KnowledgeArticle[]
): SymptomArticleRecommendation[] {
  const normalizedInput = symptoms
    .filter((s) => s && s !== 'ปกติดี' && s !== 'ลูกดิ้นดี')
    .map((s) => ({
      raw: s,
      canonical: LEGACY_SYMPTOM_ALIASES[s] || s,
    }));

  if (normalizedInput.length === 0) return [];

  const matches: SymptomArticleRecommendation[] = [];

  for (const article of articles) {
    const targets = article.matchedSymptoms || [];
    if (targets.length === 0) continue;

    const matched: string[] = [];
    for (const item of normalizedInput) {
      if (targets.includes(item.canonical) || targets.includes(item.raw)) {
        if (!matched.includes(item.raw)) {
          matched.push(item.raw);
        }
      }
    }

    if (matched.length > 0) {
      matches.push({ article, matchedSymptoms: matched });
    }
  }

  return matches.sort((a, b) => b.matchedSymptoms.length - a.matchedSymptoms.length);
}

/**
 * คืนค่าวันที่ปัจจุบันในรูปแบบ YYYY-MM-DD ตามเวลาท้องถิ่น
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * คืนค่าเวลาปัจจุบันในรูปแบบ HH:mm ตามเวลาท้องถิ่น
 */
export function getLocalTimeHHmm(date: Date = new Date()): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

function normalizeMedicationDayLog(
  dayLog: MedicationLogs[string] | undefined
): Record<string, string> {
  if (!dayLog) return {};
  if (Array.isArray(dayLog)) {
    const map: Record<string, string> = {};
    for (const id of dayLog) {
      map[id] = '';
    }
    return map;
  }
  return { ...dayLog };
}

/**
 * สลับสถานะการเช็กอินกินยาสำหรับวันที่ระบุ พร้อมบันทึกเวลาที่กิน (HH:mm)
 */
export function toggleMedicationTakenForDate(
  logs: MedicationLogs,
  dateKey: string,
  medId: string,
  takenAt: string | Date = new Date()
): MedicationLogs {
  const nextForDate = normalizeMedicationDayLog(logs[dateKey]);
  if (Object.prototype.hasOwnProperty.call(nextForDate, medId)) {
    delete nextForDate[medId];
  } else {
    nextForDate[medId] = typeof takenAt === 'string' ? takenAt : getLocalTimeHHmm(takenAt);
  }

  return {
    ...logs,
    [dateKey]: nextForDate,
  };
}

/**
 * แก้ไขเวลาที่กินยาจริงสำหรับรายการที่เช็กอินแล้วในวันที่ระบุ
 */
export function setMedicationTakenTimeForDate(
  logs: MedicationLogs,
  dateKey: string,
  medId: string,
  timeStr: string
): MedicationLogs {
  const nextForDate = normalizeMedicationDayLog(logs[dateKey]);
  nextForDate[medId] = timeStr;
  return {
    ...logs,
    [dateKey]: nextForDate,
  };
}

/**
 * สรุปสถานะการเช็กอินกินยาของวันที่ระบุพร้อมเวลาที่กิน
 */
export function getTodayMedicationStatus(
  medications: MedicationItem[],
  logs: MedicationLogs,
  dateKey: string
): {
  enabledMeds: MedicationItem[];
  takenIds: string[];
  takenTimes: Record<string, string>;
  takenMeds: MedicationItem[];
  untakenMeds: MedicationItem[];
  takenCount: number;
  totalEnabled: number;
  allTaken: boolean;
} {
  const enabledMeds = medications.filter((m) => m.enabled);
  const dayMap = normalizeMedicationDayLog(logs[dateKey]);
  const takenIds = Object.keys(dayMap);
  const takenMeds = enabledMeds.filter((m) => takenIds.includes(m.id));
  const untakenMeds = enabledMeds.filter((m) => !takenIds.includes(m.id));
  const totalEnabled = enabledMeds.length;
  const takenCount = takenMeds.length;

  return {
    enabledMeds,
    takenIds,
    takenTimes: dayMap,
    takenMeds,
    untakenMeds,
    takenCount,
    totalEnabled,
    allTaken: totalEnabled > 0 && takenCount === totalEnabled,
  };
}

/**
 * ดึงรายการเช็กอินสุขภาพของวันที่ระบุ และตรวจว่าวันนี้เช็กอินแล้วหรือยัง
 */
export function getCheckInsForDate(healthLogs: HealthLog[], dateKey: string): HealthLog[] {
  return healthLogs.filter(
    (log) => log.date === dateKey && !log.symptoms.includes('ตรวจค่าเลือด (Hb/Hct)')
  );
}

export function hasDailyCheckInForDate(healthLogs: HealthLog[], dateKey: string): boolean {
  return getCheckInsForDate(healthLogs, dateKey).length > 0;
}

export interface AnemiaAssessment {
  hb: number | null;
  hct: number | null;
  hbThreshold: number;
  hctThreshold: number;
  hbStatus: 'normal' | 'mild' | 'moderate' | 'missing';
  hctStatus: 'normal' | 'mild' | 'moderate' | 'missing';
  overallStatus: 'normal' | 'mild' | 'moderate' | 'missing';
  date: string | null;
}

/**
 * ค้นหาผลตรวจเลือดล่าสุดที่มีค่า Hb หรือ Hct
 */
export function getLatestBloodLog(healthLogs: HealthLog[]): HealthLog | null {
  for (let i = healthLogs.length - 1; i >= 0; i--) {
    const log = healthLogs[i];
    if ((log.hb && log.hb.trim() !== '') || (log.hct && log.hct.trim() !== '')) {
      return log;
    }
  }
  return null;
}

/**
 * ประเมินภาวะซีดจากค่า Hb และ Hct ตามแนวทางเวชปฏิบัติราชวิทยาลัยสูตินรีแพทย์แห่งประเทศไทย (OB 68-039) และสมุดสีชมพู
 * - Hb ปกติ: >= 11.0 g/dL (ไตรมาส 1, 3) และ >= 10.5 g/dL (ไตรมาส 2)
 * - Hct ปกติ: >= 33% (ไตรมาส 1, 3) และ >= 32% (ไตรมาส 2) โดยต่ำกว่า 30% จัดเป็นระดับปานกลางถึงรุนแรง
 */
export function evaluateAnemiaStatus(
  hbStr: string | undefined,
  hctStr: string | undefined,
  trimester: 1 | 2 | 3,
  date: string | null = null
): AnemiaAssessment {
  const hbThreshold = trimester === 2 ? 10.5 : 11.0;
  const hctThreshold = trimester === 2 ? 32.0 : 33.0;

  const parsedHb = hbStr && hbStr.trim() !== '' ? parseFloat(hbStr) : NaN;
  const parsedHct = hctStr && hctStr.trim() !== '' ? parseFloat(hctStr) : NaN;

  const hb = !Number.isNaN(parsedHb) && parsedHb > 0 ? parsedHb : null;
  const hct = !Number.isNaN(parsedHct) && parsedHct > 0 ? parsedHct : null;

  const hbStatus: AnemiaAssessment['hbStatus'] =
    hb === null
      ? 'missing'
      : hb < 10.0
      ? 'moderate'
      : hb < hbThreshold
      ? 'mild'
      : 'normal';

  const hctStatus: AnemiaAssessment['hctStatus'] =
    hct === null
      ? 'missing'
      : hct < 30.0
      ? 'moderate'
      : hct < hctThreshold
      ? 'mild'
      : 'normal';

  let overallStatus: AnemiaAssessment['overallStatus'] = 'missing';
  if (hbStatus === 'moderate' || hctStatus === 'moderate') {
    overallStatus = 'moderate';
  } else if (hbStatus === 'mild' || hctStatus === 'mild') {
    overallStatus = 'mild';
  } else if (hbStatus === 'normal' || hctStatus === 'normal') {
    overallStatus = 'normal';
  }

  return {
    hb,
    hct,
    hbThreshold,
    hctThreshold,
    hbStatus,
    hctStatus,
    overallStatus,
    date,
  };
}

export type BmiCategory = 'underweight' | 'normal' | 'overweight' | 'obese' | 'missing';

export interface BmiAssessment {
  bmi: number | null;
  category: BmiCategory;
  label: string;
  recommendedGainMin: number;
  recommendedGainMax: number;
  weeklyGainNote: string;
  currentGainKg: number | null;
  gainStatus: 'below' | 'within' | 'above' | 'unknown';
}

/**
 * คำนวณค่า BMI ก่อนตั้งครรภ์ และเกณฑ์น้ำหนักที่แนะนำตลอดการตั้งครรภ์ (กรมอนามัย / IOM)
 */
export function calculatePregnancyBmi(
  prePregnancyWeightKg: number,
  heightCm: number,
  currentWeightKg: number | null = null
): BmiAssessment {
  if (
    !Number.isFinite(prePregnancyWeightKg) ||
    !Number.isFinite(heightCm) ||
    prePregnancyWeightKg <= 0 ||
    heightCm < 100 ||
    heightCm > 230
  ) {
    return {
      bmi: null,
      category: 'missing',
      label: 'ยังไม่มีข้อมูล',
      recommendedGainMin: 0,
      recommendedGainMax: 0,
      weeklyGainNote: '',
      currentGainKg: null,
      gainStatus: 'unknown',
    };
  }

  const heightM = heightCm / 100;
  const rawBmi = prePregnancyWeightKg / (heightM * heightM);
  const bmi = Math.round(rawBmi * 10) / 10;

  let category: BmiCategory = 'normal';
  let label = 'น้ำหนักปกติ (สมส่วน)';
  let recommendedGainMin = 11.5;
  let recommendedGainMax = 16.0;
  let weeklyGainNote = 'ไตรมาส 2–3 แนะนำขึ้น 0.35–0.50 กก./สัปดาห์';

  if (bmi < 18.5) {
    category = 'underweight';
    label = 'น้ำหนักน้อย (ต่ำกว่าเกณฑ์)';
    recommendedGainMin = 12.5;
    recommendedGainMax = 18.0;
    weeklyGainNote = 'ไตรมาส 2–3 แนะนำขึ้น 0.44–0.58 กก./สัปดาห์';
  } else if (bmi < 23.0) {
    category = 'normal';
    label = 'น้ำหนักปกติ (สมส่วน)';
    recommendedGainMin = 11.5;
    recommendedGainMax = 16.0;
    weeklyGainNote = 'ไตรมาส 2–3 แนะนำขึ้น 0.35–0.50 กก./สัปดาห์';
  } else if (bmi < 25.0) {
    category = 'overweight';
    label = 'น้ำหนักเกิน';
    recommendedGainMin = 7.0;
    recommendedGainMax = 11.5;
    weeklyGainNote = 'ไตรมาส 2–3 แนะนำขึ้น 0.23–0.33 กก./สัปดาห์';
  } else {
    category = 'obese';
    label = 'อ้วน';
    recommendedGainMin = 5.0;
    recommendedGainMax = 9.0;
    weeklyGainNote = 'ไตรมาส 2–3 แนะนำขึ้น 0.17–0.27 กก./สัปดาห์';
  }

  let currentGainKg: number | null = null;
  let gainStatus: BmiAssessment['gainStatus'] = 'unknown';

  if (currentWeightKg !== null && Number.isFinite(currentWeightKg) && currentWeightKg > 0) {
    currentGainKg = Math.round((currentWeightKg - prePregnancyWeightKg) * 10) / 10;
    if (currentGainKg < recommendedGainMin) gainStatus = 'below';
    else if (currentGainKg <= recommendedGainMax) gainStatus = 'within';
    else gainStatus = 'above';
  }

  return {
    bmi,
    category,
    label,
    recommendedGainMin,
    recommendedGainMax,
    weeklyGainNote,
    currentGainKg,
    gainStatus,
  };
}

export function getEncouragementPoolForTrimester(
  messages: Array<{ id: string; trimesters: Array<1 | 2 | 3>; headline: string; subtext: string }>,
  trimester: 1 | 2 | 3
) {
  const trimesterSpecific = messages.filter(
    (m) => m.trimesters.includes(trimester) && m.trimesters.length < 3
  );
  const universal = messages.filter((m) => m.trimesters.length === 3);
  const pool = [...trimesterSpecific, ...universal];
  return pool.length > 0 ? pool : messages;
}

export function getDailyMomEncouragement(
  messages: Array<{ id: string; trimesters: Array<1 | 2 | 3>; headline: string; subtext: string }>,
  trimester: 1 | 2 | 3,
  dateKey: string,
  offset = 0
) {
  const pool = getEncouragementPoolForTrimester(messages, trimester);
  if (pool.length === 0) return null;
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) % 100000;
  }
  const index = (hash + Math.max(0, offset)) % pool.length;
  return { item: pool[index], index, total: pool.length };
}

export function getCheckInEncouragement(symptoms: string[], momDisplayName = 'คุณแม่'): string {
  const activeSymptoms = symptoms.filter((s) => s && s !== 'ปกติดี' && s !== 'ลูกดิ้นดี');
  if (activeSymptoms.length === 0) {
    return `ดีใจที่วันนี้${momDisplayName}สบายดีนะคะ ดูแลตัวเองแบบนี้ต่อไปทุกวันเลยค่ะ`;
  }
  if (activeSymptoms.some((s) => s.includes('น้ำนมมาน้อย'))) {
    return `ช่วง 1–2 วันแรกหลังคลอด น้ำนมมาน้อยเป็นเรื่องปกติมากๆ อย่าเครียดนะคะ กระเพาะลูกเล็กเท่าผลเชอรี่ (5–7 มล.) เอง ค่อยๆ เอาลูกเข้าเต้าบ่อยๆ และปรึกษาคลินิกนมแม่ได้เสมอค่ะ ${momDisplayName}ทำได้ดีที่สุดแล้วค่ะ`;
  }
  if (activeSymptoms.some((s) => s.includes('คลื่นไส้') || s.includes('อาเจียน') || s.includes('แพ้ท้อง'))) {
    return `วันนี้ถ้าแพ้ท้องหรือคลื่นไส้ พักผ่อนให้เยอะขึ้นและจิบน้ำทีละน้อยนะคะ ${momDisplayName}เก่งมากแล้วค่ะ`;
  }
  if (activeSymptoms.some((s) => s.includes('อ่อนเพลีย') || s.includes('ซีด'))) {
    return `วันไหนเหนื่อยล้าอย่าลืมหาเวลาพักงีบและกินยาบำรุงเลือดให้ครบนะคะ เป็นกำลังใจให้${momDisplayName}ค่ะ`;
  }
  if (activeSymptoms.some((s) => s.includes('ปวด') || s.includes('ตะคริว') || s.includes('บวม'))) {
    return `เวลาปวดเมื่อยหรือเท้าบวม ลองเปลี่ยนอิริยาบถ ยกขาพักสูง และให้คนใกล้ตัวช่วยดูแลได้นะคะ ${momDisplayName}ไม่ต้องแบกรับคนเดียวค่ะ`;
  }
  return `ขอบคุณที่หมั่นสังเกตอาการตัวเองวันนี้นะคะ ${momDisplayName}ดูแลเจ้าตัวเล็กได้ดีมากๆ เลยค่ะ`;
}
