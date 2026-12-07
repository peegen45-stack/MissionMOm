import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { BabyFaceGrowthIcon } from './Illustrations';
import {
  Activity,
  AlertTriangle,
  Baby,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Edit2,
  Heart,
  Leaf,
  MapPin,
  Plus,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { CHECKIN_SYMPTOM_GROUPS, MOM_ENCOURAGEMENT_MESSAGES } from '../data/knowledgeData';
import type {
  AncAppointment,
  AppTab,
  HealthLog,
  KnowledgeArticle,
  MedicationItem,
  MedicationLogs,
  MomProfile,
  PregnancyDetails,
} from '../types/pregnancy';
import {
  calculateDaysUntil,
  calculatePregnancyBmi,
  formatThaiDate,
  formatThaiDateFull,
  getCheckInEncouragement,
  getCheckInsForDate,
  getDailyMomEncouragement,
  getLocalDateKey,
  getRecommendedArticlesForSymptoms,
  getTodayMedicationStatus,
} from '../utils/pregnancy';
import { MedicationCard } from './MedicationCard';
import { AnemiaStatusCard } from './AnemiaStatusCard';

interface DashboardViewProps {
  profile: MomProfile;
  pregInfo: PregnancyDetails;
  nextAppointment: AncAppointment | null;
  healthLogs: HealthLog[];
  onAddHealthLog: (log: HealthLog) => void;
  medications: MedicationItem[];
  medLogs: MedicationLogs;
  medReminderEnabled: boolean;
  onToggleMedicationTaken: (medId: string) => void;
  onUpdateMedicationTakenTime: (medId: string, timeStr: string) => void;
  onUpdateMedication: (med: MedicationItem) => void;
  onAddMedication: (med: MedicationItem) => void;
  onDeleteMedication: (id: string) => void;
  articles: KnowledgeArticle[];
  onOpenArticle: (article: KnowledgeArticle) => void;
  onNavigateTab: (tab: AppTab, ancSection?: 'appointments' | 'bmi' | 'charts') => void;
  onOpenQuickSetup: () => void;
  onOpenFetalDetail: () => void;
  focusTarget?: {
    section: 'appointment' | 'medication' | 'checkin' | 'anemia';
    nonce: number;
  } | null;
}

export function DashboardView({
  profile,
  pregInfo,
  nextAppointment,
  healthLogs,
  onAddHealthLog,
  medications,
  medLogs,
  medReminderEnabled,
  onToggleMedicationTaken,
  onUpdateMedicationTakenTime,
  onUpdateMedication,
  onAddMedication,
  onDeleteMedication,
  articles,
  onOpenArticle,
  onNavigateTab,
  onOpenQuickSetup,
  onOpenFetalDetail,
  focusTarget,
}: DashboardViewProps) {
  const todayStr = getLocalDateKey();
  const dailyCheckInLogs = useMemo(
    () => healthLogs.filter((l) => !l.symptoms.includes('ตรวจค่าเลือด (Hb/Hct)')),
    [healthLogs]
  );
  const weightLogs = useMemo(
    () => healthLogs.filter((l) => l.weight > 0),
    [healthLogs]
  );
  const latestWeightLog = weightLogs[weightLogs.length - 1];
  const todayCheckIns = useMemo(
    () => getCheckInsForDate(healthLogs, todayStr),
    [healthLogs, todayStr]
  );
  const hasCheckedInToday = todayCheckIns.length > 0;
  const latestTodayCheckIn = todayCheckIns[todayCheckIns.length - 1];
  const medStatus = useMemo(
    () => getTodayMedicationStatus(medications, medLogs, todayStr),
    [medications, medLogs, todayStr]
  );
  const bmiInfo = useMemo(
    () =>
      calculatePregnancyBmi(
        profile.prePregnancyWeight,
        profile.height,
        latestWeightLog ? latestWeightLog.weight : null
      ),
    [profile.prePregnancyWeight, profile.height, latestWeightLog]
  );

  const [weight, setWeight] = useState(
    latestWeightLog
      ? String(latestWeightLog.weight)
      : profile.prePregnancyWeight > 0
      ? String(profile.prePregnancyWeight)
      : ''
  );
  const [fetalKicks, setFetalKicks] = useState('');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [checkinError, setCheckinError] = useState('');
  const [showAdditionalCheckin, setShowAdditionalCheckin] = useState(false);
  const [encouragementOffset, setEncouragementOffset] = useState(0);
  const checkinSectionRef = useRef<HTMLElement | null>(null);
  const [savedCheckinScrollNonce, setSavedCheckinScrollNonce] = useState(0);

  useLayoutEffect(() => {
    if (savedCheckinScrollNonce === 0) return;
    const alignCheckinSection = () => {
      const el = checkinSectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < 76 || rect.top > window.innerHeight * 0.55) {
        const targetTop = Math.max(0, window.scrollY + rect.top - 80);
        window.scrollTo({ top: targetTop, behavior: 'auto' });
      }
    };
    alignCheckinSection();
    const rafId = window.requestAnimationFrame(alignCheckinSection);
    return () => window.cancelAnimationFrame(rafId);
  }, [savedCheckinScrollNonce]);

  useEffect(() => {
    if (!focusTarget) return;
    const targetId =
      focusTarget.section === 'appointment'
        ? 'dashboard-appointment-section'
        : focusTarget.section === 'medication'
        ? 'dashboard-medication-section'
        : focusTarget.section === 'checkin'
        ? 'dashboard-checkin-section'
        : 'dashboard-anemia-section';
    const timer = window.setTimeout(() => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 80);
    return () => window.clearTimeout(timer);
  }, [focusTarget]);

  const toggleSymptom = (sym: string) => {
    if (sym === 'ปกติดี') {
      setSelectedSymptoms(['ปกติดี']);
      return;
    }
    const filtered = selectedSymptoms.filter((s) => s !== 'ปกติดี');
    if (filtered.includes(sym)) {
      const next = filtered.filter((s) => s !== sym);
      setSelectedSymptoms(next.length ? next : ['ปกติดี']);
    } else {
      setSelectedSymptoms([...filtered, sym]);
    }
  };

  const liveSymptomRecommendations = useMemo(
    () => getRecommendedArticlesForSymptoms(selectedSymptoms, articles),
    [selectedSymptoms, articles]
  );

  const todaySymptomRecommendations = useMemo(() => {
    if (!latestTodayCheckIn) return [];
    return getRecommendedArticlesForSymptoms(latestTodayCheckIn.symptoms, articles);
  }, [latestTodayCheckIn, articles]);

  const handleSaveCheckin = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedSymptoms.length === 0) {
      setCheckinError('กรุณาเลือกอาการวันนี้อย่างน้อย 1 ข้อค่ะ');
      return;
    }
    const parsedWeight = parseFloat(weight);
    if (Number.isNaN(parsedWeight) || parsedWeight < 30 || parsedWeight > 180) {
      setCheckinError('กรุณาระบุน้ำหนักระหว่าง 30–180 กิโลกรัมค่ะ');
      return;
    }
    const parsedKicks =
      pregInfo.weeks >= 20
        ? fetalKicks.trim() === ''
          ? 0
          : parseInt(fetalKicks, 10)
        : 0;
    if (pregInfo.weeks >= 20 && (Number.isNaN(parsedKicks) || parsedKicks < 0 || parsedKicks > 150)) {
      setCheckinError('กรุณาระบุจำนวนครั้งที่ลูกดิ้นให้ถูกต้อง (0–150)');
      return;
    }

    setCheckinError('');
    const newLog: HealthLog = {
      id: `log-${Date.now()}`,
      date: todayStr,
      weekLabel: `${pregInfo.weeks} สัปดาห์`,
      weight: Number(parsedWeight.toFixed(1)),
      bpSys: null,
      bpDia: null,
      fetalKicks: parsedKicks,
      symptoms: selectedSymptoms,
      note: note.trim() || 'บันทึกสุขภาพประจำวัน',
    };
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    onAddHealthLog(newLog);
    setNote('');
    setShowAdditionalCheckin(false);
    setSavedCheckinScrollNonce((n) => n + 1);
  };

  const recommendedArticles = useMemo(() => {
    const symptomMatched = todaySymptomRecommendations.map((r) => r.article);
    const matchedIds = new Set(symptomMatched.map((a) => a.id));
    const trimesterGeneral = articles.filter(
      (a) =>
        !matchedIds.has(a.id) &&
        (a.category === 'food' || a.category === 'herb' || a.category === 'trimester') &&
        a.trimester.includes(pregInfo.trimester)
    );
    return [...symptomMatched, ...trimesterGeneral].slice(0, 6);
  }, [articles, pregInfo.trimester, todaySymptomRecommendations]);

  const daysToAppt = useMemo(() => {
    if (!nextAppointment) return null;
    return calculateDaysUntil(nextAppointment.date);
  }, [nextAppointment]);

  const dailyEncouragement = useMemo(
    () =>
      getDailyMomEncouragement(
        MOM_ENCOURAGEMENT_MESSAGES,
        pregInfo.trimester,
        todayStr,
        encouragementOffset
      ),
    [pregInfo.trimester, todayStr, encouragementOffset]
  );

  const displayName = !profile.name
    ? 'คุณแม่'
    : profile.name.startsWith('คุณแม่')
    ? profile.name
    : `คุณแม่${profile.name}`;

  return (
    <div className="space-y-4">
      {/* 1. การ์ดต้อนรับ Deep Sage Gradient พร้อมภาพลูกน้อย */}
      <section className="bg-gradient-to-br from-[#7A9E7E] via-[#6B9070] to-[#537858] rounded-3xl p-5 text-white soft-shadow relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-36 h-36 rounded-full bg-white/10 pointer-events-none" />
        <div className="absolute right-8 -bottom-12 w-28 h-28 rounded-full bg-[#FCE7F3]/15 pointer-events-none" />

        <div className="relative z-10 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-[13px] font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-[#FDE68A]" />
              <span className="tabular-nums">
                ไตรมาสที่ {pregInfo.trimester} • สัปดาห์ที่ {pregInfo.weeks}
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenQuickSetup}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white/20 active:bg-white/30 text-[13px] font-semibold"
              title="แก้ไขอายุครรภ์หรือข้อมูลคุณแม่"
            >
              <Edit2 className="w-3 h-3" />
              <span>แก้ไขอายุครรภ์</span>
            </button>
          </div>

          <div>
            <h2 className="text-xl font-bold leading-snug">สวัสดี{displayName}</h2>
            <p className="text-xs text-white/90">
              วันนี้เรามาดูแลเจ้าตัวน้อยในครรภ์กันนะ
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <div className="bg-white/15 backdrop-blur-xs px-3.5 py-2.5 rounded-2xl">
              <span className="text-[13px] text-white/80 block">อายุครรภ์ปัจจุบัน</span>
              <span className="text-base font-bold tabular-nums">
                {pregInfo.weeks} สัปดาห์ {pregInfo.days} วัน
              </span>
            </div>
            <div className="bg-white/15 backdrop-blur-xs px-3.5 py-2.5 rounded-2xl">
              <span className="text-[13px] text-white/80 block">ขนาดลูกเทียบเท่า</span>
              <span className="text-base font-bold text-[#FEF3C7]">
                {pregInfo.fetalInfo.size}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenFetalDetail}
            aria-label={`ดูรายละเอียดพัฒนาการลูกน้อยสัปดาห์ที่ ${pregInfo.fetalInfo.week} และแหล่งอ้างอิง`}
            className="w-full text-left bg-white/95 hover:bg-white active:scale-[0.99] text-[#2D3748] rounded-2xl p-3.5 shadow-sm flex items-center gap-3 transition-all cursor-pointer"
          >
            <div className="w-16 h-16 rounded-2xl bg-[#FDF2F8] flex items-center justify-center shrink-0">
              <BabyFaceGrowthIcon week={pregInfo.fetalInfo.week} className="w-14 h-14" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="space-y-1">
                <span className="text-xs font-bold text-[#3A5A3E] leading-snug block">
                  {pregInfo.fetalInfo.title || 'พัฒนาการเจ้าตัวน้อย'}
                </span>
                {(pregInfo.fetalInfo.length || pregInfo.fetalInfo.weight) && (
                  <span className="inline-block text-[12px] font-semibold bg-[#F3F6F3] text-[#3A5A3E] px-2 py-0.5 rounded-full tabular-nums">
                    {[pregInfo.fetalInfo.length, pregInfo.fetalInfo.weight]
                      .filter(Boolean)
                      .join(' • ')}
                  </span>
                )}
              </div>
              <p className="text-[13px] text-[#4A5568] mt-1 leading-relaxed line-clamp-2">
                {pregInfo.fetalInfo.desc}
              </p>
              <div className="mt-1.5 pt-1.5 border-t border-gray-100 flex items-center justify-between gap-2 text-[12px]">
                <span className="text-[#64748B] truncate">Mayo Clinic (2025)</span>
                <span className="font-bold text-[#3A5A3E] inline-flex items-center gap-0.5 shrink-0">
                  <span>รายละเอียดและอ้างอิง</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </button>

          <div className="grid grid-cols-2 gap-2 text-[13px]">
            <div
              className={`px-3 py-2 rounded-xl flex items-center gap-1.5 font-bold ${
                hasCheckedInToday
                  ? 'bg-white/90 text-[#3A5A3E]'
                  : 'bg-white/15 text-white'
              }`}
            >
              <CheckCircle2
                className={`w-3.5 h-3.5 shrink-0 ${
                  hasCheckedInToday ? 'text-[#567A5A]' : 'text-[#FDE68A]'
                }`}
              />
              <span className="truncate">
                {hasCheckedInToday ? 'เช็กอินรายวันแล้ว' : 'รอเช็กอินวันนี้'}
              </span>
            </div>
            <div
              className={`px-3 py-2 rounded-xl flex items-center gap-1.5 font-bold tabular-nums ${
                medStatus.allTaken
                  ? 'bg-white/90 text-[#3A5A3E]'
                  : 'bg-white/15 text-white'
              }`}
            >
              <CheckCircle2
                className={`w-3.5 h-3.5 shrink-0 ${
                  medStatus.allTaken ? 'text-[#567A5A]' : 'text-[#FDE68A]'
                }`}
              />
              <span className="truncate">
                {medStatus.totalEnabled === 0
                  ? 'ไม่มีรายการยา'
                  : medStatus.allTaken
                  ? 'เช็กอินกินยาครบแล้ว'
                  : `เช็กอินกินยา ${medStatus.takenCount}/${medStatus.totalEnabled}`}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 1.5 การ์ดกำลังใจวันนี้สำหรับคุณแม่ */}
      {dailyEncouragement && (
        <section
          aria-label="กำลังใจสำหรับคุณแม่วันนี้"
          className="bg-[#FFF9FB] rounded-3xl p-5 border border-[#F3DCE4] soft-shadow space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#9D174D]">
              <Heart className="w-4 h-4 text-[#DB2777] shrink-0" aria-hidden="true" />
              <span>กำลังใจสำหรับ{displayName}</span>
              <span aria-hidden="true">·</span>
              <span>ไตรมาสที่ {pregInfo.trimester}</span>
            </div>
            <span className="text-xs text-[#831843]/70 tabular-nums">
              {dailyEncouragement.index + 1}/{dailyEncouragement.total}
            </span>
          </div>

          <div className="space-y-1.5">
            <p className="text-[15px] font-bold text-[#2D3748] leading-[1.65] text-balance">
              “{dailyEncouragement.item.headline}”
            </p>
            <p className="text-[13.5px] text-[#556358] leading-[1.65]">
              {dailyEncouragement.item.subtext}
            </p>
          </div>

          <div className="pt-1 flex items-center justify-end">
            <button
              type="button"
              onClick={() => setEncouragementOffset((prev) => prev + 1)}
              className="min-h-[44px] px-4 py-2 rounded-2xl bg-white hover:bg-[#FDF2F8] active:scale-[0.98] border border-[#F3DCE4] text-[#9D174D] text-xs font-bold inline-flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>อ่านกำลังใจข้อความถัดไป</span>
            </button>
          </div>
        </section>
      )}

      {/* 2. การ์ดนับถอยหลังวันพบหน้าลูกน้อย */}
      <section className="bg-white rounded-3xl p-5 border border-[#E8EFE9] soft-shadow">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-bold text-[#3A5A3E] flex items-center gap-1.5">
            <Baby className="w-5 h-5 text-[#EC4899]" />
            นับถอยหลังวันพบหน้าลูกน้อย
          </span>
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#FDF2F8] text-[#BE185D] tabular-nums">
            {pregInfo.progressPercent}%
          </span>
        </div>

        <div className="flex items-center justify-between bg-[#FAF8F5] px-4 py-3 rounded-2xl border border-[#EFECE6] mb-3">
          <div>
            <span className="text-[13px] text-[#64748B] block">วันกำหนดคลอด (EDC)</span>
            <strong className="text-sm text-[#2D3748] tabular-nums">
              {formatThaiDate(pregInfo.eddDate)}
            </strong>
          </div>
          <div className="text-right">
            <span className="text-[13px] text-[#64748B] block">เหลือเวลาอีก</span>
            <span className="text-2xl font-extrabold text-[#3A5A3E] tabular-nums">
              {pregInfo.daysRemaining} <span className="text-xs font-semibold">วัน</span>
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="relative py-1">
            <div className="w-full h-3 bg-[#E8EFE9] rounded-full overflow-hidden relative">
              <div
                className="h-full bg-gradient-to-r from-[#7A9E7E] via-[#9EB88C] to-[#F472B6] rounded-full transition-all duration-700"
                style={{ width: `${pregInfo.progressPercent}%` }}
              />
            </div>

            {/* ขีดตัดแบ่งไตรมาส 1->2 (สัปดาห์ที่ 14 = 35%) และ 2->3 (สัปดาห์ที่ 28 = 70%) */}
            <div
              aria-hidden="true"
              className="absolute top-0 bottom-0 left-[35%] -translate-x-1/2 w-[3px] rounded-full bg-white ring-1 ring-[#3A5A3E]/35 pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="absolute top-0 bottom-0 left-[70%] -translate-x-1/2 w-[3px] rounded-full bg-white ring-1 ring-[#BE185D]/35 pointer-events-none"
            />
          </div>

          <div className="grid grid-cols-[35%_35%_30%] text-[12px] leading-tight">
            <div
              className={`pr-1 text-center border-r border-[#DCE6DD] ${
                pregInfo.trimester === 1
                  ? 'font-bold text-[#3A5A3E]'
                  : 'text-[#718096]'
              }`}
            >
              <span className="block">ไตรมาส 1</span>
              <span className="text-[12px] opacity-85 tabular-nums">1–13 สัปดาห์</span>
            </div>
            <div
              className={`px-1 text-center border-r border-[#DCE6DD] ${
                pregInfo.trimester === 2
                  ? 'font-bold text-[#3A5A3E]'
                  : 'text-[#718096]'
              }`}
            >
              <span className="block">ไตรมาส 2</span>
              <span className="text-[12px] opacity-85 tabular-nums">14–27 สัปดาห์</span>
            </div>
            <div
              className={`pl-1 text-center ${
                pregInfo.trimester === 3
                  ? 'font-bold text-[#BE185D]'
                  : 'text-[#718096]'
              }`}
            >
              <span className="block">ไตรมาส 3</span>
              <span className="text-[12px] opacity-85 tabular-nums">28–40 สัปดาห์</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. การ์ดนัดฝากครรภ์ครั้งถัดไป */}
      <section
        id="dashboard-appointment-section"
        className="scroll-mt-20 bg-white rounded-3xl p-5 border border-[#E8EFE9] soft-shadow"
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-[#2D3748] flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-[#7A9E7E]" />
            นัดฝากครรภ์ครั้งถัดไป
          </h3>
          {daysToAppt !== null && (
            <span
              className={`text-[13px] font-bold px-2.5 py-0.5 rounded-full tabular-nums ${
                daysToAppt <= 3
                  ? 'bg-[#FEF3C7] text-[#B45309]'
                  : 'bg-[#E8EFE9] text-[#3A5A3E]'
              }`}
            >
              {daysToAppt === 0 ? 'วันนี้!' : `อีก ${daysToAppt} วัน`}
            </span>
          )}
        </div>

        {nextAppointment ? (
          <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#EFECE6] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-[#3A5A3E] tabular-nums">
                {formatThaiDateFull(nextAppointment.date)}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-lg bg-white border border-[#E8EFE9] font-semibold tabular-nums">
                {nextAppointment.time} น.
              </span>
            </div>
            <p className="text-xs font-bold text-[#2D3748]">{nextAppointment.title}</p>
            <div className="flex items-start gap-1.5 text-[13px] text-[#64748B]">
              <MapPin className="w-3.5 h-3.5 text-[#EC4899] shrink-0 mt-0.5" />
              <span>{nextAppointment.location}</span>
            </div>
          </div>
        ) : (
          <div className="p-4 text-center rounded-2xl bg-[#FAF8F5] border border-dashed border-gray-300">
            <p className="text-xs text-gray-500">ยังไม่มีรายการนัดฝากครรภ์ที่กำลังจะถึง</p>
          </div>
        )}

        <button
          type="button"
          onClick={() => onNavigateTab('anc', 'appointments')}
          className="mt-3 w-full min-h-[44px] py-2.5 rounded-2xl bg-[#F3F6F3] active:bg-[#E8EFE9] text-[#3A5A3E] text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>จัดการ / เพิ่มวันนัดฝากครรภ์</span>
        </button>
      </section>

      {/* 4. แจ้งเตือน & เช็กการกินยาบำรุงครรภ์ */}
      <MedicationCard
        medications={medications}
        medLogs={medLogs}
        todayKey={todayStr}
        medReminderEnabled={medReminderEnabled}
        onToggleTaken={onToggleMedicationTaken}
        onUpdateTakenTime={onUpdateMedicationTakenTime}
        onUpdateMedication={onUpdateMedication}
        onAddMedication={onAddMedication}
        onDeleteMedication={onDeleteMedication}
      />

      {/* 5. เช็กอินสุขภาพวันนี้ */}
      <section
        ref={checkinSectionRef}
        id="dashboard-checkin-section"
        className="scroll-mt-20 bg-white rounded-3xl p-5 border border-[#E8EFE9] soft-shadow"
      >
        <div className="space-y-2 pb-3 border-b border-gray-100">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-[#2D3748] flex items-center gap-1.5 leading-snug">
                <Activity className="w-4 h-4 text-[#EC4899] shrink-0" />
                <span>เช็กอินสุขภาพวันนี้</span>
              </h3>
              <p className="text-[13px] text-[#718096] mt-0.5 leading-snug">
                บันทึกอาการ น้ำหนัก และการดิ้นของลูก
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('anc', 'charts')}
              className="text-[13px] font-bold text-[#3A5A3E] bg-[#F3F6F3] active:bg-[#E8EFE9] px-3 py-1.5 rounded-xl tabular-nums shrink-0"
            >
              ดูกราฟ ({weightLogs.length})
            </button>
          </div>
          <div>
            <span
              className={`inline-flex items-center text-[12px] font-bold px-2.5 py-1 rounded-full ${
                hasCheckedInToday
                  ? 'bg-[#E8EFE9] text-[#3A5A3E]'
                  : 'bg-[#FEF3C7] text-[#B45309]'
              }`}
            >
              {hasCheckedInToday ? 'เช็กอินแล้ววันนี้ ✓' : 'ยังไม่ได้เช็กอิน'}
            </span>
          </div>
        </div>

        <div className="mt-3 px-3 py-2 rounded-2xl bg-[#FAF8F5] border border-[#EFECE6] flex items-center justify-between gap-2 text-[13px]">
          {bmiInfo.bmi !== null ? (
            <>
              <div className="min-w-0">
                <span className="font-bold text-[#3A5A3E] tabular-nums">
                  BMI ก่อนท้อง {bmiInfo.bmi.toFixed(1)}
                </span>{' '}
                <span className="text-[#64748B]">กก./ตร.ม.</span>
              </div>
              <span
                className={`text-[12px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                  bmiInfo.category === 'normal'
                    ? 'bg-[#E8EFE9] text-[#3A5A3E]'
                    : bmiInfo.category === 'underweight'
                    ? 'bg-[#DBEAFE] text-[#1D4ED8]'
                    : bmiInfo.category === 'overweight'
                    ? 'bg-[#FEF3C7] text-[#B45309]'
                    : 'bg-[#FFE4E6] text-[#BE123C]'
                }`}
              >
                {bmiInfo.label}
              </span>
            </>
          ) : (
            <>
              <span className="text-[#64748B]">
                เพิ่มน้ำหนักก่อนท้อง &amp; ส่วนสูงเพื่อดูค่า BMI
              </span>
              <button
                type="button"
                onClick={() => onNavigateTab('anc', 'bmi')}
                className="text-[13px] font-bold text-[#3A5A3E] underline underline-offset-2 shrink-0"
              >
                คำนวณ BMI
              </button>
            </>
          )}
        </div>

        {hasCheckedInToday && latestTodayCheckIn && (
          <div className="mt-4 p-3.5 rounded-2xl bg-[#F0F7F1] border border-[#CFE0D0] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#3A5A3E] font-bold text-xs sm:text-sm">
                <CheckCircle2 className="w-4 h-4 text-[#567A5A] shrink-0" />
                <span>วันนี้เช็กอินสุขภาพรายวันแล้ว</span>
              </div>
              <span className="text-[13px] font-bold text-[#3A5A3E] tabular-nums">
                {latestTodayCheckIn.weight} กก.
              </span>
            </div>
            <p className="text-[13px] text-[#4A5568]">
              อาการวันนี้: {latestTodayCheckIn.symptoms.join(', ')}
              {latestTodayCheckIn.fetalKicks > 0 &&
                ` • ลูกดิ้น ${latestTodayCheckIn.fetalKicks} ครั้ง`}
            </p>
            <p className="text-[13px] font-medium text-[#3A5A3E] bg-white/80 px-3 py-2 rounded-xl border border-[#DCE6DD] leading-relaxed">
              💗 {getCheckInEncouragement(latestTodayCheckIn.symptoms, displayName)}
            </p>

            {todaySymptomRecommendations.length > 0 && (
              <div className="pt-2 border-t border-[#DCE6DD] space-y-2">
                <div className="flex items-center gap-1.5 text-[13px] font-bold text-[#3A5A3E]">
                  <BookOpen className="w-3.5 h-3.5 text-[#567A5A] shrink-0" />
                  <span>แนะนำให้อ่านตามอาการวันนี้ ({todaySymptomRecommendations.length} บทความ)</span>
                </div>
                <div className="space-y-1.5">
                  {todaySymptomRecommendations.map(({ article, matchedSymptoms }) => (
                    <button
                      type="button"
                      key={article.id}
                      onClick={() => onOpenArticle(article)}
                      className="w-full min-h-[48px] p-2.5 rounded-xl bg-white border border-[#DCE6DD] hover:border-[#7A9E7E] active:bg-[#FAF8F5] text-left flex items-center gap-2.5 transition-colors"
                    >
                      <span className="text-xl shrink-0" aria-hidden="true">
                        {article.iconEmoji || '📖'}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-bold text-[#2D3748] line-clamp-1">
                          {article.title}
                        </p>
                        <p className="text-[12px] text-[#567A5A] truncate">
                          ตรงกับอาการ: {matchedSymptoms.join(' · ')}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#567A5A] shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowAdditionalCheckin((prev) => !prev)}
              className="w-full min-h-[38px] py-2 rounded-xl bg-white border border-[#DCE6DD] text-[#3A5A3E] text-xs font-bold active:bg-[#F3F6F3]"
            >
              {showAdditionalCheckin
                ? 'ซ่อนแบบฟอร์มบันทึกเพิ่ม'
                : '+ บันทึกเช็กอินเพิ่ม / อัปเดตวันนี้'}
            </button>
          </div>
        )}

        {(!hasCheckedInToday || showAdditionalCheckin) && (
        <form onSubmit={handleSaveCheckin} noValidate className="mt-4 space-y-4">
          {checkinError && (
            <div
              role="alert"
              className="p-2.5 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] text-[#BE123C] text-xs font-bold flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{checkinError}</span>
            </div>
          )}

          <div className="space-y-3">
            <span className="text-xs font-bold text-[#4A5568] block">
              1. วันนี้คุณแม่มีอาการหรือเรื่องที่อยากดูแลอะไรบ้างคะ?
            </span>
            {CHECKIN_SYMPTOM_GROUPS.map((group) => (
              <div key={group.id} className="space-y-1.5">
                <span className="text-[13px] font-semibold text-[#64748B] block">
                  {group.label}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {group.symptoms.map((sym) => {
                    const active = selectedSymptoms.includes(sym);
                    return (
                      <button
                        type="button"
                        key={sym}
                        onClick={() => toggleSymptom(sym)}
                        aria-pressed={active}
                        className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium transition-all active:scale-95 ${
                          active
                            ? 'bg-[#7A9E7E] text-white shadow-xs font-bold'
                            : 'bg-[#FAF8F5] text-[#4A5568] border border-[#E2E8F0]'
                        }`}
                      >
                        {sym}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {liveSymptomRecommendations.length > 0 && (
              <div className="mt-2 p-3 rounded-2xl bg-[#F0F7F1] border border-[#CFE0D0] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#3A5A3E] flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-[#567A5A] shrink-0" />
                    <span>บทความแนะนำตามอาการที่เลือก</span>
                  </span>
                  <span className="text-[13px] font-semibold text-[#567A5A] tabular-nums">
                    {liveSymptomRecommendations.length} เรื่อง
                  </span>
                </div>
                <div className="space-y-1.5">
                  {liveSymptomRecommendations.map(({ article, matchedSymptoms }) => (
                    <button
                      type="button"
                      key={article.id}
                      onClick={() => onOpenArticle(article)}
                      className="w-full min-h-[48px] p-2.5 rounded-xl bg-white border border-[#DCE6DD] hover:border-[#7A9E7E] active:bg-[#FAF8F5] text-left flex items-center gap-2.5 transition-colors"
                    >
                      <span className="text-xl shrink-0" aria-hidden="true">
                        {article.iconEmoji || '📖'}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-bold text-[#2D3748] line-clamp-1">
                          {article.title}
                        </p>
                        <p className="text-[12px] text-[#567A5A] truncate">
                          ตรงกับอาการ: {matchedSymptoms.join(' · ')}
                        </p>
                      </div>
                      <span className="text-[12px] font-bold text-[#3A5A3E] inline-flex items-center gap-0.5 shrink-0">
                        <span>อ่านเลย</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="dash-weight" className="text-xs font-bold text-[#4A5568] block mb-1">
                2. น้ำหนัก (กก.)
              </label>
              <input
                id="dash-weight"
                type="number"
                step="0.1"
                placeholder="เช่น 56.5"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#CBD5E1] text-sm font-bold tabular-nums focus:outline-none focus:border-[#7A9E7E]"
                required
              />
            </div>

            {pregInfo.weeks >= 20 && (
              <div>
                <label htmlFor="dash-kicks" className="text-xs font-bold text-[#4A5568] block mb-1">
                  3. ลูกดิ้น (ครั้ง)
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    id="dash-kicks"
                    type="number"
                    min="0"
                    max="150"
                    placeholder="0"
                    value={fetalKicks}
                    onChange={(e) => setFetalKicks(e.target.value)}
                    className="w-full min-h-[44px] px-2.5 py-2 rounded-xl bg-[#FDF2F8] border border-[#FBCFE8] text-sm font-bold text-[#BE185D] tabular-nums focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="เพิ่มจำนวนลูกดิ้น 1 ครั้ง"
                    onClick={() =>
                      setFetalKicks((prev) => String((parseInt(prev || '0', 10) || 0) + 1))
                    }
                    className="min-w-[44px] min-h-[44px] px-3 py-2 rounded-xl bg-[#FCE7F3] active:bg-[#FBCFE8] text-[#BE185D] text-xs font-extrabold shrink-0"
                  >
                    +1
                  </button>
                </div>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="dash-note" className="sr-only">
              บันทึกเพิ่มเติม
            </label>
            <input
              id="dash-note"
              type="text"
              placeholder="บันทึกเพิ่มเติม เช่น ดื่มน้ำขิงแล้วดีขึ้น..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#CBD5E1] text-xs focus:outline-none focus:border-[#7A9E7E]"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] py-3.5 rounded-2xl bg-[#7A9E7E] active:bg-[#638767] text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>บันทึกเช็กอินสุขภาพวันนี้</span>
          </button>
        </form>
        )}

        {dailyCheckInLogs.length > 0 && (
          <div className="mt-5 pt-4 border-t border-gray-100 space-y-2">
            <h4 className="text-[13px] font-bold text-[#64748B]">ประวัติเช็กอินล่าสุด:</h4>
            {[...dailyCheckInLogs]
              .reverse()
              .slice(0, 2)
              .map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-2xl bg-[#FAF8F5] border border-[#EFECE6] text-xs space-y-1"
                >
                  <div className="flex items-center justify-between font-bold text-[#3A5A3E]">
                    <span>{formatThaiDateFull(log.date)}</span>
                    <span className="tabular-nums">{log.weight} กก.</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {log.symptoms.map((s) => (
                      <span
                        key={s}
                        className="px-2 py-0.5 rounded-md bg-white border border-gray-200 text-[12px]"
                      >
                        {s}
                      </span>
                    ))}
                    {log.fetalKicks > 0 && (
                      <span className="px-2 py-0.5 rounded-md bg-[#FDF2F8] text-[#BE185D] text-[12px] font-bold tabular-nums">
                        ลูกดิ้น {log.fetalKicks} ครั้ง
                      </span>
                    )}
                  </div>
                </div>
              ))}
          </div>
        )}
      </section>

      {/* 6. ติดตามภาวะซีด & ค่าความเข้มข้นเลือด (Hb / Hct) */}
      <AnemiaStatusCard
        healthLogs={healthLogs}
        trimester={pregInfo.trimester}
        weeks={pregInfo.weeks}
        todayKey={todayStr}
        articles={articles}
        onAddHealthLog={onAddHealthLog}
        onOpenArticle={onOpenArticle}
        onOpenAnemiaTab={() => onNavigateTab('knowledge')}
      />

      {/* 7. ความรู้แพทย์แผนไทยแนะนำ (ไว้ด้านล่างสุดของหน้าแรก) */}
      <section className="bg-white rounded-3xl p-5 border border-[#E8EFE9] soft-shadow">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-bold text-[#2D3748] flex items-center gap-1.5">
              <Leaf className="w-4 h-4 text-[#7A9E7E]" />
              ความรู้แพทย์แผนไทยแนะนำ
            </h3>
            <p className="text-[13px] text-[#718096]">
              เหมาะสำหรับไตรมาสที่ {pregInfo.trimester} (เลื่อนซ้าย-ขวาเพื่อดูเพิ่ม)
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('knowledge')}
            className="text-xs font-bold text-[#3A5A3E] flex items-center gap-0.5 shrink-0 py-1 px-2 rounded-lg active:bg-[#F3F6F3]"
          >
            <span>ทั้งหมด</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 snap-x">
          {recommendedArticles.map((art) => (
            <button
              type="button"
              key={art.id}
              onClick={() => onOpenArticle(art)}
              className="min-w-[250px] max-w-[250px] snap-start p-4 rounded-2xl bg-[#FAF8F5] active:bg-[#F0F7F1] border border-[#EFECE6] text-left flex flex-col justify-between transition-colors"
            >
              <div>
                <span className="inline-block text-[12px] font-bold px-2.5 py-0.5 rounded-full bg-white text-[#3A5A3E] border border-[#E8EFE9] mb-2">
                  {art.category === 'food' && '🍲 อาหารเป็นยา'}
                  {art.category === 'herb' && '🌿 สมุนไพร & นวดประคบ'}
                  {art.category === 'trimester' && '🤰 ดูแลตามไตรมาส'}
                  {art.category === 'birthprep' && '🤱 เตรียมคลอด & เต้านม'}
                  {art.category === 'postpartum' && '🍵 หลังคลอด & น้ำนม'}
                  {art.category === 'anemia' && '🩸 เจาะลึกภาวะซีด'}
                </span>
                <h4 className="text-xs font-bold text-[#2D3748] line-clamp-2 mb-1">
                  {art.title}
                </h4>
                <p className="text-[13px] text-[#64748B] line-clamp-2 leading-relaxed">
                  {art.summary}
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-gray-200/60 flex items-center justify-between text-[13px] font-bold text-[#3A5A3E]">
                <span>อ่านเพิ่มเติม</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
