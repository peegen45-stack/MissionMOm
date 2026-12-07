import React, { useState } from 'react';
import {
  Bell,
  Info,
  Printer,
  RotateCcw,
  Trash2,
  User,
} from 'lucide-react';
import type {
  AncAppointment,
  HealthLog,
  MomProfile,
  NotificationSettings,
  PregnancyDetails,
} from '../types/pregnancy';
import { calculatePregnancyBmi } from '../utils/pregnancy';
import { DEFAULT_HOSPITAL_NAME } from '../data/knowledgeData';

interface ProfileViewProps {
  profile: MomProfile;
  onUpdateProfile: (next: MomProfile) => void;
  pregInfo: PregnancyDetails;
  appointments: AncAppointment[];
  healthLogs: HealthLog[];
  notifSettings: NotificationSettings;
  onToggleNotif: (key: keyof NotificationSettings) => void;
  onResetAllData: () => void;
  onReopenOnboarding: () => void;
  onOpenPdfReport: () => void;
  onShowToast: (msg: string) => void;
}

export function ProfileView({
  profile,
  onUpdateProfile,
  pregInfo,
  appointments,
  healthLogs,
  notifSettings,
  onToggleNotif,
  onResetAllData,
  onReopenOnboarding,
  onOpenPdfReport,
  onShowToast,
}: ProfileViewProps) {
  const [formData, setFormData] = useState(() => ({
    ...profile,
    hospitalName: profile.hospitalName || DEFAULT_HOSPITAL_NAME,
  }));
  const [showConfirmReset, setShowConfirmReset] = useState(false);

  const weightLogs = healthLogs.filter((l) => l.weight > 0);
  const latestWeight =
    weightLogs.length > 0 ? weightLogs[weightLogs.length - 1].weight : null;
  const liveBmi = calculatePregnancyBmi(
    Number(formData.prePregnancyWeight) || 0,
    Number(formData.height) || 0,
    latestWeight
  );

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      onShowToast('กรุณากรอกชื่อเรียกของคุณแม่');
      return;
    }
    onUpdateProfile({
      ...formData,
      name: formData.name.trim(),
      prePregnancyWeight: Number(formData.prePregnancyWeight) || 0,
      height: Number(formData.height) || 0,
    });
    onShowToast('บันทึกข้อมูลส่วนตัวของคุณแม่เรียบร้อยแล้ว');
  };

  return (
    <div className="space-y-4">
      <section className="bg-white rounded-3xl p-5 border border-[#E8EFE9] soft-shadow">
        <div className="flex items-center gap-3 pb-3 border-b border-gray-100 mb-4">
          <div className="w-11 h-11 rounded-2xl bg-[#E8EFE9] text-[#3A5A3E] flex items-center justify-center shrink-0">
            <User className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#2D3748]">ข้อมูลส่วนตัวของคุณแม่</h2>
            <p className="text-[13px] text-[#718096]">
              ไตรมาสที่ {pregInfo.trimester} • จัดเก็บข้อมูลบนอุปกรณ์ของคุณแม่เท่านั้น
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-3 text-xs">
          <div>
            <label htmlFor="prof-name" className="font-bold text-[#4A5568] block mb-1">
              ชื่อเรียกของคุณแม่
            </label>
            <input
              id="prof-name"
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-gray-300"
              required
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label htmlFor="prof-blood" className="font-bold text-[#4A5568] block mb-1">
                หมู่เลือด
              </label>
              <input
                id="prof-blood"
                type="text"
                placeholder="เช่น O Rh+"
                value={formData.bloodType}
                onChange={(e) => setFormData({ ...formData, bloodType: e.target.value })}
                className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#FAF8F5] border border-gray-300"
              />
            </div>
            <div>
              <label htmlFor="prof-weight" className="font-bold text-[#4A5568] block mb-1">
                นน.ก่อนท้อง
              </label>
              <input
                id="prof-weight"
                type="number"
                step="0.1"
                placeholder="กก."
                value={formData.prePregnancyWeight > 0 ? formData.prePregnancyWeight : ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    prePregnancyWeight: parseFloat(e.target.value) || 0,
                  })
                }
                className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#FAF8F5] border border-gray-300 tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="prof-height" className="font-bold text-[#4A5568] block mb-1">
                ส่วนสูง (ซม.)
              </label>
              <input
                id="prof-height"
                type="number"
                placeholder="ซม."
                value={formData.height > 0 ? formData.height : ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    height: parseInt(e.target.value, 10) || 0,
                  })
                }
                className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#FAF8F5] border border-gray-300 tabular-nums"
              />
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-[#F3F6F3] border border-[#DCE6DD] flex items-center justify-between gap-2">
            <div>
              <span className="text-[12px] text-[#64748B] block">ดัชนีมวลกาย (BMI) ก่อนตั้งครรภ์</span>
              {liveBmi.bmi !== null ? (
                <p className="text-xs font-bold text-[#3A5A3E] tabular-nums">
                  {liveBmi.bmi.toFixed(1)} กก./ตร.ม.
                </p>
              ) : (
                <p className="text-[13px] text-[#64748B]">
                  กรอก นน.ก่อนท้อง และส่วนสูง (ซม.) เพื่อคำนวณ BMI อัตโนมัติ
                </p>
              )}
            </div>
            {liveBmi.bmi !== null && (
              <span
                className={`text-[12px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                  liveBmi.category === 'normal'
                    ? 'bg-white text-[#3A5A3E] border border-[#DCE6DD]'
                    : liveBmi.category === 'underweight'
                    ? 'bg-[#DBEAFE] text-[#1D4ED8]'
                    : liveBmi.category === 'overweight'
                    ? 'bg-[#FEF3C7] text-[#B45309]'
                    : 'bg-[#FFE4E6] text-[#BE123C]'
                }`}
              >
                {liveBmi.label}
              </span>
            )}
          </div>

          <div>
            <label htmlFor="prof-hosp" className="font-bold text-[#4A5568] block mb-1">
              โรงพยาบาลที่ฝากครรภ์
            </label>
            <input
              id="prof-hosp"
              type="text"
              placeholder="ระบุชื่อโรงพยาบาล"
              value={formData.hospitalName}
              onChange={(e) => setFormData({ ...formData, hospitalName: e.target.value })}
              className="w-full min-h-[40px] px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-gray-300"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="prof-hphone" className="font-bold text-[#4A5568] block mb-1">
                เบอร์โรงพยาบาล
              </label>
              <input
                id="prof-hphone"
                type="tel"
                placeholder="เช่น 02-xxx-xxxx"
                value={formData.hospitalPhone}
                onChange={(e) => setFormData({ ...formData, hospitalPhone: e.target.value })}
                className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#FAF8F5] border border-gray-300 tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="prof-ephone" className="font-bold text-[#4A5568] block mb-1">
                เบอร์ผู้ติดต่อฉุกเฉิน
              </label>
              <input
                id="prof-ephone"
                type="tel"
                placeholder="เช่น 08x-xxx-xxxx"
                value={formData.emergencyContactPhone}
                onChange={(e) =>
                  setFormData({ ...formData, emergencyContactPhone: e.target.value })
                }
                className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#FAF8F5] border border-gray-300 tabular-nums"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full min-h-[44px] py-3 rounded-2xl bg-[#7A9E7E] active:bg-[#638767] text-white font-bold text-xs transition-colors"
          >
            บันทึกข้อมูลส่วนตัว
          </button>
        </form>
      </section>

      <section className="bg-white rounded-3xl p-5 border border-[#E8EFE9] soft-shadow space-y-3">
        <h3 className="text-sm font-bold text-[#2D3748] flex items-center gap-1.5">
          <Bell className="w-4 h-4 text-[#7A9E7E]" />
          <span>ตั้งค่าการแจ้งเตือน</span>
        </h3>

        <div className="p-3 rounded-2xl bg-[#F3F6F3] text-[13px] text-[#4A5568] flex items-start gap-2">
          <Info className="w-4 h-4 text-[#7A9E7E] shrink-0 mt-0.5" />
          <span>
            เป็นการแจ้งเตือนอัจฉริยะภายในแอป (In-App Notification) เนื่องจากเว็บเบราว์เซอร์ไม่ส่ง Push Notification เมื่อปิดหน้าต่างแอป
          </span>
        </div>

        <div className="space-y-2.5">
          {(
            [
              {
                key: 'medReminder',
                title: 'แจ้งเตือนการกินยาบำรุงครรภ์',
                desc: 'เตือนรับประทานยา Triferdine และ Ferrous ตามเวลาที่ตั้งไว้',
              },
              {
                key: 'ancReminder',
                title: 'แจ้งเตือนวันนัดฝากครรภ์',
                desc: 'เตือนล่วงหน้าก่อนวันนัดโรงพยาบาล',
              },
              {
                key: 'dailyHealthCheck',
                title: 'แจ้งเตือนบันทึกสุขภาพ',
                desc: 'เตือนเช็กอินอาการและนับลูกดิ้น',
              },
              {
                key: 'weeklyTip',
                title: 'แจ้งเตือนความรู้ประจำสัปดาห์',
                desc: 'แนะนำอาหารและสมุนไพรตามอายุครรภ์',
              },
              {
                key: 'birthPrepAlert',
                title: 'แจ้งเตือนเตรียมตัวก่อนคลอด',
                desc: 'เตือนจัดกระเป๋าคลอดในไตรมาสที่ 3',
              },
            ] as const
          ).map((item) => {
            const enabled = notifSettings[item.key];
            return (
              <div
                key={item.key}
                className="flex items-center justify-between p-3 rounded-2xl bg-[#FAF8F5]"
              >
                <div className="pr-3">
                  <h4 className="text-xs font-bold text-[#2D3748]">{item.title}</h4>
                  <p className="text-[12px] text-[#718096]">{item.desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  aria-label={item.title}
                  onClick={() => onToggleNotif(item.key)}
                  className={`w-11 h-6 rounded-full transition-colors p-1 shrink-0 ${
                    enabled ? 'bg-[#7A9E7E]' : 'bg-gray-300'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white transition-transform ${
                      enabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-white rounded-3xl p-5 border border-[#E8EFE9] soft-shadow space-y-3">
        <h3 className="text-sm font-bold text-[#2D3748]">รายงานสุขภาพ & ความเป็นส่วนตัว</h3>
        <div className="text-[13px] text-[#64748B] space-y-1 bg-[#FAF8F5] p-3 rounded-2xl tabular-nums">
          <p>
            • ประวัติการฝากครรภ์: <strong>{appointments.length} รายการ</strong>
          </p>
          <p>
            • ประวัติการบันทึกสุขภาพ: <strong>{healthLogs.length} ครั้ง</strong>
          </p>
          <p>
            • ความปลอดภัย: <strong>เก็บข้อมูลเฉพาะในเครื่องของคุณแม่</strong>
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenPdfReport}
          className="w-full min-h-[44px] py-3 rounded-2xl bg-[#3A5A3E] active:bg-[#2C462F] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm"
        >
          <Printer className="w-4 h-4" />
          <span>สร้างรายงานสรุปสุขภาพเป็นไฟล์ PDF</span>
        </button>

        <button
          type="button"
          onClick={onReopenOnboarding}
          className="w-full min-h-[42px] py-2.5 rounded-2xl bg-[#F3F6F3] text-[#3A5A3E] border border-[#DCE6DD] text-xs font-bold flex items-center justify-center gap-1.5"
        >
          <RotateCcw className="w-4 h-4" />
          <span>เปิดหน้าตั้งค่าข้อมูลครรภ์เริ่มต้นใหม่</span>
        </button>

        {!showConfirmReset ? (
          <button
            type="button"
            onClick={() => setShowConfirmReset(true)}
            className="w-full min-h-[42px] py-2.5 rounded-2xl border border-[#FECDD3] text-[#E11D48] text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <Trash2 className="w-4 h-4" />
            <span>ลบข้อมูลส่วนตัวและรีเซ็ตแอป</span>
          </button>
        ) : (
          <div className="p-3 rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] space-y-2">
            <p className="text-xs font-bold text-[#BE123C]">
              ยืนยันการลบข้อมูลทั้งหมดใช่หรือไม่?
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowConfirmReset(false)}
                className="flex-1 min-h-[38px] py-2 rounded-xl bg-white text-gray-700 text-xs font-bold border border-gray-200"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowConfirmReset(false);
                  onResetAllData();
                }}
                className="flex-1 min-h-[38px] py-2 rounded-xl bg-[#E11D48] text-white text-xs font-bold"
              >
                ยืนยันลบข้อมูล
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
