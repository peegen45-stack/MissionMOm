import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  Clock,
  Edit2,
  Pill,
  Plus,
  Trash2,
} from 'lucide-react';
import type { MedicationItem, MedicationLogs } from '../types/pregnancy';
import { getTodayMedicationStatus } from '../utils/pregnancy';

interface MedicationCardProps {
  medications: MedicationItem[];
  medLogs: MedicationLogs;
  todayKey: string;
  medReminderEnabled: boolean;
  onToggleTaken: (medId: string) => void;
  onUpdateTakenTime: (medId: string, timeStr: string) => void;
  onUpdateMedication: (med: MedicationItem) => void;
  onAddMedication: (med: MedicationItem) => void;
  onDeleteMedication: (id: string) => void;
}

export function MedicationCard({
  medications,
  medLogs,
  todayKey,
  medReminderEnabled,
  onToggleTaken,
  onUpdateTakenTime,
  onUpdateMedication,
  onAddMedication,
  onDeleteMedication,
}: MedicationCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editingMedId, setEditingMedId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDosage, setEditDosage] = useState('');
  const [editTime, setEditTime] = useState('08:00');
  const [editError, setEditError] = useState('');

  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDosage, setNewDosage] = useState('');
  const [newTime, setNewTime] = useState('12:00');
  const [addError, setAddError] = useState('');

  const status = getTodayMedicationStatus(medications, medLogs, todayKey);

  const startEdit = (med: MedicationItem) => {
    setEditingMedId(med.id);
    setEditName(med.name);
    setEditDosage(med.dosage);
    setEditTime(med.time);
    setEditError('');
    setShowAddForm(false);
  };

  const handleSaveEdit = (e: React.FormEvent, med: MedicationItem) => {
    e.preventDefault();
    if (!editName.trim()) {
      setEditError('กรุณาระบุชื่อยาก่อนบันทึกค่ะ');
      return;
    }
    setEditError('');
    onUpdateMedication({
      ...med,
      name: editName.trim(),
      dosage: editDosage.trim() || 'ตามแพทย์สั่ง',
      time: editTime || '08:00',
    });
    setEditingMedId(null);
  };

  const handleCreateMed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      setAddError('กรุณาระบุชื่อยาหรือวิตามินค่ะ');
      return;
    }
    setAddError('');
    onAddMedication({
      id: `med-${Date.now()}`,
      name: newName.trim(),
      dosage: newDosage.trim() || 'วันละ 1 ครั้ง',
      time: newTime || '12:00',
      enabled: true,
    });
    setNewName('');
    setNewDosage('');
    setNewTime('12:00');
    setShowAddForm(false);
  };

  return (
    <section
      id="dashboard-medication-section"
      aria-labelledby="med-card-title"
      className="scroll-mt-20 bg-white rounded-3xl p-5 border border-[#E8EFE9] soft-shadow space-y-3.5"
    >
      <div className="space-y-2 pb-3 border-b border-gray-100">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3
              id="med-card-title"
              className="text-sm font-bold text-[#2D3748] flex items-center gap-1.5 leading-snug"
            >
              <Pill className="w-4 h-4 text-[#7A9E7E] shrink-0" />
              <span>เช็กอินกินยาบำรุงครรภ์วันนี้</span>
            </h3>
            <p className="text-[13px] text-[#718096] mt-0.5 leading-snug">
              {medReminderEnabled
                ? 'แตะเช็กอินเมื่อกินยาแล้ว ระบบจะบันทึกเวลาที่กินไว้ให้'
                : 'แจ้งเตือนยาปิดอยู่ (เปิดได้ในหน้าคุณแม่)'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsEditing((prev) => !prev);
              setEditingMedId(null);
              setShowAddForm(false);
              setEditError('');
              setAddError('');
            }}
            className={`min-h-[38px] text-[13px] font-bold px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1 shrink-0 ${
              isEditing
                ? 'bg-[#3A5A3E] text-white'
                : 'bg-[#F3F6F3] active:bg-[#E8EFE9] text-[#3A5A3E]'
            }`}
          >
            <Edit2 className="w-3 h-3" />
            <span>{isEditing ? 'เสร็จสิ้น' : 'ปรับแก้ยา'}</span>
          </button>
        </div>

        {!isEditing && status.totalEnabled > 0 && (
          <div className="flex items-center justify-between gap-2 pt-0.5 text-[13px] font-semibold">
            <span
              className={`tabular-nums ${
                status.allTaken ? 'text-[#3A5A3E]' : 'text-[#B45309]'
              }`}
            >
              {status.allTaken
                ? `เช็กอินกินยาครบแล้ว (${status.takenCount}/${status.totalEnabled}) ✓`
                : `เช็กอินแล้ววันนี้ ${status.takenCount}/${status.totalEnabled} รายการ`}
            </span>
          </div>
        )}
      </div>

      {!isEditing ? (
        <>
          {status.enabledMeds.length === 0 ? (
            <div className="p-4 text-center rounded-2xl bg-[#FAF8F5] border border-dashed border-gray-300 space-y-2">
              <p className="text-xs text-gray-500">
                ยังไม่มีรายการยาที่เปิดการแจ้งเตือนสำหรับวันนี้
              </p>
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="text-xs font-bold text-[#3A5A3E] underline underline-offset-2"
              >
                ตั้งค่า / เพิ่มรายการยา
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {status.enabledMeds.map((med) => {
                const isTaken = status.takenIds.includes(med.id);
                const takenTime = status.takenTimes[med.id] || '';
                const timeInputId = `med-taken-time-${med.id}`;

                return (
                  <div
                    key={med.id}
                    className={`rounded-2xl border p-3.5 transition-colors ${
                      isTaken
                        ? 'bg-[#F0F7F1] border-[#8FB393]'
                        : 'bg-[#FAF8F5] border-[#EFECE6] hover:border-[#CBD5E1]'
                    }`}
                  >
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={isTaken}
                      aria-label={`${med.name} เวลาเตือน ${med.time} น. ${
                        isTaken
                          ? takenTime
                            ? `เช็กอินกินยาแล้ว ตอน ${takenTime} น.`
                            : 'เช็กอินกินยาแล้ววันนี้'
                          : 'รอเช็กอินกินยา'
                      }`}
                      onClick={() => onToggleTaken(med.id)}
                      className="w-full min-h-[44px] text-left flex items-start gap-3 active:scale-[0.99] transition-transform"
                    >
                      {isTaken ? (
                        <CheckCircle2 className="w-5 h-5 text-[#567A5A] shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-5 h-5 text-[#94A3B8] shrink-0 mt-0.5" />
                      )}

                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <span
                            className={`text-xs sm:text-sm font-bold leading-snug ${
                              isTaken ? 'text-[#3A5A3E]' : 'text-[#2D3748]'
                            }`}
                          >
                            {med.name}
                          </span>
                          <span className="text-[12px] font-medium text-[#64748B] tabular-nums shrink-0 whitespace-nowrap">
                            เตือน {med.time} น.
                          </span>
                        </div>

                        <p className="text-[13px] text-[#64748B] leading-snug">
                          {med.dosage}
                        </p>

                        <p
                          className={`text-[12.5px] font-bold tabular-nums ${
                            isTaken ? 'text-[#3A5A3E]' : 'text-[#B45309]'
                          }`}
                        >
                          {isTaken
                            ? takenTime
                              ? `เช็กอินแล้ว · กินไปตอน ${takenTime} น.`
                              : 'เช็กอินกินยาแล้ววันนี้'
                            : 'รอเช็กอินกินยา · แตะเพื่อบันทึกเวลา'}
                        </p>
                      </div>
                    </button>

                    {isTaken && (
                      <div className="mt-2.5 pt-2.5 border-t border-[#CFE0D0]/80 flex items-center justify-between gap-2">
                        <label
                          htmlFor={timeInputId}
                          className="text-[12px] font-medium text-[#3A5A3E] flex items-center gap-1.5"
                        >
                          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>ปรับเวลาที่กินจริง</span>
                        </label>
                        <input
                          id={timeInputId}
                          type="time"
                          value={takenTime || med.time}
                          onChange={(e) => {
                            if (e.target.value) {
                              onUpdateTakenTime(med.id, e.target.value);
                            }
                          }}
                          className="min-h-[38px] px-2.5 py-1 rounded-xl bg-white border border-[#CFE0D0] text-xs font-bold text-[#2D3748] tabular-nums"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <p className="text-[12px] text-[#64748B] leading-relaxed">
            คำแนะนำ (RTCOG): แนะนำรับประทานยาธาตุเหล็กวันละครั้งเวลาเช้า ห่างจากนม ยาแคลเซียม ยาลดกรด ชา หรือกาแฟอย่างน้อย 2 ชั่วโมง เพื่อให้ดูดซึมได้ดีที่สุด
          </p>
        </>
      ) : (
        <div className="space-y-3">
          {medications.map((med) => (
            <div
              key={med.id}
              className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#EFECE6] space-y-2.5"
            >
              {editingMedId === med.id ? (
                <form
                  onSubmit={(e) => handleSaveEdit(e, med)}
                  noValidate
                  className="space-y-2.5 text-xs"
                >
                  {editError && (
                    <div
                      role="alert"
                      className="p-2 rounded-xl bg-[#FFF1F2] text-[#BE123C] font-bold flex items-center gap-1.5"
                    >
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>{editError}</span>
                    </div>
                  )}
                  <div>
                    <label
                      htmlFor={`edit-med-name-${med.id}`}
                      className="text-[13px] font-bold text-[#4A5568] block mb-1"
                    >
                      ชื่อยา / วิตามิน *
                    </label>
                    <input
                      id={`edit-med-name-${med.id}`}
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-gray-300 text-xs font-bold"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label
                        htmlFor={`edit-med-dose-${med.id}`}
                        className="text-[13px] font-bold text-[#4A5568] block mb-1"
                      >
                        วิธีรับประทาน / หมายเหตุ
                      </label>
                      <input
                        id={`edit-med-dose-${med.id}`}
                        type="text"
                        value={editDosage}
                        onChange={(e) => setEditDosage(e.target.value)}
                        className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-gray-300 text-xs"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`edit-med-time-${med.id}`}
                        className="text-[13px] font-bold text-[#4A5568] block mb-1"
                      >
                        เวลาเตือน
                      </label>
                      <input
                        id={`edit-med-time-${med.id}`}
                        type="time"
                        value={editTime}
                        onChange={(e) => setEditTime(e.target.value)}
                        className="w-full min-h-[38px] px-2 py-1.5 rounded-xl bg-white border border-gray-300 text-xs tabular-nums"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingMedId(null)}
                      className="flex-1 min-h-[36px] py-1.5 rounded-xl bg-gray-200 text-gray-700 font-bold text-xs"
                    >
                      ยกเลิก
                    </button>
                    <button
                      type="submit"
                      className="flex-1 min-h-[36px] py-1.5 rounded-xl bg-[#7A9E7E] text-white font-bold text-xs"
                    >
                      บันทึกยา
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-bold truncate ${
                          med.enabled ? 'text-[#2D3748]' : 'text-gray-400 line-through'
                        }`}
                      >
                        {med.name}
                      </span>
                      <span className="text-[12px] font-semibold px-1.5 py-0.5 rounded bg-white border border-gray-200 tabular-nums shrink-0">
                        {med.time} น.
                      </span>
                    </div>
                    <p className="text-[13px] text-[#64748B] truncate mt-0.5">
                      {med.dosage}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={med.enabled}
                      aria-label={`เปิดหรือปิดเตือนยา ${med.name}`}
                      onClick={() =>
                        onUpdateMedication({ ...med, enabled: !med.enabled })
                      }
                      className={`px-2 py-1 rounded-lg text-[12px] font-bold ${
                        med.enabled
                          ? 'bg-[#E8EFE9] text-[#3A5A3E]'
                          : 'bg-gray-200 text-gray-500'
                      }`}
                    >
                      {med.enabled ? 'เปิด' : 'พัก'}
                    </button>
                    <button
                      type="button"
                      aria-label={`แก้ไข ${med.name}`}
                      onClick={() => startEdit(med)}
                      className="p-1.5 rounded-lg bg-white border border-gray-200 text-[#4A5568]"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`ลบ ${med.name}`}
                      onClick={() => onDeleteMedication(med.id)}
                      className="p-1.5 rounded-lg bg-white border border-gray-200 text-[#E11D48]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}

          {showAddForm ? (
            <form
              onSubmit={handleCreateMed}
              noValidate
              className="p-3.5 rounded-2xl bg-[#F0F7F1] border border-[#DCE6DD] space-y-2.5 text-xs"
            >
              <h4 className="font-bold text-[#3A5A3E]">เพิ่มรายการยา / วิตามิน</h4>
              {addError && (
                <div
                  role="alert"
                  className="p-2 rounded-xl bg-[#FFF1F2] text-[#BE123C] font-bold"
                >
                  {addError}
                </div>
              )}
              <div>
                <label htmlFor="add-med-name" className="text-[13px] font-bold text-[#4A5568] block mb-1">
                  ชื่อยา / วิตามิน *
                </label>
                <input
                  id="add-med-name"
                  type="text"
                  placeholder="เช่น Calcium, Folic"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-gray-300 text-xs"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label htmlFor="add-med-dose" className="text-[13px] font-bold text-[#4A5568] block mb-1">
                    วิธีรับประทาน
                  </label>
                  <input
                    id="add-med-dose"
                    type="text"
                    placeholder="เช่น วันละ 1 เม็ด หลังอาหาร"
                    value={newDosage}
                    onChange={(e) => setNewDosage(e.target.value)}
                    className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-gray-300 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="add-med-time" className="text-[13px] font-bold text-[#4A5568] block mb-1">
                    เวลาเตือน
                  </label>
                  <input
                    id="add-med-time"
                    type="time"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full min-h-[38px] px-2 py-1.5 rounded-xl bg-white border border-gray-300 text-xs tabular-nums"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="flex-1 min-h-[36px] py-1.5 rounded-xl bg-white border border-gray-300 text-gray-700 font-bold text-xs"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[36px] py-1.5 rounded-xl bg-[#3A5A3E] text-white font-bold text-xs"
                >
                  เพิ่มรายการยา
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setShowAddForm(true);
                setEditingMedId(null);
              }}
              className="w-full min-h-[42px] py-2.5 rounded-2xl bg-[#F3F6F3] active:bg-[#E8EFE9] text-[#3A5A3E] border border-[#DCE6DD] text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>เพิ่มรายการยา / วิตามิน</span>
            </button>
          )}
        </div>
      )}
    </section>
  );
}
