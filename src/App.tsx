import React, { useEffect, useMemo, useState } from 'react';
import {
  Baby,
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  Heart,
  Info,
  Leaf,
  ShieldAlert,
  User,
  X,
} from 'lucide-react';
import {
  DEFAULT_HOSPITAL_BAG,
  DEFAULT_HOSPITAL_NAME,
  DEFAULT_MEDICATIONS,
  KNOWLEDGE_ARTICLES,
  createEmptyUserData,
  createSeedData,
} from './data/knowledgeData';
import type {
  AncAppointment,
  AppTab,
  HealthLog,
  HospitalBagItem,
  InAppNotification,
  KnowledgeArticle,
  MedicationItem,
  MedicationLogs,
  MomProfile,
  NotificationSettings,
} from './types/pregnancy';
import {
  calculateDaysUntil,
  calculatePregnancyDetails,
  evaluateAnemiaStatus,
  getLatestBloodLog,
  getLocalDateKey,
  getLocalTimeHHmm,
  getNextAppointment,
  getTodayMedicationStatus,
  hasDailyCheckInForDate,
  setMedicationTakenTimeForDate,
  toggleMedicationTakenForDate,
} from './utils/pregnancy';
import { MomOnboardingView } from './components/MomOnboardingView';
import { DashboardView } from './components/DashboardView';
import { KnowledgeBaseView } from './components/KnowledgeBaseView';
import { AncTrackerView } from './components/AncTrackerView';
import { BirthPrepView } from './components/BirthPrepView';
import { ProfileView } from './components/ProfileView';
import {
  ArticleDetailModal,
  EmergencyModal,
  FetalDetailModal,
  NotificationsDrawer,
  PdfReportModal,
  QuickSetupModal,
} from './components/Modals';

