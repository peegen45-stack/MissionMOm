import React, { useMemo, useState } from 'react';
import { AlertTriangle, ArrowRight, Leaf, Sparkles } from 'lucide-react';
import {
  calculatePregnancyBmi,
  calculatePregnancyDetails,
  formatThaiDate,
} from '../utils/pregnancy';
import { DEFAULT_HOSPITAL_NAME } from '../data/knowledgeData';

interface MomOnboardingProps {
  onComplete: (data: {
    name: string;
    lmpDate: string;
    customEdd: string;
    prePregnancyWeight: number;
    height: number;
    hospitalName: string;
    hospitalPhone: string;
  }) => void;
  onUseSampleData: () => void;
}

export function MomOnboardingView({
  onComplete,
  onUseSampleData,
}: MomOnboardingProps) {
  const [name, setName] = useState('');
  const [calcMethod, setCalcMethod] = useState<'ga' | 'edd' | 'lmp'>('ga');
  const [gaWeeks, setGaWeeks] = useState('');
  const [gaDays, setGaDays] = useState('');
  const [eddInput, setEddInput] = useState('');
  const [lmpInput, setLmpInput] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [hospitalName, setHospitalName] = useState(DEFAULT_HOSPITAL_NAME);
  const [hospitalPhone, setHospitalPhone] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const previewBmi = useMemo(
    () => calculatePregnancyBmi(parseFloat(weight) || 0, parseFloat(height) || 0),
    [weight, height]
  );

  const previewCalc = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (calcMethod === 'ga') {
      if (!gaWeeks.trim()) return null;
      const w = parseInt(gaWeeks, 10);
      const d = gaDays.trim() === '' ? 0 : parseInt(gaDays, 10);
      if (Number.isNaN(w) || w < 1 || w > 42 || Number.isNaN(d) || d < 0 || d > 6) {
        return null;
      }
      const totalDays = w * 7 + d;
      const computedLmp = new Date(today.getTime() - totalDays * 24 * 60 * 60 * 1000);
      const lmpStr = computedLmp.toISOString().split('T')[0];
      return {
        ...calculatePregnancyDetails(lmpStr, null),
        finalLmp: lmpStr,
        finalEdd: '',
      };
    }

    if (calcMethod === 'edd') {
      if (!eddInput) return null;
      const details = calculatePregnancyDetails('', eddInput);
      return {
        ...details,
        finalLmp: details.lmpDate.toISOString().split('T')[0],
        finalEdd: eddInput,
      };
    }

    if (!lmpInput) return null;
    return {
      ...calculatePregnancyDetails(lmpInput, null),
      finalLmp: lmpInput,
      finalEdd: '',
    };
  }, [calcMethod, gaWeeks, gaDays, eddInput, lmpInput]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('กรุณากรอกชื่อเรียกของคุณแม่ก่อนนะคะ');
      return;
    }
    if (calcMethod === 'ga') {
      const w = Number(gaWeeks);
      const d = gaDays.trim() === '' ? 0 : Number(gaDays);
      if (!gaWeeks.trim() || Number.isNaN(w) || w < 1 || w > 42 || Number.isNaN(d) || d < 0 || d > 6) {
        setErrorMsg('กรุณาระบุสัปดาห์ระหว่าง 1–42 และเศษวันระหว่าง 0–6 ค่ะ');
        return;
      }
    }
    if (calcMethod === 'edd' && !eddInput) {
      setErrorMsg('กรุณาเลือกวันกำหนดคลอด (EDC) ค่ะ');
      return;
    }
    if (calcMethod === 'lmp' && !lmpInput) {
      setErrorMsg('กรุณาเลือกวันแรกของประจำเดือนครั้งสุดท้าย (LMP) ค่ะ');
      return;
    }
    if (!previewCalc) {
      setErrorMsg('กรุณาตรวจสอบข้อมูลอายุครรภ์อีกครั้งนะคะ');
      return;
    }

    const parsedWeight = parseFloat(weight);
    if (weight.trim() && (Number.isNaN(parsedWeight) || parsedWeight < 30 || parsedWeight > 180)) {
      setErrorMsg('กรุณาระบุน้ำหนักก่อนท้องให้ถูกต้อง (30–180 กก.)');
      return;
    }
    const parsedHeight = parseFloat(height);
    if (height.trim() && (Number.isNaN(parsedHeight) || parsedHeight < 100 || parsedHeight > 220)) {
      setErrorMsg('กรุณาระบุส่วนสูงให้ถูกต้อง (100–220 ซม.)');
      return;
    }

    setErrorMsg('');
    onComplete({
      name: name.trim(),
      lmpDate: previewCalc.finalLmp,
      customEdd: previewCalc.finalEdd,
      prePregnancyWeight: !Number.isNaN(parsedWeight) && parsedWeight > 0 ? parsedWeight : 0,
      height: !Number.isNaN(parsedHeight) && parsedHeight > 0 ? Math.round(parsedHeight) : 0,
      hospitalName: hospitalName.trim(),
      hospitalPhone: hospitalPhone.trim(),
    });
  };

  return (
    <div className="flex-1 flex flex-col justify-between p-5 bg-[#FAF8F5] sm:rounded-[34px]">
      <div className="space-y-5">
        <div className="text-center pt-4 space-y-2">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-[#7A9E7E] to-[#537858] flex items-center justify-center text-white mx-auto shadow-md">
            <Leaf className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-bold text-[#3A5A3E]">MISSION MOM</h1>
          <p className="text-xs text-[#64748B] max-w-[290px] mx-auto leading-relaxed">
            ภารกิจคุณแม่ ด้วยภูมิปัญญาไทย — ผู้ช่วยดูแลสุขภาพและติดตามการฝากครรภ์สำหรับคุณแม่ตั้งครรภ์
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white rounded-3xl p-5 border border-[#E8EFE9] soft-shadow space-y-4"
        >
          <div className="border-b border-gray-100 pb-2.5">
            <h2 className="text-base font-bold text-[#2D3748]">ตั้งค่าข้อมูลของคุณแม่</h2>
            <p className="text-[13px] text-[#718096]">
              กรอกข้อมูลของคุณแม่เพื่อคำนวณอายุครรภ์และแนะนำการดูแลเฉพาะบุคคล
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3 rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] text-[#BE123C] text-xs font-bold flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label htmlFor="onb-name" className="text-xs font-bold text-[#3A5A3E] block mb-1.5">
              1. ชื่อเรียกของคุณแม่ *
            </label>
            <input
              id="onb-name"
              type="text"
              placeholder="เช่น คุณแม่มะลิ, แม่นัท"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#7A9E7E]"
              required
            />
          </div>

          <div>
            <span className="text-xs font-bold text-[#3A5A3E] block mb-1.5">
              2. ระบุอายุครรภ์ หรือ วันกำหนดคลอด *
            </span>
            <div className="grid grid-cols-3 gap-1.5 bg-[#F3F6F3] p-1 rounded-2xl mb-3">
              {(
                [
                  { id: 'ga', label: 'อายุครรภ์ตอนนี้' },
                  { id: 'edd', label: 'วันกำหนดคลอด' },
                  { id: 'lmp', label: 'ประจำเดือนล่าสุด' },
                ] as const
              ).map((tab) => (
                <button
                  type="button"
                  key={tab.id}
                  onClick={() => {
                    setCalcMethod(tab.id);
                    setErrorMsg('');
                  }}
                  className={`min-h-[38px] py-2 px-1 rounded-xl text-[13px] font-bold transition-all ${
                    calcMethod === tab.id
                      ? 'bg-white text-[#3A5A3E] shadow-xs'
                      : 'text-[#64748B]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {calcMethod === 'ga' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="onb-weeks" className="text-[13px] text-[#64748B] block mb-1">
                    จำนวนสัปดาห์ (1–42)
                  </label>
                  <div className="relative">
                    <input
                      id="onb-weeks"
                      type="number"
                      min="1"
                      max="42"
                      placeholder="เช่น 12"
                      value={gaWeeks}
                      onChange={(e) => setGaWeeks(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 pr-16 py-2 rounded-xl bg-[#FAF8F5] border border-[#CBD5E1] text-sm font-bold text-[#2D3748] tabular-nums"
                      required
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#64748B]">
                      สัปดาห์
                    </span>
                  </div>
                </div>
                <div>
                  <label htmlFor="onb-days" className="text-[13px] text-[#64748B] block mb-1">
                    เศษวัน (0–6)
                  </label>
                  <div className="relative">
                    <input
                      id="onb-days"
                      type="number"
                      min="0"
                      max="6"
                      placeholder="0"
                      value={gaDays}
                      onChange={(e) => setGaDays(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 pr-10 py-2 rounded-xl bg-[#FAF8F5] border border-[#CBD5E1] text-sm font-bold text-[#2D3748] tabular-nums"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#64748B]">
                      วัน
                    </span>
                  </div>
                </div>
              </div>
            )}

            {calcMethod === 'edd' && (
              <div className="min-w-0">
                <label htmlFor="onb-edd" className="text-[13px] text-[#64748B] block mb-1">
                  เลือกวันกำหนดคลอดตามที่คุณหมอแจ้ง
                </label>
                <input
                  id="onb-edd"
                  type="date"
                  value={eddInput}
                  onChange={(e) => setEddInput(e.target.value)}
                  className="block w-full min-w-0 max-w-full box-border appearance-none min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#CBD5E1] text-sm font-bold text-[#2D3748]"
                  required
                />
              </div>
            )}

            {calcMethod === 'lmp' && (
              <div className="min-w-0">
                <label htmlFor="onb-lmp" className="text-[13px] text-[#64748B] block mb-1">
                  วันแรกของประจำเดือนครั้งสุดท้าย (LMP)
                </label>
                <input
                  id="onb-lmp"
                  type="date"
                  value={lmpInput}
                  onChange={(e) => setLmpInput(e.target.value)}
                  className="block w-full min-w-0 max-w-full box-border appearance-none min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#CBD5E1] text-sm font-bold text-[#2D3748]"
                  required
                />
              </div>
            )}

            <div className="mt-3 p-3 rounded-2xl bg-[#F0F7F1] border border-[#DCE6DD] flex items-center justify-between text-xs min-h-[54px]">
              {previewCalc ? (
                <>
                  <div>
                    <span className="text-[12px] text-[#64748B] block">อายุครรภ์ & ไตรมาส</span>
                    <strong className="text-[#3A5A3E] tabular-nums">
                      {previewCalc.weeks} สัปดาห์ {previewCalc.days} วัน (ไตรมาส {previewCalc.trimester})
                    </strong>
                  </div>
                  <div className="text-right">
                    <span className="text-[12px] text-[#64748B] block">วันกำหนดคลอด</span>
                    <strong className="text-[#BE185D] tabular-nums">
                      {formatThaiDate(previewCalc.eddDate)}
                    </strong>
                  </div>
                </>
              ) : (
                <p className="text-[13px] text-[#64748B] w-full text-center">
                  ระบุอายุครรภ์หรือวันที่ด้านบนเพื่อคำนวณวันกำหนดคลอดอัตโนมัติ
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="onb-weight" className="text-xs font-bold text-[#4A5568] block mb-1">
                น้ำหนักก่อนท้อง (กก.)
              </label>
              <input
                id="onb-weight"
                type="number"
                step="0.1"
                placeholder="เช่น 54.0"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#CBD5E1] text-xs font-bold tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="onb-height" className="text-xs font-bold text-[#4A5568] block mb-1">
                ส่วนสูง (ซม.)
              </label>
              <input
                id="onb-height"
                type="number"
                placeholder="เช่น 160"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#CBD5E1] text-xs font-bold tabular-nums"
              />
            </div>
          </div>

          {previewBmi.bmi !== null && (
            <div className="px-3 py-2 rounded-2xl bg-[#F3F6F3] border border-[#DCE6DD] flex items-center justify-between gap-2 text-[13px]">
              <span className="font-bold text-[#3A5A3E] tabular-nums">
                BMI ก่อนท้อง: {previewBmi.bmi.toFixed(1)} กก./ตร.ม.
              </span>
              <span
                className={`font-bold px-2 py-0.5 rounded-full shrink-0 ${
                  previewBmi.category === 'normal'
                    ? 'bg-white text-[#3A5A3E] border border-[#DCE6DD]'
                    : previewBmi.category === 'underweight'
                    ? 'bg-[#DBEAFE] text-[#1D4ED8]'
                    : previewBmi.category === 'overweight'
                    ? 'bg-[#FEF3C7] text-[#B45309]'
                    : 'bg-[#FFE4E6] text-[#BE123C]'
                }`}
              >
                {previewBmi.label}
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="onb-hosp" className="text-xs font-bold text-[#4A5568] block mb-1">
                โรงพยาบาลที่ฝากครรภ์
              </label>
              <input
                id="onb-hosp"
                type="text"
                placeholder="ระบุชื่อ รพ. (ถ้ามี)"
                value={hospitalName}
                onChange={(e) => setHospitalName(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#CBD5E1] text-xs"
              />
            </div>
            <div>
              <label htmlFor="onb-hphone" className="text-xs font-bold text-[#4A5568] block mb-1">
                เบอร์โรงพยาบาล
              </label>
              <input
                id="onb-hphone"
                type="tel"
                placeholder="เช่น 039-xxx-xxx (ถ้ามี)"
                value={hospitalPhone}
                onChange={(e) => setHospitalPhone(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#CBD5E1] text-xs tabular-nums"
              />
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <button
              type="submit"
              className="w-full min-h-[48px] py-3.5 rounded-2xl bg-gradient-to-r from-[#7A9E7E] to-[#567A5A] active:opacity-90 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2"
            >
              <span>เริ่มต้นดูแลครรภ์ของคุณแม่</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onUseSampleData}
              className="w-full min-h-[44px] py-2.5 rounded-2xl bg-[#F3F6F3] active:bg-[#E8EFE9] text-[#3A5A3E] border border-[#DCE6DD] font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-4 h-4 text-[#7A9E7E]" />
              <span>ทดลองใช้งานด้วยข้อมูลตัวอย่าง (คุณแม่นลิน)</span>
            </button>
          </div>
        </form>
      </div>

      <p className="text-[13px] text-center text-[#718096] mt-4">
        ข้อมูลทั้งหมดจะถูกบันทึกไว้ในสมาร์ตโฟนของคุณแม่โดยเฉพาะ และสามารถแก้ไขได้ตลอดเวลา
      </p>
    </div>
  );
}
