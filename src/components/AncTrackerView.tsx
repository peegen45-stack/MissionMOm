import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Circle,
  Edit2,
  FileText,
  MapPin,
  Plus,
  Printer,
  Scale,
  Trash2,
} from 'lucide-react';
import type {
  AncAppointment,
  HealthLog,
  MomProfile,
  PregnancyDetails,
} from '../types/pregnancy';
import {
  calculatePregnancyBmi,
  formatThaiDate,
  formatThaiDateFull,
  isHighBloodPressure,
} from '../utils/pregnancy';
import { BloodPressureChart, WeightTrendChart } from './HealthCharts';
import { DEFAULT_HOSPITAL_NAME } from '../data/knowledgeData';

interface AncTrackerViewProps {
  profile: MomProfile;
  onUpdateProfile: (next: MomProfile) => void;
  pregInfo: PregnancyDetails;
  appointments: AncAppointment[];
  onSaveAppointment: (appt: AncAppointment, isEdit: boolean) => void;
  onToggleApptComplete: (id: string) => void;
  onDeleteAppointment: (id: string) => void;
  healthLogs: HealthLog[];
  onAddHealthLog: (log: HealthLog) => void;
  onOpenPdfReport: () => void;
  onShowToast: (msg: string) => void;
  focusTarget?: {
    section: 'appointments' | 'bmi' | 'charts';
    nonce: number;
  } | null;
}

