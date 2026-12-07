import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Droplets,
  FileText,
  Plus,
  Utensils,
} from 'lucide-react';
import type { HealthLog, KnowledgeArticle } from '../types/pregnancy';
import {
  evaluateAnemiaStatus,
  formatThaiDateFull,
  getLatestBloodLog,
} from '../utils/pregnancy';

interface AnemiaStatusCardProps {
  healthLogs: HealthLog[];
  trimester: 1 | 2 | 3;
  weeks: number;
  todayKey: string;
  articles: KnowledgeArticle[];
  onAddHealthLog: (log: HealthLog) => void;
  onOpenArticle: (article: KnowledgeArticle) => void;
  onOpenAnemiaTab: () => void;
}

export function AnemiaStatusCard({
  healthLogs,
  trimester,
  weeks,
  todayKey,
  articles,
  onAddHealthLog,
  onOpenArticle,
  onOpenAnemiaTab,
}: AnemiaStatusCardProps) {
  const latestBloodLog = useMemo(() => getLatestBloodLog(healthLogs), [healthLogs]);
  const assessment = useMemo(
    () =>
      evaluateAnemiaStatus(
        latestBloodLog?.hb,
        latestBloodLog?.hct,
        trimester,
        latestBloodLog?.date || null
      ),
    [latestBloodLog, trimester]
  );

  const [showForm, setShowForm] = useState(false);
  const [hbInput, setHbInput] = useState('');
  const [hctInput, setHctInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [formError, setFormError] = useState('');

  const handleOpenForm = () => {
    setFormError('');
    if (!showForm) {
      setHbInput(latestBloodLog?.hb || '');
      setHctInput(latestBloodLog?.hct || '');
      setNoteInput('');
    }
    setShowForm((prev) => !prev);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const hbTrimmed = hbInput.trim();
    const hctTrimmed = hctInput.trim();

    if (!hbTrimmed && !hctTrimmed) {
      setFormError('กรุณากรอกค่า Hb หรือ Hct อย่างน้อย 1 ค่าค่ะ');
      return;
    }

    if (hbTrimmed) {
      const parsedHb = parseFloat(hbTrimmed);
      if (Number.isNaN(parsedHb) || parsedHb < 4 || parsedHb > 20) {
        setFormError('ค่า Hb ควรอยู่ระหว่าง 4.0 – 20.0 g/dL ค่ะ');
        return;
      }
    }

    if (hctTrimmed) {
      const parsedHct = parseFloat(hctTrimmed);
      if (Number.isNaN(parsedHct) || parsedHct < 15 || parsedHct > 60) {
        setFormError('ค่า Hct ควรอยู่ระหว่าง 15 – 60 % ค่ะ');
        return;
      }
    }

    setFormError('');
    onAddHealthLog({
      id: `blood-${Date.now()}`,
      date: todayKey,
      weekLabel: `${weeks} สัปดาห์`,
      weight: 0,
      bpSys: null,
      bpDia: null,
      fetalKicks: 0,
      symptoms: ['ตรวจค่าเลือด (Hb/Hct)'],
      hb: hbTrimmed ? Number(parseFloat(hbTrimmed)).toFixed(1) : undefined,
      hct: hctTrimmed ? Number(parseFloat(hctTrimmed)).toFixed(1) : undefined,
      note: noteInput.trim() || 'บันทึกผลตรวจเลือด (Hb/Hct)',
    });
    setShowForm(false);
    setNoteInput('');
  };

  const statusBadge = {
    normal: {
      label: 'ผลเลือดปกติ ✓',
      className: 'bg-[#E8EFE9] text-[#3A5A3E]',
    },
    mild: {
      label: 'เฝ้าระวังภาวะซีด',
      className: 'bg-[#FEF3C7] text-[#B45309]',
    },
    moderate: {
      label: 'ซีดปานกลาง • พบแพทย์',
      className: 'bg-[#FFE4E6] text-[#BE123C]',
    },
    missing: {
      label: 'ยังไม่มีผลเลือด',
      className: 'bg-[#F1F5F9] text-[#475569]',
    },
  }[assessment.overallStatus];

  const getMetricBadge = (status: 'normal' | 'mild' | 'moderate' | 'missing') => {
    if (status === 'normal') return { text: 'ปกติ', cls: 'text-[#3A5A3E] bg-[#E8EFE9]' };
    if (status === 'mild') return { text: 'ต่ำกว่าเกณฑ์', cls: 'text-[#B45309] bg-[#FEF3C7]' };
    if (status === 'moderate') return { text: 'ต่ำมาก', cls: 'text-[#BE123C] bg-[#FFE4E6]' };
    return { text: 'รอข้อมูล', cls: 'text-[#64748B] bg-white border border-gray-200' };
  };

  const hbBadge = getMetricBadge(assessment.hbStatus);
  const hctBadge = getMetricBadge(assessment.hctStatus);

  const foodArticle = articles.find((a) => a.id === 'food-3');
  const hbArticle = articles.find((a) => a.id === 'anemia-4');
  const selfCareArticle = articles.find((a) => a.id === 'anemia-9');

  return (
    <section
      id="dashboard-anemia-section"
      aria-label="ติดตามภาวะซีดและค่าความเข้มข้นเลือด"
      className="scroll-mt-20 bg-white rounded-3xl p-5 border border-[#E8EFE9] soft-shadow space-y-3.5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-gray-100">
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold text-[#2D3748] flex items-center gap-1.5 leading-snug">
            <Droplets className="w-4 h-4 text-[#E11D48] shrink-0" />
            <span>ติดตามภาวะซีด &amp; ค่าเลือด</span>
          </h3>
          <p className="text-[13px] text-[#718096] mt-0.5 leading-snug">
            ค่า Hb / Hct จากสมุดสีชมพู (ไตรมาสที่ {trimester})
          </p>
        </div>
        <span
          className={`text-[12px] font-bold px-2.5 py-1 rounded-full shrink-0 ${statusBadge.className}`}
        >
          {statusBadge.label}
        </span>
      </div>

      {/* Hb & Hct Value Cards */}
      <div className="grid grid-cols-2 gap-2.5">
        <div
          className={`p-3 rounded-2xl border ${
            assessment.hbStatus === 'moderate'
              ? 'bg-[#FFF1F2] border-[#FECDD3]'
              : assessment.hbStatus === 'mild'
              ? 'bg-[#FFFBEB] border-[#FDE68A]'
              : 'bg-[#FAF8F5] border-[#EFECE6]'
          }`}
        >
          <div className="flex items-center justify-between gap-1 mb-1">
            <span className="text-[13px] font-bold text-[#4A5568]">ค่า Hb</span>
            <span className={`text-[12px] font-bold px-1.5 py-0.5 rounded-md ${hbBadge.cls}`}>
              {hbBadge.text}
            </span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-extrabold text-[#2D3748] tabular-nums">
              {assessment.hb !== null ? assessment.hb.toFixed(1) : '--'}
            </span>
            <span className="text-[13px] text-[#64748B]">g/dL</span>
          </div>
          <p className="text-[12px] text-[#64748B] mt-1 tabular-nums">
            เกณฑ์ปกติ ≥ {assessment.hbThreshold.toFixed(1)} g/dL
          </p>
        </div>

        <div
          className={`p-3 rounded-2xl border ${
            assessment.hctStatus === 'moderate'
              ? 'bg-[#FFF1F2] border-[#FECDD3]'
              : assessment.hctStatus === 'mild'
              ? 'bg-[#FFFBEB] border-[#FDE68A]'
              : 'bg-[#FAF8F5] border-[#EFECE6]'
          }`}
        >
          <div className="flex items-center justify-between gap-1 mb-1">
            <span className="text-[13px] font-bold text-[#4A5568]">ค่า Hct</span>
            <span className={`text-[12px] font-bold px-1.5 py-0.5 rounded-md ${hctBadge.cls}`}>
              {hctBadge.text}
            </span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-extrabold text-[#2D3748] tabular-nums">
              {assessment.hct !== null ? assessment.hct.toFixed(1) : '--'}
            </span>
            <span className="text-[13px] text-[#64748B]">%</span>
          </div>
          <p className="text-[12px] text-[#64748B] mt-1 tabular-nums">
            เกณฑ์ปกติ ≥ {assessment.hctThreshold.toFixed(0)}%
          </p>
        </div>
      </div>

      {assessment.date && (
        <p className="text-[13px] text-[#64748B]">
          ผลตรวจล่าสุด: <strong className="text-[#3A5A3E]">{formatThaiDateFull(assessment.date)}</strong>
          {latestBloodLog?.note ? ` • ${latestBloodLog.note}` : ''}
        </p>
      )}

      {/* Quick Toggle Button for Recording / Updating Hb & Hct */}
      <button
        type="button"
        onClick={handleOpenForm}
        className="w-full min-h-[42px] py-2.5 px-3 rounded-2xl bg-[#F3F6F3] active:bg-[#E8EFE9] text-[#3A5A3E] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
      >
        <Plus className="w-4 h-4" />
        <span>
          {showForm
            ? 'ซ่อนช่องกรอกผลตรวจเลือด'
            : assessment.overallStatus === 'missing'
            ? 'บันทึกผลตรวจเลือด (Hb / Hct) จากสมุดสีชมพู'
            : 'อัปเดตผลตรวจเลือด (Hb / Hct) ล่าสุด'}
        </span>
      </button>

      {/* Inline Blood Value Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#DCE6DD] space-y-3"
        >
          {formError && (
            <div
              role="alert"
              className="p-2.5 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] text-[#BE123C] text-xs font-bold flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="blood-hb" className="text-[13px] font-bold text-[#4A5568] block mb-1">
                ค่า Hb (g/dL)
              </label>
              <input
                id="blood-hb"
                type="number"
                step="0.1"
                min="4"
                max="20"
                placeholder="เช่น 11.5"
                value={hbInput}
                onChange={(e) => setHbInput(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-sm font-bold tabular-nums focus:outline-none focus:border-[#7A9E7E]"
              />
            </div>

            <div>
              <label htmlFor="blood-hct" className="text-[13px] font-bold text-[#4A5568] block mb-1">
                ค่า Hct (%)
              </label>
              <input
                id="blood-hct"
                type="number"
                step="0.1"
                min="15"
                max="60"
                placeholder="เช่น 35.0"
                value={hctInput}
                onChange={(e) => setHctInput(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-sm font-bold tabular-nums focus:outline-none focus:border-[#7A9E7E]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="blood-note" className="text-[13px] font-bold text-[#4A5568] block mb-1">
              หมายเหตุ (ถ้ามี)
            </label>
            <input
              id="blood-note"
              type="text"
              placeholder="เช่น ผลเจาะเลือดช่วง 28 สัปดาห์"
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-xs focus:outline-none focus:border-[#7A9E7E]"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[44px] py-2.5 rounded-xl bg-[#7A9E7E] active:bg-[#638767] text-white font-bold text-xs shadow-xs flex items-center justify-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>บันทึกผลตรวจเลือด</span>
          </button>
        </form>
      )}

      {/* Tailored Care & Anemia Resolution Guidance (Detailed guidance only for abnormal blood values) */}
      {assessment.overallStatus === 'mild' || assessment.overallStatus === 'moderate' ? (
        <div
          className={`p-3.5 rounded-2xl border space-y-2.5 ${
            assessment.overallStatus === 'moderate'
              ? 'bg-[#FFF1F2] border-[#FECDD3]'
              : 'bg-[#FFFBEB] border-[#FDE68A]'
          }`}
        >
          <div className="flex items-start gap-2">
            <AlertTriangle
              className={`w-4 h-4 shrink-0 mt-0.5 ${
                assessment.overallStatus === 'moderate' ? 'text-[#BE123C]' : 'text-[#D97706]'
              }`}
            />
            <div className="text-xs leading-relaxed">
              <p
                className={`font-bold ${
                  assessment.overallStatus === 'moderate'
                    ? 'text-[#BE123C]'
                    : 'text-[#B45309]'
                }`}
              >
                {assessment.overallStatus === 'moderate'
                  ? 'ค่าเลือดต่ำระดับปานกลาง ควรพบสูติแพทย์เพื่อประเมินและปรับยา'
                  : 'ค่าเลือดต่ำกว่าเกณฑ์เล็กน้อย มาช่วยฟื้นฟูค่าเลือดกันค่ะ'}
              </p>
              <ul className="mt-1.5 space-y-1 text-[13px] text-[#4A5568]">
                {assessment.overallStatus === 'moderate' ? (
                  <>
                    <li>• นำผลตรวจปรึกษาสูติแพทย์เพื่อปรับการรักษา และตรวจค่าเลือดซ้ำใน 2–3 สัปดาห์</li>
                    <li>• หากเหนื่อยหอบ หน้ามืดเป็นลม หรือใจสั่น ควรรีบไปโรงพยาบาลทันที</li>
                    <li>• รับประทานยาวันละครั้งตอนเช้า ห่างจากนม แคลเซียม ยาลดกรด ชา และกาแฟ 2 ชม.</li>
                  </>
                ) : (
                  <>
                    <li>• รับประทานยาธาตุเหล็กวันละครั้งเวลาเช้า (หรือวันเว้นวันหากคลื่นไส้ตามแพทย์สั่ง)</li>
                    <li>• รับประทานคู่ผลไม้วิตามินซี/น้ำส้มครึ่งแก้ว เว้นนม แคลเซียม ยาลดกรด ชา กาแฟ 2 ชม.</li>
                    <li>• รับประทานเนื้อแดง ปลา ตับ สัปดาห์ละ ≥ 3 มื้อ ตรวจซ้ำใน 2–3 สัปดาห์ (ปกติแล้วรับประทานต่อ 3 เดือน)</li>
                  </>
                )}
              </ul>
            </div>
          </div>

          {/* Quick Links to Verified Anemia & Food Knowledge */}
          <div className="pt-1.5 grid grid-cols-2 gap-2">
            {foodArticle && (
              <button
                type="button"
                onClick={() => onOpenArticle(foodArticle)}
                className="min-h-[38px] px-2.5 py-2 rounded-xl bg-white border border-[#E8EFE9] text-[#3A5A3E] text-[13px] font-bold flex items-center justify-center gap-1.5 active:bg-[#F3F6F3]"
              >
                <Utensils className="w-3.5 h-3.5 text-[#567A5A] shrink-0" />
                <span className="truncate">อาหารบำรุงเลือดแก้ซีด</span>
              </button>
            )}
            {(hbArticle || selfCareArticle) && (
              <button
                type="button"
                onClick={() => onOpenArticle((hbArticle || selfCareArticle)!)}
                className="min-h-[38px] px-2.5 py-2 rounded-xl bg-white border border-[#E8EFE9] text-[#3A5A3E] text-[13px] font-bold flex items-center justify-center gap-1.5 active:bg-[#F3F6F3]"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#E11D48] shrink-0" />
                <span className="truncate">วิธีอ่านค่า Hb / Hct</span>
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onOpenAnemiaTab}
            className="w-full min-h-[36px] py-1.5 px-3 rounded-xl bg-white/80 active:bg-white text-[#3A5A3E] text-[13px] font-bold flex items-center justify-center gap-1 border border-[#E8EFE9]"
          >
            <span>อ่านคู่มือดูแลภาวะซีด 9 บทเรียน</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <div className="pt-1 flex items-center justify-between gap-2 text-[12px] text-[#64748B]">
            <span>อ้างอิง: RTCOG (OB 68-039, พ.ศ. 2568)</span>
            <a
              href="/assets/aistudio/1754468534_a1313bf4e47ba4bf4499_3a1194bc.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-bold text-[#3A5A3E] underline underline-offset-2 shrink-0"
            >
              <FileText className="w-3 h-3" />
              <span>เปิด PDF</span>
            </a>
          </div>
        </div>
      ) : (
        <div className="p-3 rounded-2xl bg-[#F0F7F1] border border-[#DCE6DD] flex items-center gap-2 text-xs text-[#3A5A3E]">
          <CheckCircle2 className="w-4 h-4 text-[#567A5A] shrink-0" />
          <span className="font-bold">
            {assessment.overallStatus === 'normal'
              ? 'ค่าความเข้มข้นเลือดอยู่ในเกณฑ์ปกติ ดูแลและตรวจซ้ำตามนัดนะคะ'
              : 'บันทึกค่า Hb / Hct จากสมุดสีชมพูเพื่อช่วยประเมินภาวะซีด'}
          </span>
        </div>
      )}
    </section>
  );
}