function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const isAutostart = useMemo(() => {
    try {
      return new URLSearchParams(window.location.search).get('autostart') === '1';
    } catch {
      return false;
    }
  }, []);

  const emptyData = useMemo(() => createEmptyUserData(), []);
  const seed = useMemo(() => createSeedData(), []);

  const [isOnboarded, setIsOnboarded] = useState<boolean>(() => {
    try {
      if (isAutostart) return true;
      return localStorage.getItem('tmc_onboarded') === 'true';
    } catch {
      return false;
    }
  });

  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [showNotificationsDrawer, setShowNotificationsDrawer] = useState(false);
  const [showPdfReportModal, setShowPdfReportModal] = useState(false);
  const [showQuickSetupModal, setShowQuickSetupModal] = useState(false);
  const [showFetalDetailModal, setShowFetalDetailModal] = useState(false);
  const [ancFocusTarget, setAncFocusTarget] = useState<{
    section: 'appointments' | 'bmi' | 'charts';
    nonce: number;
  } | null>(null);
  const [dashboardFocusTarget, setDashboardFocusTarget] = useState<{
    section: 'appointment' | 'medication' | 'checkin' | 'anemia';
    nonce: number;
  } | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<KnowledgeArticle | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [profile, setProfile] = useState<MomProfile>(() => {
    const loaded = loadStoredJson(
      'tmc_profile',
      isAutostart ? seed.profile : emptyData.profile
    );
    return loaded.hospitalName?.trim()
      ? loaded
      : { ...loaded, hospitalName: DEFAULT_HOSPITAL_NAME };
  });
  const [appointments, setAppointments] = useState<AncAppointment[]>(() =>
    loadStoredJson(
      'tmc_appointments',
      isAutostart ? seed.appointments : emptyData.appointments
    )
  );
  const [healthLogs, setHealthLogs] = useState<HealthLog[]>(() =>
    loadStoredJson(
      'tmc_health_logs',
      isAutostart ? seed.healthLogs : emptyData.healthLogs
    )
  );
  const [readArticleIds, setReadArticleIds] = useState<string[]>(() =>
    loadStoredJson('tmc_read_articles', [])
  );
  const [hospitalBag, setHospitalBag] = useState<HospitalBagItem[]>(() =>
    loadStoredJson('tmc_hospital_bag', DEFAULT_HOSPITAL_BAG)
  );
  const [medications, setMedications] = useState<MedicationItem[]>(() =>
    loadStoredJson('tmc_medications', DEFAULT_MEDICATIONS)
  );
  const [medLogs, setMedLogs] = useState<MedicationLogs>(() =>
    loadStoredJson('tmc_med_logs', {})
  );
  const [notifSettings, setNotifSettings] = useState<NotificationSettings>(() => ({
    ancReminder: true,
    weeklyTip: true,
    dailyHealthCheck: true,
    birthPrepAlert: true,
    medReminder: true,
    ...loadStoredJson<Partial<NotificationSettings>>('tmc_notif_settings', {}),
  }));

  useEffect(() => {
    if (!isOnboarded) return;
    localStorage.setItem('tmc_profile', JSON.stringify(profile));
  }, [profile, isOnboarded]);
  useEffect(() => {
    if (!isOnboarded) return;
    localStorage.setItem('tmc_appointments', JSON.stringify(appointments));
  }, [appointments, isOnboarded]);
  useEffect(() => {
    if (!isOnboarded) return;
    localStorage.setItem('tmc_health_logs', JSON.stringify(healthLogs));
  }, [healthLogs, isOnboarded]);
  useEffect(() => {
    if (!isOnboarded) return;
    localStorage.setItem('tmc_read_articles', JSON.stringify(readArticleIds));
  }, [readArticleIds, isOnboarded]);
  useEffect(() => {
    if (!isOnboarded) return;
    localStorage.setItem('tmc_hospital_bag', JSON.stringify(hospitalBag));
  }, [hospitalBag, isOnboarded]);
  useEffect(() => {
    if (!isOnboarded) return;
    localStorage.setItem('tmc_medications', JSON.stringify(medications));
  }, [medications, isOnboarded]);
  useEffect(() => {
    if (!isOnboarded) return;
    localStorage.setItem('tmc_med_logs', JSON.stringify(medLogs));
  }, [medLogs, isOnboarded]);
  useEffect(() => {
    if (!isOnboarded) return;
    localStorage.setItem('tmc_notif_settings', JSON.stringify(notifSettings));
  }, [notifSettings, isOnboarded]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const pregInfo = useMemo(() => {
    return calculatePregnancyDetails(profile.lmpDate, profile.customEdd || null);
  }, [profile.lmpDate, profile.customEdd]);

  const nextAppointment = useMemo(() => {
    return getNextAppointment(appointments);
  }, [appointments]);

  const activeNotifications = useMemo<InAppNotification[]>(() => {
    const list: InAppNotification[] = [];
    const todayStr = getLocalDateKey();

    const latestBlood = getLatestBloodLog(healthLogs);
    const anemia = evaluateAnemiaStatus(
      latestBlood?.hb,
      latestBlood?.hct,
      pregInfo.trimester,
      latestBlood?.date || null
    );
    if (anemia.overallStatus === 'mild' || anemia.overallStatus === 'moderate') {
      const valueSummary = [
        anemia.hb !== null ? `Hb ${anemia.hb.toFixed(1)} g/dL` : null,
        anemia.hct !== null ? `Hct ${anemia.hct.toFixed(1)}%` : null,
      ]
        .filter(Boolean)
        .join(' / ');
      list.push({
        id: 'n-anemia',
        type: 'anemia',
        title:
          anemia.overallStatus === 'moderate'
            ? 'พบค่าเลือดซีดระดับปานกลาง ควรปรึกษาแพทย์'
            : 'เฝ้าระวังภาวะซีดระหว่างตั้งครรภ์',
        desc: `${valueSummary} — แนะนำรับประทานยาธาตุเหล็กสม่ำเสมอ เว้นนม/ชา 2 ชม. และเพิ่มอาหารบำรุงเลือด`,
        badgeText: 'เฝ้าระวังภาวะซีด',
        priority: anemia.overallStatus === 'moderate' ? 'pink' : 'amber',
      });
    }

    if (notifSettings.medReminder) {
      const medStatus = getTodayMedicationStatus(medications, medLogs, todayStr);
      if (medStatus.untakenMeds.length > 0) {
        list.push({
          id: 'n-med',
          type: 'medication',
          title: `เตือนรับประทานยาบำรุงครรภ์วันนี้ (${medStatus.untakenMeds.length} รายการ)`,
          desc: `รอรับประทาน: ${medStatus.untakenMeds
            .map((m) => `${m.name} (${m.time} น.)`)
            .join(', ')}`,
          badgeText: 'แจ้งเตือนกินยา',
          priority: 'amber',
        });
      }
    }

    if (notifSettings.ancReminder && nextAppointment) {
      const diff = calculateDaysUntil(nextAppointment.date);
      list.push({
        id: 'n-anc',
        type: 'appointment',
        title: diff === 0 ? 'วันนี้มีนัดฝากครรภ์ค่ะคุณแม่' : `อีก ${diff} วัน ถึงวันนัดฝากครรภ์`,
        desc: `${nextAppointment.title} เวลา ${nextAppointment.time} น.`,
        badgeText: 'นัดฝากครรภ์',
        priority: 'amber',
      });
    }
    if (notifSettings.dailyHealthCheck) {
      const hasLoggedToday = hasDailyCheckInForDate(healthLogs, todayStr);
      if (!hasLoggedToday) {
        list.push({
          id: 'n-health',
          type: 'health',
          title: 'อย่าลืมเช็กอินสุขภาพวันนี้นะคะคุณแม่',
          desc:
            pregInfo.weeks >= 20
              ? 'บันทึกอาการ น้ำหนักตัว และจำนวนลูกดิ้นประจำวัน'
              : 'บันทึกอาการและน้ำหนักตัวเพื่อติดตามสุขภาพอย่างต่อเนื่อง',
          badgeText: 'บันทึกสุขภาพ',
          priority: 'pink',
        });
      }
    }
    if (notifSettings.birthPrepAlert && pregInfo.trimester === 3) {
      const uncheckedCount = hospitalBag.filter((i) => !i.checked).length;
      if (uncheckedCount > 0) {
        list.push({
          id: 'n-bag',
          type: 'prep',
          title: 'เข้าสู่ไตรมาส 3 แล้ว เตรียมกระเป๋าคลอดกันค่ะ',
          desc: `ยังมีรายการเตรียมของไปโรงพยาบาลอีก ${uncheckedCount} รายการ`,
          badgeText: 'เตรียมพร้อมคลอด',
          priority: 'amber',
        });
      }
    }
    if (notifSettings.weeklyTip) {
      list.push({
        id: 'n-tip',
        type: 'tip',
        title: `ความรู้ประจำสัปดาห์ที่ ${pregInfo.weeks}`,
        desc: 'อ่านคำแนะนำอาหารเป็นยาและสมุนไพรไทยที่เหมาะกับช่วงอายุครรภ์นี้',
        badgeText: 'ความรู้ประจำสัปดาห์',
        priority: 'sage',
      });
    }
    return list;
  }, [
    notifSettings,
    medications,
    medLogs,
    nextAppointment,
    healthLogs,
    pregInfo,
    hospitalBag,
  ]);

  const handleCompleteOnboarding = (momData: {
    name: string;
    lmpDate: string;
    customEdd: string;
    prePregnancyWeight: number;
    height: number;
    hospitalName: string;
    hospitalPhone: string;
  }) => {
    const wasDemo = localStorage.getItem('tmc_demo') === 'true';
    const baseProfile = wasDemo ? createEmptyUserData().profile : profile;
    const updatedProfile: MomProfile = {
      ...baseProfile,
      name: momData.name,
      lmpDate: momData.lmpDate,
      customEdd: momData.customEdd,
      prePregnancyWeight: momData.prePregnancyWeight,
      height: momData.height,
      hospitalName: momData.hospitalName,
      hospitalPhone: momData.hospitalPhone,
    };
    if (wasDemo) {
      setAppointments([]);
      setHealthLogs([]);
      setMedLogs({});
      setHospitalBag(DEFAULT_HOSPITAL_BAG.map((i) => ({ ...i, checked: false })));
      localStorage.setItem('tmc_appointments', JSON.stringify([]));
      localStorage.setItem('tmc_health_logs', JSON.stringify([]));
      localStorage.setItem('tmc_med_logs', JSON.stringify({}));
      localStorage.removeItem('tmc_demo');
    }
    setProfile(updatedProfile);
    localStorage.setItem('tmc_profile', JSON.stringify(updatedProfile));
    localStorage.setItem('tmc_onboarded', 'true');
    setIsOnboarded(true);
    setActiveTab('dashboard');
    showToast(`ยินดีต้อนรับ ${momData.name} เข้าสู่ MISSION MOM ค่ะ!`);
  };

  const handleUseSampleData = () => {
    const freshSeed = createSeedData();
    localStorage.setItem('tmc_demo', 'true');
    setProfile(freshSeed.profile);
    setAppointments(freshSeed.appointments);
    setHealthLogs(freshSeed.healthLogs);
    setHospitalBag(DEFAULT_HOSPITAL_BAG);
    localStorage.setItem('tmc_onboarded', 'true');
    setIsOnboarded(true);
    setActiveTab('dashboard');
    showToast(`เข้าสู่ระบบด้วยข้อมูลตัวอย่าง (${freshSeed.profile.name}) แล้วค่ะ!`);
  };

  const handleOpenArticle = (article: KnowledgeArticle) => {
    setSelectedArticle(article);
    if (!readArticleIds.includes(article.id)) {
      setReadArticleIds((prev) => [...prev, article.id]);
    }
  };

  const handleNavigateTab = (
    tab: AppTab,
    ancSection?: 'appointments' | 'bmi' | 'charts',
    dashboardSection?: 'appointment' | 'medication' | 'checkin' | 'anemia'
  ) => {
    setActiveTab(tab);
    if (tab === 'anc' && ancSection) {
      setAncFocusTarget({ section: ancSection, nonce: Date.now() });
      setDashboardFocusTarget(null);
    } else if (tab === 'dashboard' && dashboardSection) {
      setDashboardFocusTarget({ section: dashboardSection, nonce: Date.now() });
      setAncFocusTarget(null);
    } else {
      setAncFocusTarget(null);
      setDashboardFocusTarget(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAddHealthLog = (log: HealthLog) => {
    setHealthLogs((prev) => [...prev, log]);
    showToast('บันทึกข้อมูลสุขภาพเรียบร้อยแล้วค่ะคุณแม่');
  };

  const handleSaveAppointment = (appt: AncAppointment, isEdit: boolean) => {
    if (isEdit) {
      setAppointments((prev) => prev.map((a) => (a.id === appt.id ? appt : a)));
      showToast('แก้ไขวันนัดฝากครรภ์เรียบร้อยแล้ว');
    } else {
      setAppointments((prev) => [...prev, appt]);
      showToast('เพิ่มนัดฝากครรภ์ใหม่เรียบร้อยแล้ว');
    }
  };

  const handleToggleApptComplete = (id: string) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, completed: !a.completed } : a))
    );
  };

  const handleDeleteAppointment = (id: string) => {
    setAppointments((prev) => prev.filter((a) => a.id !== id));
    showToast('ลบนัดหมายเรียบร้อยแล้ว');
  };

  const handleToggleBagItem = (id: string) => {
    setHospitalBag((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );
  };

  const handleAddBagItem = (item: HospitalBagItem) => {
    setHospitalBag((prev) => [...prev, item]);
    showToast('เพิ่มรายการลงกระเป๋าคลอดแล้ว');
  };

  const handleToggleNotif = (key: keyof NotificationSettings) => {
    setNotifSettings((prev) => ({ ...prev, [key]: !prev[key] }));
    showToast('อัปเดตการตั้งค่าการแจ้งเตือนแล้ว');
  };

  const handleToggleMedicationTaken = (medId: string) => {
    const todayKey = getLocalDateKey();
    const nowTime = getLocalTimeHHmm();
    const targetMed = medications.find((m) => m.id === medId);
    const wasTaken = getTodayMedicationStatus(medications, medLogs, todayKey).takenIds.includes(medId);
    setMedLogs((prev) => toggleMedicationTakenForDate(prev, todayKey, medId, nowTime));
    if (targetMed) {
      showToast(
        wasTaken
          ? `ยกเลิกเช็กอินกินยา ${targetMed.name} แล้ว`
          : `เช็กอินกินยา ${targetMed.name} ตอน ${nowTime} น. แล้วค่ะ`
      );
    }
  };

  const handleUpdateMedicationTakenTime = (medId: string, timeStr: string) => {
    const todayKey = getLocalDateKey();
    const targetMed = medications.find((m) => m.id === medId);
    setMedLogs((prev) => setMedicationTakenTimeForDate(prev, todayKey, medId, timeStr));
    if (targetMed) {
      showToast(`อัปเดตเวลากินยา ${targetMed.name} เป็น ${timeStr} น. แล้วค่ะ`);
    }
  };

  const handleUpdateMedication = (updated: MedicationItem) => {
    setMedications((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
    showToast(`อัปเดตรายการยา ${updated.name} เรียบร้อยแล้ว`);
  };

  const handleAddMedication = (newMed: MedicationItem) => {
    setMedications((prev) => [...prev, newMed]);
    showToast(`เพิ่ม ${newMed.name} ในรายการแจ้งเตือนแล้ว`);
  };

  const handleDeleteMedication = (id: string) => {
    setMedications((prev) => prev.filter((m) => m.id !== id));
    showToast('ลบรายการยาเรียบร้อยแล้ว');
  };

  const handleResetAllData = () => {
    const freshEmpty = createEmptyUserData();
    localStorage.removeItem('tmc_onboarded');
    localStorage.removeItem('tmc_demo');
    localStorage.removeItem('tmc_profile');
    localStorage.removeItem('tmc_appointments');
    localStorage.removeItem('tmc_health_logs');
    localStorage.removeItem('tmc_read_articles');
    localStorage.removeItem('tmc_hospital_bag');
    localStorage.removeItem('tmc_medications');
    localStorage.removeItem('tmc_med_logs');
    localStorage.removeItem('tmc_notif_settings');
    setProfile(freshEmpty.profile);
    setAppointments(freshEmpty.appointments);
    setHealthLogs(freshEmpty.healthLogs);
    setReadArticleIds([]);
    setHospitalBag(DEFAULT_HOSPITAL_BAG);
    setMedications(DEFAULT_MEDICATIONS);
    setMedLogs({});
    setNotifSettings({
      ancReminder: true,
      weeklyTip: true,
      dailyHealthCheck: true,
      birthPrepAlert: true,
      medReminder: true,
    });
    setActiveTab('dashboard');
    setIsOnboarded(false);
    showToast('ลบข้อมูลส่วนตัวเดิมและรีเซ็ตแอปเรียบร้อยแล้ว');
  };

  const navItems: {
    id: AppTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'dashboard', label: 'หน้าหลัก', icon: Heart },
    { id: 'knowledge', label: 'คลังความรู้', icon: BookOpen },
    { id: 'anc', label: 'ฝากครรภ์', icon: Calendar },
    { id: 'birthprep', label: 'เตรียมคลอด', icon: Baby },
    { id: 'profile', label: 'คุณแม่', icon: User },
  ];

  return (
    <div className="min-h-screen bg-[#E9EFEA] sm:py-6 flex justify-center items-start text-[#2D3748] selection:bg-[#7A9E7E] selection:text-white">
      {/* กรอบแอปมือถือ (Mobile App Phone Shell เหมือนไฟล์ต้นฉบับของผู้ใช้) */}
      <div className="w-full max-w-[440px] min-h-screen sm:min-h-[860px] bg-[#FAF8F5] sm:rounded-[42px] sm:border-[8px] sm:border-white sm:shadow-2xl relative flex flex-col overflow-clip">
        {/* Toast Notification */}
        {toastMessage && (
          <div
            role="status"
            className="fixed top-20 left-3 right-3 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 z-[60] sm:w-[390px] bg-[#3A5A3E] text-white px-4 py-3 rounded-2xl shadow-2xl border border-white/15 flex items-center gap-3"
          >
            <div className="w-7 h-7 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4 text-[#A7F3D0]" />
            </div>
            <span className="text-xs sm:text-sm font-medium leading-snug flex-1 break-words">
              {toastMessage}
            </span>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              aria-label="ปิดข้อความแจ้งเตือน"
              className="p-1 text-white/70 hover:text-white shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {!isOnboarded ? (
          <MomOnboardingView
            onComplete={handleCompleteOnboarding}
            onUseSampleData={handleUseSampleData}
          />
        ) : (
          <>
            {/* Top Bar */}
            <header className="sticky top-0 z-30 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E8EFE9] px-3.5 sm:px-4 h-16 flex items-center justify-between gap-2 sm:rounded-t-[34px]">
              <button
                type="button"
                onClick={() => setActiveTab('dashboard')}
                className="flex items-center gap-2 text-left active:opacity-80 min-w-0"
              >
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#7A9E7E] to-[#567A5A] flex items-center justify-center text-white shadow-sm shrink-0">
                  <Leaf className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h1 className="text-[15px] sm:text-base font-bold text-[#3A5A3E] leading-tight tracking-tight whitespace-nowrap">
                    MISSION MOM
                  </h1>
                  <p className="text-[11.5px] sm:text-xs text-[#718096] font-medium whitespace-nowrap">
                    ภารกิจคุณแม่ ภูมิปัญญาไทย
                  </p>
                </div>
              </button>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowEmergencyModal(true)}
                  className="flex items-center gap-1 bg-[#FFF1F2] active:bg-[#FFE4E6] text-[#E11D48] border border-[#FECDD3] px-2.5 py-2 rounded-2xl text-[12px] sm:text-[13px] font-bold transition-all shadow-xs whitespace-nowrap shrink-0"
                  title="เช็กอาการผิดปกติที่ควรไปโรงพยาบาลทันที"
                >
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>สัญญาณอันตราย</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowNotificationsDrawer(true)}
                  aria-label={`เปิดการแจ้งเตือน (${activeNotifications.length} รายการ)`}
                  className="relative p-2.5 rounded-2xl bg-white border border-[#E8EFE9] active:bg-[#F3F6F3] text-[#3A5A3E] transition-colors shadow-xs shrink-0"
                >
                  <Bell className="w-5 h-5" />
                  {activeNotifications.length > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F59E0B] text-white text-[11px] font-bold flex items-center justify-center shadow-xs tabular-nums">
                      {activeNotifications.length}
                    </span>
                  )}
                </button>
              </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 px-4 pt-4 pb-20 sm:pb-6 space-y-5">
              {activeTab === 'dashboard' && (
                <DashboardView
                  profile={profile}
                  pregInfo={pregInfo}
                  nextAppointment={nextAppointment}
                  healthLogs={healthLogs}
                  onAddHealthLog={handleAddHealthLog}
                  medications={medications}
                  medLogs={medLogs}
                  medReminderEnabled={notifSettings.medReminder}
                  onToggleMedicationTaken={handleToggleMedicationTaken}
                  onUpdateMedicationTakenTime={handleUpdateMedicationTakenTime}
                  onUpdateMedication={handleUpdateMedication}
                  onAddMedication={handleAddMedication}
                  onDeleteMedication={handleDeleteMedication}
                  articles={KNOWLEDGE_ARTICLES}
                  onOpenArticle={handleOpenArticle}
                  onNavigateTab={handleNavigateTab}
                  onOpenQuickSetup={() => setShowQuickSetupModal(true)}
                  onOpenFetalDetail={() => setShowFetalDetailModal(true)}
                  focusTarget={dashboardFocusTarget}
                />
              )}

              {activeTab === 'knowledge' && (
                <KnowledgeBaseView
                  articles={KNOWLEDGE_ARTICLES}
                  pregInfo={pregInfo}
                  readArticleIds={readArticleIds}
                  onOpenArticle={handleOpenArticle}
                />
              )}

              {activeTab === 'anc' && (
                <AncTrackerView
                  profile={profile}
                  onUpdateProfile={setProfile}
                  pregInfo={pregInfo}
                  appointments={appointments}
                  onSaveAppointment={handleSaveAppointment}
                  onToggleApptComplete={handleToggleApptComplete}
                  onDeleteAppointment={handleDeleteAppointment}
                  healthLogs={healthLogs}
                  onAddHealthLog={handleAddHealthLog}
                  onOpenPdfReport={() => setShowPdfReportModal(true)}
                  onShowToast={showToast}
                  focusTarget={ancFocusTarget}
                />
              )}

              {activeTab === 'birthprep' && (
                <BirthPrepView
                  pregInfo={pregInfo}
                  profile={profile}
                  onUpdateProfile={setProfile}
                  hospitalBag={hospitalBag}
                  onToggleBagItem={handleToggleBagItem}
                  onAddBagItem={handleAddBagItem}
                  onOpenEmergencyModal={() => setShowEmergencyModal(true)}
                />
              )}

              {activeTab === 'profile' && (
                <ProfileView
                  profile={profile}
                  onUpdateProfile={setProfile}
                  pregInfo={pregInfo}
                  appointments={appointments}
                  healthLogs={healthLogs}
                  notifSettings={notifSettings}
                  onToggleNotif={handleToggleNotif}
                  onResetAllData={handleResetAllData}
                  onReopenOnboarding={() => {
                    localStorage.removeItem('tmc_onboarded');
                    setIsOnboarded(false);
                  }}
                  onOpenPdfReport={() => setShowPdfReportModal(true)}
                  onShowToast={showToast}
                />
              )}

              {/* Medical Safety Disclaimer Footer */}
              <footer className="mt-4 bg-white rounded-3xl p-4 border border-[#E8EFE9] soft-shadow">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-[#FEF3C7] text-[#D97706] shrink-0 mt-0.5">
                    <Info className="w-4 h-4" />
                  </div>
                  <div className="text-[13px] text-[#4A5568] leading-relaxed">
                    <p className="font-bold text-[#2D3748] mb-0.5">
                      คำแนะนำด้านความปลอดภัยทางการแพทย์
                    </p>
                    <p>
                      <strong>MISSION MOM</strong> เป็นเครื่องมือให้ความรู้ด้านการดูแลสุขภาพด้วยศาสตร์การแพทย์แผนไทยประยุกต์{' '}
                      <strong>ไม่ใช่เครื่องมือวินิจฉัยหรือรักษาโรคแทนแพทย์</strong> ห้ามหยุดยาจากโรงพยาบาลเอง และหากมีอาการผิดปกติควรพบแพทย์ทันที
                    </p>
                  </div>
                </div>
              </footer>
            </main>

            {/* Bottom 5-Tab Navigation Bar */}
            <nav
              aria-label="เมนูหลัก"
              className="fixed sm:sticky bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E8EFE9] px-2 py-2 flex justify-around items-center shadow-[0_-4px_20px_rgba(0,0,0,0.04)] sm:rounded-b-[34px]"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => handleNavigateTab(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex flex-col items-center justify-center py-1.5 px-1.5 rounded-2xl min-w-[60px] transition-all active:scale-95 ${
                      isActive ? 'text-[#3A5A3E] bg-[#F0F7F1]' : 'text-[#718096]'
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 mb-0.5 ${
                        isActive ? 'text-[#7A9E7E] stroke-[2.5]' : ''
                      }`}
                    />
                    <span
                      className={`text-[12px] whitespace-nowrap ${
                        isActive ? 'font-bold' : 'font-medium'
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Modals & Drawers */}
            {showEmergencyModal && (
              <EmergencyModal
                profile={profile}
                onClose={() => setShowEmergencyModal(false)}
              />
            )}

            {selectedArticle && (
              <ArticleDetailModal
                article={selectedArticle}
                onClose={() => setSelectedArticle(null)}
              />
            )}

            {showNotificationsDrawer && (
              <NotificationsDrawer
                notifications={activeNotifications}
                onSelectNotification={(n) => {
                  setShowNotificationsDrawer(false);
                  if (n.type === 'medication') {
                    handleNavigateTab('dashboard', undefined, 'medication');
                  } else if (n.type === 'health') {
                    handleNavigateTab('dashboard', undefined, 'checkin');
                  } else if (n.type === 'anemia') {
                    handleNavigateTab('dashboard', undefined, 'anemia');
                  } else if (n.type === 'appointment') {
                    handleNavigateTab('dashboard', undefined, 'appointment');
                  } else if (n.type === 'prep') {
                    handleNavigateTab('birthprep');
                  } else if (n.type === 'tip') {
                    handleNavigateTab('knowledge');
                  }
                }}
                onGoToSettings={() => {
                  setShowNotificationsDrawer(false);
                  setActiveTab('profile');
                }}
                onClose={() => setShowNotificationsDrawer(false)}
              />
            )}

            {showQuickSetupModal && (
              <QuickSetupModal
                profile={profile}
                onSave={(next) => {
                  setProfile(next);
                  setShowQuickSetupModal(false);
                  showToast(`อัปเดตข้อมูลของ ${next.name} เรียบร้อยแล้ว`);
                }}
                onClose={() => setShowQuickSetupModal(false)}
              />
            )}

            {showPdfReportModal && (
              <PdfReportModal
                profile={profile}
                pregInfo={pregInfo}
                appointments={appointments}
                healthLogs={healthLogs}
                onClose={() => setShowPdfReportModal(false)}
              />
            )}

            {showFetalDetailModal && (
              <FetalDetailModal
                pregInfo={pregInfo}
                onClose={() => setShowFetalDetailModal(false)}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