export function AncTrackerView({
  profile,
  onUpdateProfile,
  pregInfo,
  appointments,
  onSaveAppointment,
  onToggleApptComplete,
  onDeleteAppointment,
  healthLogs,
  onAddHealthLog,
  onOpenPdfReport,
  onShowToast,
  focusTarget,
}: AncTrackerViewProps) {
  const [lmpInput, setLmpInput] = useState(profile.lmpDate);
  const [customEddInput, setCustomEddInput] = useState(profile.customEdd || '');
  const [dateError, setDateError] = useState('');

  const DEFAULT_APPT_TITLE = 'ตรวจครรภ์ตามนัด';

  const [showApptForm, setShowApptForm] = useState(false);
  const [editingApptId, setEditingApptId] = useState<string | null>(null);
  const [apptError, setApptError] = useState('');
  const [apptForm, setApptForm] = useState({
    date: '',
    time: '',
    location: profile.hospitalName || DEFAULT_HOSPITAL_NAME,
    title: DEFAULT_APPT_TITLE,
    notes: '',
  });

  const [bpSys, setBpSys] = useState('');
  const [bpDia, setBpDia] = useState('');
  const [ancWeight, setAncWeight] = useState('');
  const [hbInput, setHbInput] = useState('');
  const [hctInput, setHctInput] = useState('');
  const [ancNote, setAncNote] = useState('');
  const [checkupError, setCheckupError] = useState('');

  const [showBmiEditor, setShowBmiEditor] = useState(false);
  const [bmiWeightInput, setBmiWeightInput] = useState(
    profile.prePregnancyWeight > 0 ? String(profile.prePregnancyWeight) : ''
  );
  const [bmiHeightInput, setBmiHeightInput] = useState(
    profile.height > 0 ? String(profile.height) : ''
  );
  const [bmiError, setBmiError] = useState('');

  useEffect(() => {
    if (!focusTarget) return;
    if (focusTarget.section === 'bmi') {
      setShowBmiEditor(true);
    }
    if (focusTarget.section === 'appointments' && appointments.length === 0) {
      setEditingApptId(null);
      setApptForm((prev) => ({
        ...prev,
        location: prev.location || profile.hospitalName || DEFAULT_HOSPITAL_NAME,
        title: prev.title || DEFAULT_APPT_TITLE,
      }));
      setShowApptForm(true);
    }
    const targetId =
      focusTarget.section === 'appointments'
        ? 'anc-appointments-section'
        : focusTarget.section === 'bmi'
        ? 'anc-bmi-section'
        : 'anc-charts-section';
    const timer = window.setTimeout(() => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [focusTarget, appointments.length]);

  const handleUpdateDates = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lmpInput && !customEddInput) {
      setDateError('กรุณาระบุวันแรกของประจำเดือนครั้งสุดท้าย หรือวันกำหนดคลอด');
      return;
    }
    setDateError('');
    onUpdateProfile({
      ...profile,
      lmpDate: lmpInput,
      customEdd: customEddInput,
    });
    onShowToast('อัปเดตอายุครรภ์และวันกำหนดคลอดเรียบร้อยแล้ว');
  };

  const handleSaveAppointmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apptForm.date || !apptForm.title.trim()) {
      setApptError('กรุณาระบุวันที่นัดและหัวข้อการตรวจให้ครบถ้วน');
      return;
    }
    setApptError('');

    const existing = appointments.find((a) => a.id === editingApptId);
    const payload: AncAppointment = {
      id: editingApptId || `apt-${Date.now()}`,
      date: apptForm.date,
      time: apptForm.time || '-',
      location: apptForm.location.trim() || profile.hospitalName || DEFAULT_HOSPITAL_NAME,
      title: apptForm.title.trim(),
      notes: apptForm.notes.trim(),
      completed: existing ? existing.completed : false,
    };

    onSaveAppointment(payload, Boolean(editingApptId));
    setShowApptForm(false);
    setEditingApptId(null);
    setApptForm({
      date: '',
      time: '',
      location: profile.hospitalName || DEFAULT_HOSPITAL_NAME,
      title: DEFAULT_APPT_TITLE,
      notes: '',
    });
  };

  const handleEditAppt = (apt: AncAppointment) => {
    setEditingApptId(apt.id);
    setApptError('');
    setApptForm({
      date: apt.date,
      time: apt.time,
      location: apt.location,
      title: apt.title,
      notes: apt.notes || '',
    });
    setShowApptForm(true);
  };

  const handleSaveHospitalCheckup = (e: React.FormEvent) => {
    e.preventDefault();
    const w = parseFloat(ancWeight);
    const sys = parseInt(bpSys, 10);
    const dia = parseInt(bpDia, 10);

    if (Number.isNaN(w) || w < 30 || w > 180) {
      setCheckupError('กรุณาระบุน้ำหนักให้ถูกต้อง (30–180 กก.)');
      return;
    }
    if (Number.isNaN(sys) || sys < 60 || sys > 250 || Number.isNaN(dia) || dia < 40 || dia > 150) {
      setCheckupError('กรุณาระบุค่าความดันโลหิตตัวบนและตัวล่างให้ถูกต้อง');
      return;
    }

    setCheckupError('');
    const newLog: HealthLog = {
      id: `log-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      weekLabel: `${pregInfo.weeks} สัปดาห์`,
      weight: Number(w.toFixed(1)),
      bpSys: sys,
      bpDia: dia,
      fetalKicks: 0,
      hb: hbInput.trim() || undefined,
      hct: hctInput.trim() || undefined,
      symptoms: ['ตรวจครรภ์โรงพยาบาล'],
      note: ancNote.trim() || 'บันทึกผลตรวจจากสมุดสีชมพู',
    };

    onAddHealthLog(newLog);
    setAncWeight('');
    setBpSys('');
    setBpDia('');
    setHbInput('');
    setHctInput('');
    setAncNote('');
  };

  const weightLogs = healthLogs.filter((l) => l.weight > 0);
  const latestWeight =
    weightLogs.length > 0
      ? weightLogs[weightLogs.length - 1].weight
      : profile.prePregnancyWeight;
  const currentRecordedWeight =
    weightLogs.length > 0 ? weightLogs[weightLogs.length - 1].weight : null;
  const bmiInfo = calculatePregnancyBmi(
    profile.prePregnancyWeight,
    profile.height,
    currentRecordedWeight
  );

  const handleSaveBmiProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedW = parseFloat(bmiWeightInput);
    const parsedH = parseFloat(bmiHeightInput);
    if (Number.isNaN(parsedW) || parsedW < 30 || parsedW > 180) {
      setBmiError('กรุณาระบุน้ำหนักก่อนตั้งครรภ์ระหว่าง 30–180 กก.');
      return;
    }
    if (Number.isNaN(parsedH) || parsedH < 100 || parsedH > 220) {
      setBmiError('กรุณาระบุส่วนสูงระหว่าง 100–220 ซม.');
      return;
    }
    setBmiError('');
    onUpdateProfile({
      ...profile,
      prePregnancyWeight: Number(parsedW.toFixed(1)),
      height: Math.round(parsedH),
    });
    setShowBmiEditor(false);
    onShowToast('บันทึกข้อมูลสำหรับคำนวณ BMI เรียบร้อยแล้ว');
  };

  const isPreviewBpHigh = isHighBloodPressure(
    bpSys ? parseInt(bpSys, 10) : null,
    bpDia ? parseInt(bpDia, 10) : null
  );

  return (
    <div className="space-y-4">
      {/* 1. คำนวณอายุครรภ์และวันกำหนดคลอด + PDF */}
      <section className="bg-white rounded-3xl p-5 border border-[#E8EFE9] soft-shadow space-y-4 overflow-hidden">
        <h2 className="text-base font-bold text-[#2D3748] flex items-center gap-2">
          <Calendar className="w-5 h-5 text-[#7A9E7E]" />
          <span>คำนวณอายุครรภ์และวันกำหนดคลอด</span>
        </h2>

        <div className="bg-[#F3F6F3] rounded-2xl p-4 border border-[#DCE6DD] space-y-1.5 text-xs">
          <div className="flex justify-between">
            <span className="text-[#64748B]">อายุครรภ์ปัจจุบัน:</span>
            <span className="font-bold text-[#3A5A3E] tabular-nums">
              {pregInfo.weeks} สัปดาห์ {pregInfo.days} วัน
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#64748B]">ไตรมาสปัจจุบัน:</span>
            <span className="font-bold text-[#BE185D]">ไตรมาสที่ {pregInfo.trimester}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#64748B]">วันกำหนดคลอด (EDC):</span>
            <span className="font-bold text-[#2D3748] tabular-nums">
              {formatThaiDate(pregInfo.eddDate)}
            </span>
          </div>
        </div>

        <form onSubmit={handleUpdateDates} noValidate className="space-y-3">
          {dateError && (
            <div role="alert" className="p-2.5 rounded-xl bg-[#FFF1F2] text-[#BE123C] text-xs font-bold">
              {dateError}
            </div>
          )}

          <div className="min-w-0">
            <label htmlFor="anc-lmp" className="text-xs font-bold text-[#4A5568] block mb-1">
              วันแรกของประจำเดือนครั้งสุดท้าย (LMP)
            </label>
            <input
              id="anc-lmp"
              type="date"
              value={lmpInput}
              onChange={(e) => {
                setLmpInput(e.target.value);
                setCustomEddInput('');
              }}
              className="block w-full min-w-0 max-w-full box-border appearance-none min-h-[42px] px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#CBD5E1] text-xs"
              required
            />
          </div>

          <div className="min-w-0">
            <label htmlFor="anc-edd" className="text-xs font-bold text-[#4A5568] block mb-1">
              วันกำหนดคลอดตามแพทย์แจ้ง (แก้ไขได้)
            </label>
            <input
              id="anc-edd"
              type="date"
              value={customEddInput || pregInfo.eddDate.toISOString().split('T')[0]}
              onChange={(e) => setCustomEddInput(e.target.value)}
              className="block w-full min-w-0 max-w-full box-border appearance-none min-h-[42px] px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#CBD5E1] text-xs"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[44px] py-3 rounded-2xl bg-[#7A9E7E] active:bg-[#638767] text-white text-xs font-bold transition-colors"
          >
            คำนวณและบันทึกข้อมูลครรภ์
          </button>
        </form>

        <button
          type="button"
          onClick={onOpenPdfReport}
          className="w-full min-h-[44px] py-3 rounded-2xl bg-[#F3F6F3] active:bg-[#E8EFE9] text-[#3A5A3E] border border-[#DCE6DD] text-xs font-bold flex items-center justify-center gap-2 transition-colors"
        >
          <Printer className="w-4 h-4" />
          <span>สร้างรายงานสรุปฝากครรภ์ (PDF)</span>
        </button>
      </section>

      {/* 2. ตารางนัดฝากครรภ์ */}
      <section
        id="anc-appointments-section"
        className="scroll-mt-20 bg-white rounded-3xl p-5 border border-[#E8EFE9] soft-shadow"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-[#2D3748]">ตารางนัดฝากครรภ์</h3>
            <p className="text-[13px] text-[#718096]">จัดการวันนัดและเช็กวันตรวจที่ไปมาแล้ว</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingApptId(null);
              setApptError('');
              setApptForm({
                date: '',
                time: '',
                location: profile.hospitalName || DEFAULT_HOSPITAL_NAME,
                title: DEFAULT_APPT_TITLE,
                notes: '',
              });
              setShowApptForm(!showApptForm);
            }}
            className="min-h-[38px] px-3.5 py-2 rounded-xl bg-[#7A9E7E] text-white text-xs font-bold flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            <span>เพิ่มนัด</span>
          </button>
        </div>

        {showApptForm && (
          <form
            onSubmit={handleSaveAppointmentSubmit}
            noValidate
            className="mb-4 p-4 rounded-2xl bg-[#FAF8F5] border border-[#DCE6DD] space-y-3"
          >
            <h4 className="text-xs font-bold text-[#3A5A3E]">
              {editingApptId ? 'แก้ไขวันนัดฝากครรภ์' : 'เพิ่มนัดฝากครรภ์ใหม่'}
            </h4>

            {apptError && (
              <div role="alert" className="p-2.5 rounded-xl bg-[#FFF1F2] text-[#BE123C] text-xs font-bold">
                {apptError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5 min-w-0">
              <div className="min-w-0">
                <label htmlFor="appt-date" className="text-[13px] font-semibold text-[#4A5568] block mb-1">
                  วันที่นัด *
                </label>
                <input
                  id="appt-date"
                  type="date"
                  value={apptForm.date}
                  onChange={(e) => setApptForm({ ...apptForm, date: e.target.value })}
                  className="block w-full min-w-0 max-w-full box-border appearance-none min-h-[40px] px-2.5 py-1.5 rounded-xl bg-white border border-gray-300 text-xs"
                  required
                />
              </div>
              <div className="min-w-0">
                <label htmlFor="appt-time" className="text-[13px] font-semibold text-[#4A5568] block mb-1">
                  เวลานัด
                </label>
                <input
                  id="appt-time"
                  type="time"
                  value={apptForm.time}
                  onChange={(e) => setApptForm({ ...apptForm, time: e.target.value })}
                  className="block w-full min-w-0 max-w-full box-border appearance-none min-h-[40px] px-2.5 py-1.5 rounded-xl bg-white border border-gray-300 text-xs"
                />
              </div>
            </div>

            <div>
              <label htmlFor="appt-location" className="text-[13px] font-semibold text-[#4A5568] block mb-1">
                สถานที่ / โรงพยาบาล
              </label>
              <input
                id="appt-location"
                type="text"
                placeholder="ระบุชื่อโรงพยาบาล / คลินิก"
                value={apptForm.location}
                onChange={(e) => setApptForm({ ...apptForm, location: e.target.value })}
                className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-gray-300 text-xs"
              />
            </div>

            <div>
              <label htmlFor="appt-title" className="text-[13px] font-semibold text-[#4A5568] block mb-1">
                หัวข้อการตรวจ *
              </label>
              <input
                id="appt-title"
                type="text"
                placeholder="เช่น ตรวจครรภ์ตามนัด / อัลตราซาวด์"
                value={apptForm.title}
                onChange={(e) => setApptForm({ ...apptForm, title: e.target.value })}
                className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-gray-300 text-xs"
                required
              />
            </div>

            <div>
              <label htmlFor="appt-notes" className="text-[13px] font-semibold text-[#4A5568] block mb-1">
                บันทึกช่วยจำ
              </label>
              <input
                id="appt-notes"
                type="text"
                value={apptForm.notes}
                onChange={(e) => setApptForm({ ...apptForm, notes: e.target.value })}
                className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-gray-300 text-xs"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowApptForm(false)}
                className="flex-1 min-h-[40px] py-2 rounded-xl bg-gray-200 text-gray-700 text-xs font-bold"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="flex-1 min-h-[40px] py-2 rounded-xl bg-[#7A9E7E] text-white text-xs font-bold"
              >
                บันทึกนัด
              </button>
            </div>
          </form>
        )}

        <div className="space-y-2.5">
          {appointments.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-4">ยังไม่มีรายการนัดฝากครรภ์</p>
          ) : (
            [...appointments]
              .sort((a, b) => a.date.localeCompare(b.date))
              .map((apt) => (
                <div
                  key={apt.id}
                  className={`p-3.5 rounded-2xl border space-y-1.5 ${
                    apt.completed
                      ? 'bg-[#F0F7F1]/70 border-[#CFE0D0]'
                      : 'bg-[#FAF8F5] border-[#EFECE6]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => onToggleApptComplete(apt.id)}
                        aria-label={
                          apt.completed
                            ? `ยกเลิกเครื่องหมายตรวจแล้วสำหรับ "${apt.title}"`
                            : `ทำเครื่องหมายว่าตรวจแล้วสำหรับ "${apt.title}"`
                        }
                        className="p-1 text-[#3A5A3E] shrink-0"
                      >
                        {apt.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-[#5F8263]" />
                        ) : (
                          <Circle className="w-4 h-4 text-[#94A3B8]" />
                        )}
                      </button>
                      <span className="text-xs font-bold text-[#3A5A3E] tabular-nums truncate">
                        {formatThaiDateFull(apt.date)}
                      </span>
                      <span className="text-[12px] px-2 py-0.5 rounded-md bg-white border border-gray-200 font-semibold tabular-nums shrink-0">
                        {apt.time} น.
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleEditAppt(apt)}
                        aria-label={`แก้ไขนัด "${apt.title}"`}
                        className="p-1.5 rounded-lg bg-white text-[#4A5568] border border-gray-200"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteAppointment(apt.id)}
                        aria-label={`ลบนัด "${apt.title}"`}
                        className="p-1.5 rounded-lg bg-white text-[#E11D48] border border-gray-200"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <h4
                    className={`text-xs font-bold pl-6 ${
                      apt.completed ? 'line-through text-gray-500' : 'text-[#2D3748]'
                    }`}
                  >
                    {apt.title}
                  </h4>
                  <p className="text-[13px] text-[#64748B] flex items-center gap-1 pl-6">
                    <MapPin className="w-3 h-3 text-[#EC4899] shrink-0" />
                    <span>{apt.location}</span>
                  </p>
                </div>
              ))
          )}
        </div>
      </section>

      {/* 3. บันทึกผลตรวจจากสมุดสีชมพู + กราฟ */}
      <section className="bg-white rounded-3xl p-5 border border-[#E8EFE9] soft-shadow space-y-5">
        <div>
          <h3 className="text-base font-bold text-[#2D3748] flex items-center gap-1.5 mb-3">
            <FileText className="w-4 h-4 text-[#7A9E7E]" />
            <span>บันทึกผลตรวจจากสมุดสีชมพู</span>
          </h3>

          <form onSubmit={handleSaveHospitalCheckup} noValidate className="space-y-3">
            {checkupError && (
              <div role="alert" className="p-2.5 rounded-xl bg-[#FFF1F2] text-[#BE123C] text-xs font-bold">
                {checkupError}
              </div>
            )}

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label htmlFor="pink-weight" className="text-[13px] font-bold text-[#4A5568] block mb-1">
                  น้ำหนัก (กก.)
                </label>
                <input
                  id="pink-weight"
                  type="number"
                  step="0.1"
                  placeholder="63.2"
                  value={ancWeight}
                  onChange={(e) => setAncWeight(e.target.value)}
                  className="w-full min-h-[40px] px-2.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#CBD5E1] text-xs tabular-nums"
                  required
                />
              </div>
              <div>
                <label htmlFor="pink-sys" className="text-[13px] font-bold text-[#4A5568] block mb-1">
                  ความดันบน
                </label>
                <input
                  id="pink-sys"
                  type="number"
                  placeholder="115"
                  value={bpSys}
                  onChange={(e) => setBpSys(e.target.value)}
                  className="w-full min-h-[40px] px-2.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#CBD5E1] text-xs tabular-nums"
                  required
                />
              </div>
              <div>
                <label htmlFor="pink-dia" className="text-[13px] font-bold text-[#4A5568] block mb-1">
                  ความดันล่าง
                </label>
                <input
                  id="pink-dia"
                  type="number"
                  placeholder="75"
                  value={bpDia}
                  onChange={(e) => setBpDia(e.target.value)}
                  className="w-full min-h-[40px] px-2.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#CBD5E1] text-xs tabular-nums"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="pink-hb" className="text-[13px] font-bold text-[#4A5568] block mb-1">
                  ค่า Hb (g/dL)
                </label>
                <input
                  id="pink-hb"
                  type="text"
                  placeholder="เช่น 11.8"
                  value={hbInput}
                  onChange={(e) => setHbInput(e.target.value)}
                  className="w-full min-h-[38px] px-2.5 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#CBD5E1] text-xs tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="pink-hct" className="text-[13px] font-bold text-[#4A5568] block mb-1">
                  ค่า Hct (%)
                </label>
                <input
                  id="pink-hct"
                  type="text"
                  placeholder="เช่น 35"
                  value={hctInput}
                  onChange={(e) => setHctInput(e.target.value)}
                  className="w-full min-h-[38px] px-2.5 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#CBD5E1] text-xs tabular-nums"
                />
              </div>
            </div>

            <div>
              <label htmlFor="pink-note" className="sr-only">
                ผลตรวจปัสสาวะหรือหมายเหตุ
              </label>
              <input
                id="pink-note"
                type="text"
                placeholder="ผลตรวจปัสสาวะ / หมายเหตุ"
                value={ancNote}
                onChange={(e) => setAncNote(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#CBD5E1] text-xs"
              />
            </div>

            {isPreviewBpHigh && (
              <div
                role="alert"
                className="p-2.5 rounded-xl bg-[#FFE4E6] text-[#BE123C] text-[13px] font-semibold flex items-start gap-1.5"
              >
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>ความดันโลหิตสูงกว่าเกณฑ์ (≥ 140/90) กรุณาแจ้งแพทย์ทันที</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full min-h-[44px] py-3 rounded-2xl bg-[#7A9E7E] active:bg-[#638767] text-white font-bold text-xs"
            >
              บันทึกผลตรวจลงกราฟ
            </button>
          </form>
        </div>

        {/* BMI ก่อนตั้งครรภ์ */}
        <div id="anc-bmi-section" className="scroll-mt-20 pt-4 border-t border-gray-100 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="text-xs font-bold text-[#2D3748] flex items-center gap-1.5">
                <Scale className="w-4 h-4 text-[#7A9E7E]" />
                <span>ดัชนีมวลกาย (BMI) ก่อนตั้งครรภ์</span>
              </h4>
              <p className="text-[13px] text-[#718096]">
                คำนวณจากน้ำหนักก่อนตั้งครรภ์และส่วนสูง
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setBmiError('');
                setBmiWeightInput(
                  profile.prePregnancyWeight > 0 ? String(profile.prePregnancyWeight) : ''
                );
                setBmiHeightInput(profile.height > 0 ? String(profile.height) : '');
                setShowBmiEditor((prev) => !prev);
              }}
              className="text-[13px] font-bold px-2.5 py-1.5 rounded-xl bg-[#F3F6F3] active:bg-[#E8EFE9] text-[#3A5A3E] shrink-0"
            >
              {showBmiEditor ? 'ปิด' : bmiInfo.bmi !== null ? 'แก้ไข' : '+ คำนวณ BMI'}
            </button>
          </div>

          {bmiInfo.bmi !== null ? (
            <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#DCE6DD] flex items-center justify-between gap-2">
              <div>
                <span className="text-[12px] text-[#64748B] block">BMI ก่อนตั้งครรภ์</span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-xl font-extrabold text-[#3A5A3E] tabular-nums">
                    {bmiInfo.bmi.toFixed(1)}
                  </span>
                  <span className="text-[13px] text-[#64748B]">กก./ตร.ม.</span>
                </div>
              </div>
              <span
                className={`text-[13px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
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
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-dashed border-gray-300 text-center space-y-1.5">
              <p className="text-xs font-semibold text-[#4A5568]">
                ยังไม่ได้คำนวณค่า BMI ก่อนตั้งครรภ์
              </p>
              <p className="text-[13px] text-[#718096]">
                กด &quot;+ คำนวณ BMI&quot; เพื่อกรอกน้ำหนักก่อนท้องและส่วนสูง
              </p>
            </div>
          )}

          {showBmiEditor && (
            <form
              onSubmit={handleSaveBmiProfile}
              noValidate
              className="p-3.5 rounded-2xl bg-[#F3F6F3] border border-[#DCE6DD] space-y-2.5"
            >
              {bmiError && (
                <div role="alert" className="p-2 rounded-xl bg-[#FFF1F2] text-[#BE123C] text-[13px] font-bold">
                  {bmiError}
                </div>
              )}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="anc-bmi-weight" className="text-[13px] font-bold text-[#4A5568] block mb-1">
                    นน.ก่อนท้อง (กก.)
                  </label>
                  <input
                    id="anc-bmi-weight"
                    type="number"
                    step="0.1"
                    placeholder="เช่น 54.0"
                    value={bmiWeightInput}
                    onChange={(e) => setBmiWeightInput(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-[#CBD5E1] text-xs font-bold tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="anc-bmi-height" className="text-[13px] font-bold text-[#4A5568] block mb-1">
                    ส่วนสูง (ซม.)
                  </label>
                  <input
                    id="anc-bmi-height"
                    type="number"
                    placeholder="เช่น 160"
                    value={bmiHeightInput}
                    onChange={(e) => setBmiHeightInput(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-[#CBD5E1] text-xs font-bold tabular-nums"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full min-h-[40px] py-2 rounded-xl bg-[#7A9E7E] active:bg-[#638767] text-white font-bold text-xs"
              >
                บันทึกและคำนวณ BMI
              </button>
            </form>
          )}
        </div>

        <div id="anc-charts-section" className="scroll-mt-20 pt-4 border-t border-gray-100">
          <h4 className="text-xs font-bold text-[#2D3748] mb-0.5">
            กราฟติดตามน้ำหนักคุณแม่ (กิโลกรัม)
          </h4>
          <p className="text-[13px] text-[#718096] mb-2 tabular-nums">
            {profile.prePregnancyWeight > 0 ? (
              <>
                ก่อนตั้งครรภ์ {profile.prePregnancyWeight} กก.
                {weightLogs.length > 0 &&
                  ` (เพิ่มขึ้น ${(latestWeight - profile.prePregnancyWeight).toFixed(1)} กก.)`}
              </>
            ) : (
              'สามารถเพิ่มน้ำหนักก่อนตั้งครรภ์ได้ในหน้า "คุณแม่" หรือช่อง BMI ด้านบน'
            )}
          </p>
          <WeightTrendChart
            logs={healthLogs}
            prePregnancyWeight={profile.prePregnancyWeight}
          />
        </div>

        <div className="pt-4 border-t border-gray-100">
          <h4 className="text-xs font-bold text-[#2D3748] mb-0.5">
            กราฟความดันโลหิต (mmHg)
          </h4>
          <p className="text-[13px] text-[#718096] mb-2">
            แสดงเฉพาะค่าความดันที่บันทึกจริง (เกณฑ์เฝ้าระวัง 140/90 mmHg)
          </p>
          <BloodPressureChart logs={healthLogs} />
        </div>
      </section>
    </div>
  );
}
