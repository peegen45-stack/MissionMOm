import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Baby,
  Bell,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Info,
  Phone,
  Printer,
  ShieldAlert,
  Sliders,
  X,
} from 'lucide-react';
import { BabyFaceGrowthIcon, getBabyGrowthStageInfo } from './Illustrations';
import {
  DEFAULT_HOSPITAL_NAME,
  FETAL_GROWTH_DATA,
  FETAL_GROWTH_REFERENCES,
} from '../data/knowledgeData';
import type {
  AncAppointment,
  AppTab,
  HealthLog,
  InAppNotification,
  KnowledgeArticle,
  MomProfile,
  PregnancyDetails,
} from '../types/pregnancy';
import {
  calculatePregnancyBmi,
  calculatePregnancyDetails,
  formatThaiDate,
  formatThaiDateFull,
} from '../utils/pregnancy';

/* =========================================================
 * 1. Emergency Red-Flag Symptoms Modal
 * ========================================================= */
export function EmergencyModal({
  profile,
  onClose,
}: {
  profile: MomProfile;
  onClose: () => void;
}) {
  const redFlags = [
    {
      title: 'มีเลือดออกทางช่องคลอด',
      desc: 'ไม่ว่าจะปริมาณมากหรือน้อย หรือมีมูกเลือดปนก่อนกำหนดคลอด',
    },
    {
      title: 'ปวดท้องรุนแรง หรือท้องแข็งถี่สม่ำเสมอ',
      desc: 'ปวดบีบเกร็งหน้าท้องทุกๆ 5–10 นาที หรือปวดหน่วงหลังร้าวลงขา นอนพักแล้วไม่ทุเลา',
    },
    {
      title: 'มีน้ำใสไหลออกจากช่องคลอด (น้ำเดิน)',
      desc: 'ไหลคล้ายปัสสาวะแต่กลั้นไม่ได้ เสี่ยงต่อการติดเชื้อในโพรงมดลูก',
    },
    {
      title: 'ลูกดิ้นน้อยลง หรือไม่ดิ้นเลย',
      desc: 'ดิ้นน้อยกว่า 10 ครั้งใน 12 ชั่วโมง หรือ ≤ 3 ครั้ง/ชม. หลังมื้ออาหาร',
    },
    {
      title: 'ปวดศีรษะรุนแรง ตาพร่ามัว จุกแน่นลิ้นปี่',
      desc: 'ร่วมกับอาการบวมที่ใบหน้า มือ และเท้า (สัญญาณเตือนครรภ์เป็นพิษ)',
    },
    {
      title: 'มีไข้สูง หนาวสั่น หรือปัสสาวะแสบขัด',
      desc: 'อาจเกิดการติดเชื้อซึ่งส่งผลกระทบต่อทารกในครรภ์ (ห้ามใช้สมุนไพรรักษาเอง)',
    },
    {
      title: 'อาเจียนรุนแรงจนรับประทานอาหารและน้ำไม่ได้เลย',
      desc: 'หรือน้ำหนักลดมากกว่า 1 กิโลกรัม เสี่ยงต่อภาวะขาดน้ำและเกลือแร่รุนแรง',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="emergency-modal-title"
    >
      <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-[440px] w-full p-5 sm:p-6 shadow-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#ECEAE4] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#FFF1F2] text-[#BE123C] flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h2 id="emergency-modal-title" className="text-base sm:text-lg font-bold text-[#BE123C]">
                อาการผิดปกติที่ควรไปโรงพยาบาลทันที
              </h2>
              <p className="text-xs text-[#64746B]">
                หากพบอาการข้อใดข้อหนึ่ง ควรรีบไปพบแพทย์โดยไม่ต้องรอวันนัด
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างสัญญาณอันตราย"
            className="min-w-[40px] min-h-[40px] rounded-full bg-[#FAF8F5] hover:bg-[#ECEAE4] flex items-center justify-center text-[#4A584D]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="my-4 space-y-2.5 overflow-y-auto pr-1 flex-1">
          {redFlags.map((sign) => (
            <div
              key={sign.title}
              className="p-3.5 rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] flex items-start gap-2.5"
            >
              <AlertTriangle className="w-4 h-4 text-[#BE123C] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-[#881337]">
                  {sign.title}
                </h3>
                <p className="text-xs text-[#4A584D] mt-0.5 leading-snug">{sign.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-[#FAF8F5] p-3.5 rounded-2xl border border-[#ECEAE4] space-y-2.5 shrink-0">
          <p className="text-xs font-bold text-[#3F5D43]">
            ติดต่อขอความช่วยเหลือฉุกเฉิน:
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {profile.hospitalPhone.trim() ? (
              <a
                href={`tel:${profile.hospitalPhone.trim()}`}
                className="min-h-[44px] flex items-center justify-center gap-1.5 bg-[#BE123C] hover:bg-[#9F1239] text-white py-2.5 px-3 rounded-xl text-xs font-bold"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span>โทรโรงพยาบาล</span>
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="min-h-[44px] flex items-center justify-center gap-1.5 bg-gray-200 text-gray-500 py-2.5 px-3 rounded-xl text-xs font-bold cursor-not-allowed"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span>ยังไม่ได้ระบุเบอร์ รพ.</span>
              </button>
            )}
            <a
              href="tel:1669"
              className="min-h-[44px] flex items-center justify-center gap-1.5 bg-[#263229] hover:bg-black text-white py-2.5 px-3 rounded-xl text-xs font-bold"
            >
              <Phone className="w-4 h-4 shrink-0" />
              <span>สายด่วนฉุกเฉิน 1669</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
 * 2. Knowledge Article Detail Modal (6 Structured Sections + Verified Reference)
 * ========================================================= */
export function ArticleDetailModal({
  article,
  onClose,
}: {
  article: KnowledgeArticle;
  onClose: () => void;
}) {
  const categoryTitle =
    article.category === 'food'
      ? 'อาหารเป็นยาและโภชนาการ'
      : article.category === 'herb'
      ? 'สมุนไพรและการนวดประคบ'
      : article.category === 'trimester'
      ? 'การดูแลสุขภาพตามไตรมาส'
      : article.category === 'anemia'
      ? 'เจาะลึกภาวะโลหิตจาง'
      : article.category === 'postpartum'
      ? 'ดูแลหลังคลอดและบำรุงน้ำนม'
      : 'เตรียมพร้อมคลอดและดูแลเต้านม';

  const detailSectionHeading =
    article.detailHeading ||
    (article.recommendedFoods
      ? article.category === 'anemia'
        ? 'แนวทางปฏิบัติและเกณฑ์สำคัญ'
        : article.category === 'birthprep'
        ? 'แนวทางการเตรียมพร้อม'
        : 'ตัวอย่างอาหารที่เหมาะสม'
      : 'วิธีใช้หรือรูปแบบการใช้');
  const symptomSectionHeading =
    article.symptomHeading || (article.symptom ? 'อาการหรือปัญหาที่พบ' : 'สรรพคุณตามข้อมูลอ้างอิง');
  const preparationSectionHeading =
    article.preparationHeading ||
    (article.category === 'anemia'
      ? 'แนวทางการติดตามผลและปฏิบัติตัว'
      : article.category === 'food'
      ? 'วิธีการรับประทานหรือการเตรียมอาหาร'
      : 'แนวทางการดูแลตนเอง');
  const precautionsSectionHeading =
    article.precautionsHeading || 'ข้อควรระวังสำหรับหญิงตั้งครรภ์';

  const renderLeadInLine = (line: string, strongClass = 'font-semibold text-[#263229]') => {
    const colonIdx = line.indexOf(':');
    if (colonIdx > 1 && colonIdx <= 44 && !line.slice(0, colonIdx).includes('http')) {
      const label = line.slice(0, colonIdx + 1);
      const rest = line.slice(colonIdx + 1).trimStart();
      return (
        <>
          <strong className={strongClass}>{label}</strong> {rest}
        </>
      );
    }
    return line;
  };

  const renderReadableText = (
    text: string,
    textClass = 'text-[14.5px] sm:text-[15px] text-[#3F4D42] leading-[1.75]',
    bulletClass = 'text-[#5F8263]',
    strongClass = 'font-semibold text-[#263229]'
  ) => {
    const lines = text
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length <= 1) {
      return <p className={textClass}>{renderLeadInLine(lines[0] || text, strongClass)}</p>;
    }

    return (
      <ul className="space-y-2.5">
        {lines.map((rawLine) => {
          const isBullet = rawLine.startsWith('• ') || rawLine.startsWith('- ');
          const cleanLine = isBullet ? rawLine.slice(2).trim() : rawLine;
          return (
            <li key={rawLine} className={`flex items-start gap-2.5 ${textClass}`}>
              <span
                className={`mt-[10px] w-1.5 h-1.5 rounded-full shrink-0 ${
                  bulletClass === 'text-[#B45309]' ? 'bg-[#B45309]' : 'bg-[#5F8263]'
                }`}
                aria-hidden="true"
              />
              <span className="flex-1">{renderLeadInLine(cleanLine, strongClass)}</span>
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-modal-title"
    >
      <div className="bg-[#FCFBF8] rounded-t-3xl sm:rounded-3xl max-w-[540px] w-full p-5 sm:p-7 shadow-2xl max-h-[92vh] flex flex-col">
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#ECEAE4] shrink-0">
          <div className="space-y-1.5 min-w-0">
            <p className="text-xs sm:text-[13px] font-semibold text-[#4E6E52]">
              {categoryTitle} ·{' '}
              {article.category === 'postpartum'
                ? 'ระยะหลังคลอด'
                : `ไตรมาส ${article.trimester.join(', ')}`}
            </p>
            <h2
              id="article-modal-title"
              className="text-lg sm:text-[21px] font-bold text-[#263229] leading-snug text-balance"
            >
              {article.title}
            </h2>
            {article.matchedSymptoms && article.matchedSymptoms.length > 0 && (
              <p className="text-[13px] font-medium text-[#64748B]">
                เชื่อมโยงอาการเช็กอิน: {article.matchedSymptoms.join(' · ')}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดบทความ"
            className="min-w-[44px] min-h-[44px] rounded-full bg-[#F1EFEA] hover:bg-[#E5E2DA] flex items-center justify-center text-[#3F4D42] shrink-0 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5 overflow-y-auto pr-1.5 flex-1">
          {article.herbName && (
            <div className="p-4 rounded-2xl bg-[#EFF5F0] border border-[#D5E3D7] grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-[#556358] block text-xs">ชื่อสมุนไพร</span>
                <strong className="text-[#3F5D43]">{article.herbName}</strong>
              </div>
              {article.partUsed && (
                <div>
                  <span className="text-[#556358] block text-xs">ส่วนที่ใช้</span>
                  <strong className="text-[#263229]">{article.partUsed}</strong>
                </div>
              )}
            </div>
          )}

          {/* 1. อาการหรือปัญหาที่พบ / สรรพคุณตามข้อมูลอ้างอิง */}
          <div className="space-y-2.5">
            <h3 className="text-[15px] sm:text-base font-bold text-[#355239]">
              1. {symptomSectionHeading}
            </h3>
            {renderReadableText(article.symptom || article.properties || '')}
          </div>

          {/* 2. ความรู้ตามหลักการแพทย์แผนไทย */}
          {article.thaiMedicineTheory && (
            <div className="pt-4 border-t border-[#ECEAE4] space-y-2.5">
              <h3 className="text-[15px] sm:text-base font-bold text-[#355239]">
                2. ความรู้ตามหลักการแพทย์แผนไทย
              </h3>
              <div className="bg-white p-4 rounded-2xl border border-[#ECEAE4]">
                {renderReadableText(article.thaiMedicineTheory)}
              </div>
            </div>
          )}

          {/* 3. ตัวอย่างอาหารที่เหมาะสม / แนวทางปฏิบัติ */}
          <div className="pt-4 border-t border-[#ECEAE4] space-y-3">
            <h3 className="text-[15px] sm:text-base font-bold text-[#355239]">
              {article.thaiMedicineTheory ? '3.' : '2.'} {detailSectionHeading}
            </h3>
            {article.recommendedFoods ? (
              <ul className="space-y-3">
                {article.recommendedFoods.map((food) => (
                  <li
                    key={food}
                    className="flex items-start gap-2.5 text-[14.5px] sm:text-[15px] text-[#3F4D42] leading-[1.75]"
                  >
                    <CheckCircle2 className="w-[18px] h-[18px] text-[#5F8263] shrink-0 mt-1" />
                    <span className="flex-1">{renderLeadInLine(food)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              renderReadableText(article.usage || '')
            )}
          </div>

          {/* 4. ข้อแนะนำการปฏิบัติตัว / วิธีการเตรียม */}
          {article.preparation && (
            <div className="pt-4 border-t border-[#ECEAE4] space-y-2.5">
              <h3 className="text-[15px] sm:text-base font-bold text-[#355239]">
                {article.thaiMedicineTheory ? '4.' : '3.'} {preparationSectionHeading}
              </h3>
              {renderReadableText(article.preparation)}
            </div>
          )}

          {/* 5. ข้อควรระวัง */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#FEF9EC] border border-[#F5E1A4] space-y-2.5">
            <h3 className="text-[15px] font-bold text-[#9A5B0B] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{precautionsSectionHeading}</span>
            </h3>
            {renderReadableText(
              article.precautions,
              'text-[14px] sm:text-[14.5px] text-[#784609] leading-[1.75]',
              'text-[#B45309]',
              'font-bold text-[#784609]'
            )}
          </div>

          {/* 6. แหล่งอ้างอิงที่ตรวจสอบได้ */}
          <div className="p-4 rounded-2xl bg-white border border-[#ECEAE4] space-y-1.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-bold text-[#263229] flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#5F8263]" />
                <span>แหล่งอ้างอิงที่ตรวจสอบได้</span>
              </span>
              <span
                className={`text-xs font-semibold ${
                  article.reference.verified ? 'text-[#3F5D43]' : 'text-[#B45309]'
                }`}
              >
                {article.reference.verified
                  ? 'ตรวจสอบจากเอกสารวิชาการแล้ว'
                  : 'รอการตรวจสอบข้อมูลจากแหล่งวิชาการ'}
              </span>
            </div>

            {article.reference.verified ? (
              <div className="text-xs sm:text-[13px] text-[#556358] space-y-1">
                <p className="font-semibold text-[#263229] leading-relaxed">
                  เอกสาร: {article.reference.docName}
                </p>
                <p>
                  หน่วยงาน: {article.reference.org} · ปีที่เผยแพร่ พ.ศ. {article.reference.year}
                </p>
                {(article.reference.localUrl || article.reference.url) && (
                  <div className="flex flex-wrap items-center gap-3 pt-1.5">
                    {article.reference.localUrl && (
                      <a
                        href={article.reference.localUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#3F5D43] font-bold underline underline-offset-2"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>เปิดเอกสาร PDF ต้นฉบับ</span>
                      </a>
                    )}
                    {article.reference.url && (
                      <a
                        href={article.reference.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#3F5D43] font-semibold underline underline-offset-2"
                      >
                        <span>
                          {article.reference.url.includes('drive.google.com')
                            ? 'เปิดโฟลเดอร์เอกสารอ้างอิง (Google Drive)'
                            : 'เว็บไซต์หน่วยงานต้นฉบับ'}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-[#9A5B0B]">
                รอการตรวจสอบข้อมูลจากแหล่งวิชาการ
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-[#ECEAE4] shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[48px] py-2.5 rounded-2xl bg-[#5F8263] hover:bg-[#4D6D51] text-white font-bold text-[15px] transition-colors"
          >
            ปิดหน้าต่างบทความ
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
 * 3. Notifications Drawer
 * ========================================================= */
export function NotificationsDrawer({
  notifications,
  onSelectNotification,
  onGoToSettings,
  onClose,
}: {
  notifications: InAppNotification[];
  onSelectNotification: (n: InAppNotification) => void;
  onGoToSettings: () => void;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notif-drawer-title"
    >
      <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-[440px] w-full p-5 sm:p-6 shadow-2xl max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between pb-3 border-b border-[#ECEAE4] shrink-0">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-[#5F8263]" />
            <h2 id="notif-drawer-title" className="text-base font-bold text-[#263229]">
              การแจ้งเตือนของคุณแม่
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างการแจ้งเตือน"
            className="min-w-[40px] min-h-[40px] rounded-full bg-[#FAF8F5] hover:bg-[#ECEAE4] flex items-center justify-center text-[#4A584D]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-3 p-3 rounded-2xl bg-[#EFF5F0] text-xs text-[#4A584D] flex items-start gap-2 shrink-0">
          <Info className="w-4 h-4 text-[#5F8263] shrink-0 mt-0.5" />
          <span>
            แสดงการแจ้งเตือนภายในแอป (In-App Notification) เนื่องจากเว็บเบราว์เซอร์ไม่ส่ง Push Notification เมื่อปิดหน้าจอ สามารถเปิด/ปิดแต่ละหัวข้อได้ในหน้าตั้งค่า
          </span>
        </div>

        <div className="mt-4 space-y-2.5 overflow-y-auto flex-1 pr-1">
          {notifications.length === 0 ? (
            <div className="text-center py-10 text-[#64746B]">
              <Bell className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-xs">ไม่มีการแจ้งเตือนใหม่ในขณะนี้</p>
            </div>
          ) : (
            notifications.map((n) => (
              <button
                type="button"
                key={n.id}
                onClick={() => onSelectNotification(n)}
                className="w-full text-left p-3.5 rounded-2xl bg-[#FAF8F5] hover:bg-[#EFF5F0] border border-[#ECEAE4] transition-colors flex items-start justify-between gap-2"
              >
                <div className="space-y-1">
                  <span
                    className={`text-[13px] font-bold block ${
                      n.priority === 'amber'
                        ? 'text-[#B45309]'
                        : n.priority === 'pink'
                        ? 'text-[#9D2651]'
                        : 'text-[#3F5D43]'
                    }`}
                  >
                    {n.badgeText}
                  </span>
                  <h3 className="text-xs sm:text-sm font-bold text-[#263229]">{n.title}</h3>
                  <p className="text-xs text-[#64746B]">{n.desc}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-[#8A998D] shrink-0 mt-1" />
              </button>
            ))
          )}
        </div>

        <button
          type="button"
          onClick={onGoToSettings}
          className="mt-4 w-full min-h-[44px] py-2.5 rounded-2xl border border-[#5F8263] text-[#3F5D43] font-bold text-xs hover:bg-[#EFF5F0] flex items-center justify-center gap-1.5 shrink-0"
        >
          <Sliders className="w-4 h-4" />
          <span>ตั้งค่าการแจ้งเตือน</span>
        </button>
      </div>
    </div>
  );
}

/* =========================================================
 * 4. Quick Setup Modal (Customize Profile & Gestational Age)
 * ========================================================= */
export function QuickSetupModal({
  profile,
  onSave,
  onClose,
}: {
  profile: MomProfile;
  onSave: (next: MomProfile) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(profile.name);
  const [calcMethod, setCalcMethod] = useState<'lmp' | 'edd' | 'ga'>('ga');
  const currentDetails = useMemo(
    () => calculatePregnancyDetails(profile.lmpDate, profile.customEdd || null),
    [profile.lmpDate, profile.customEdd]
  );
  const [gaWeeks, setGaWeeks] = useState(String(currentDetails.weeks));
  const [gaDays, setGaDays] = useState(String(currentDetails.days));
  const [lmpDate, setLmpDate] = useState(profile.lmpDate);
  const [eddDate, setEddDate] = useState(
    profile.customEdd || currentDetails.eddDate.toISOString().split('T')[0]
  );
  const [hospitalName, setHospitalName] = useState(
    profile.hospitalName || DEFAULT_HOSPITAL_NAME
  );
  const [hospitalPhone, setHospitalPhone] = useState(profile.hospitalPhone || '');

  const preview = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (calcMethod === 'ga') {
      const w = Math.max(0, Math.min(42, parseInt(gaWeeks || '0', 10)));
      const d = Math.max(0, Math.min(6, parseInt(gaDays || '0', 10)));
      const lmp = new Date(today.getTime() - (w * 7 + d) * 24 * 60 * 60 * 1000);
      const lmpStr = lmp.toISOString().split('T')[0];
      return {
        ...calculatePregnancyDetails(lmpStr, null),
        finalLmp: lmpStr,
        finalEdd: '',
      };
    }
    if (calcMethod === 'edd' && eddDate) {
      const calc = calculatePregnancyDetails(profile.lmpDate, eddDate);
      return {
        ...calc,
        finalLmp: calc.lmpDate.toISOString().split('T')[0],
        finalEdd: eddDate,
      };
    }
    return {
      ...calculatePregnancyDetails(lmpDate, null),
      finalLmp: lmpDate,
      finalEdd: '',
    };
  }, [calcMethod, gaWeeks, gaDays, eddDate, lmpDate, profile.lmpDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      ...profile,
      name: name.trim(),
      lmpDate: preview.finalLmp,
      customEdd: preview.finalEdd,
      hospitalName: hospitalName.trim(),
      hospitalPhone: hospitalPhone.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-setup-title"
    >
      <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-[440px] w-full p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-[#ECEAE4]">
          <h2 id="quick-setup-title" className="text-base font-bold text-[#263229]">
            ตั้งค่าข้อมูลของคุณแม่
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างตั้งค่า"
            className="min-w-[40px] min-h-[40px] rounded-full bg-[#FAF8F5] flex items-center justify-center text-[#4A584D]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs sm:text-sm">
          <div>
            <label htmlFor="qs-name" className="font-bold text-[#263229] block mb-1">
              ชื่อเรียกของคุณแม่ *
            </label>
            <input
              id="qs-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#CBD5CD]"
              required
            />
          </div>

          <div>
            <span className="font-bold text-[#263229] block mb-1.5">
              วิธีระบุอายุครรภ์
            </span>
            <div className="grid grid-cols-3 gap-1 bg-[#EFF5F0] p-1 rounded-xl mb-2.5">
              {(
                [
                  { id: 'ga', label: 'สัปดาห์/วัน' },
                  { id: 'edd', label: 'วันกำหนดคลอด' },
                  { id: 'lmp', label: 'ประจำเดือนล่าสุด' },
                ] as const
              ).map((m) => (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => setCalcMethod(m.id)}
                  className={`min-h-[36px] rounded-lg text-xs font-bold ${
                    calcMethod === m.id ? 'bg-white text-[#3F5D43] shadow-xs' : 'text-[#556358]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {calcMethod === 'ga' && (
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="qs-weeks" className="text-xs text-[#64746B] block mb-1">
                    สัปดาห์ (1–40)
                  </label>
                  <input
                    id="qs-weeks"
                    type="number"
                    min="1"
                    max="42"
                    value={gaWeeks}
                    onChange={(e) => setGaWeeks(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#CBD5CD] tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="qs-days" className="text-xs text-[#64746B] block mb-1">
                    วัน (0–6)
                  </label>
                  <input
                    id="qs-days"
                    type="number"
                    min="0"
                    max="6"
                    value={gaDays}
                    onChange={(e) => setGaDays(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#CBD5CD] tabular-nums"
                  />
                </div>
              </div>
            )}

            {calcMethod === 'edd' && (
              <div className="min-w-0">
                <input
                  type="date"
                  aria-label="วันกำหนดคลอด"
                  value={eddDate}
                  onChange={(e) => setEddDate(e.target.value)}
                  className="block w-full min-w-0 max-w-full box-border appearance-none min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#CBD5CD]"
                />
              </div>
            )}

            {calcMethod === 'lmp' && (
              <div className="min-w-0">
                <input
                  type="date"
                  aria-label="วันแรกของประจำเดือนครั้งสุดท้าย"
                  value={lmpDate}
                  onChange={(e) => setLmpDate(e.target.value)}
                  className="block w-full min-w-0 max-w-full box-border appearance-none min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#CBD5CD]"
                />
              </div>
            )}

            <div className="mt-2.5 p-3 rounded-xl bg-[#EFF5F0] text-xs flex justify-between">
              <span className="font-bold text-[#3F5D43]">
                {preview.weeks} สัปดาห์ {preview.days} วัน (ไตรมาส {preview.trimester})
              </span>
              <span className="font-bold text-[#9D2651]">
                คลอด {formatThaiDate(preview.eddDate)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="qs-hosp" className="font-bold text-[#263229] block mb-1">
                โรงพยาบาลที่ฝากครรภ์
              </label>
              <input
                id="qs-hosp"
                type="text"
                placeholder="ระบุชื่อ รพ. (ถ้ามี)"
                value={hospitalName}
                onChange={(e) => setHospitalName(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#CBD5CD]"
              />
            </div>
            <div>
              <label htmlFor="qs-hphone" className="font-bold text-[#263229] block mb-1">
                เบอร์โรงพยาบาล
              </label>
              <input
                id="qs-hphone"
                type="tel"
                placeholder="เช่น 039-xxx-xxx (ถ้ามี)"
                value={hospitalPhone}
                onChange={(e) => setHospitalPhone(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#CBD5CD] tabular-nums"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] py-3 rounded-2xl bg-[#5F8263] hover:bg-[#4D6D51] text-white font-bold text-sm"
          >
            บันทึกและอัปเดตแดชบอร์ด
          </button>
        </form>
      </div>
    </div>
  );
}

/* =========================================================
 * 5. Printable PDF Report Modal
 * ========================================================= */
export function PdfReportModal({
  profile,
  pregInfo,
  appointments,
  healthLogs,
  onClose,
}: {
  profile: MomProfile;
  pregInfo: PregnancyDetails;
  appointments: AncAppointment[];
  healthLogs: HealthLog[];
  onClose: () => void;
}) {
  const todayFormatted = formatThaiDateFull(new Date().toISOString().split('T')[0]);
  const weightLogs = healthLogs.filter((l) => l.weight > 0);
  const latestWeight =
    weightLogs.length > 0 ? weightLogs[weightLogs.length - 1].weight : null;
  const weightGain =
    latestWeight !== null && profile.prePregnancyWeight > 0
      ? (latestWeight - profile.prePregnancyWeight).toFixed(1)
      : null;
  const bmiInfo = calculatePregnancyBmi(
    profile.prePregnancyWeight,
    profile.height,
    latestWeight
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-report-title"
    >
      <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-[460px] w-full p-5 shadow-2xl max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between pb-3 border-b border-[#ECEAE4] shrink-0 no-print">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#EFF5F0] text-[#3F5D43] flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 id="pdf-report-title" className="text-sm font-bold text-[#263229]">
                รายงานสรุปการฝากครรภ์และสุขภาพ (PDF)
              </h2>
              <p className="text-xs text-[#64746B]">
                สำหรับยื่นให้แพทย์ดูหรือบันทึกเก็บไว้
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้ารายงาน"
            className="min-w-[40px] min-h-[40px] rounded-full bg-[#FAF8F5] flex items-center justify-center text-[#4A584D]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div
          id="pdf-report-printable"
          className="mt-3 p-4 rounded-2xl border border-[#DCE4DD] bg-white overflow-y-auto flex-1 space-y-4 text-xs text-[#263229]"
        >
          <div className="border-b-2 border-[#3F5D43] pb-3 flex items-start justify-between">
            <div>
              <h1 className="text-base font-bold text-[#3F5D43]">
                รายงานสรุปการดูแลสุขภาพหญิงตั้งครรภ์
              </h1>
              <p className="text-[13px] text-[#64746B]">
                MISSION MOM — ภารกิจคุณแม่ ด้วยภูมิปัญญาไทย
              </p>
            </div>
            <div className="text-right text-[13px] text-[#64746B]">
              <p>วันที่ออกรายงาน</p>
              <p className="font-bold text-[#263229]">{todayFormatted}</p>
            </div>
          </div>

          <div className="bg-[#FAF8F5] p-3 rounded-xl border border-[#ECEAE4] space-y-1.5">
            <h3 className="font-bold text-[#3F5D43] text-xs border-b border-[#ECEAE4] pb-1">
              1. ข้อมูลพื้นฐานและการตั้งครรภ์
            </h3>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[13px]">
              <p>
                ชื่อคุณแม่: <strong>{profile.name || '-'}</strong>
              </p>
              <p>
                หมู่เลือด: <strong>{profile.bloodType || '-'}</strong>
              </p>
              <p>
                อายุครรภ์:{' '}
                <strong>
                  {pregInfo.weeks} สัปดาห์ {pregInfo.days} วัน (ไตรมาส {pregInfo.trimester})
                </strong>
              </p>
              <p>
                วันกำหนดคลอด: <strong>{formatThaiDate(pregInfo.eddDate)}</strong>
              </p>
              <p>
                นน.ก่อนตั้งครรภ์:{' '}
                <strong>
                  {profile.prePregnancyWeight > 0 ? `${profile.prePregnancyWeight} กก.` : '-'}
                </strong>
              </p>
              <p>
                นน.ล่าสุด:{' '}
                <strong>
                  {latestWeight !== null
                    ? `${latestWeight} กก.${
                        weightGain !== null
                          ? ` (${Number(weightGain) >= 0 ? `+${weightGain}` : weightGain} กก.)`
                          : ''
                      }`
                    : '-'}
                </strong>
              </p>
              <p>
                ส่วนสูง:{' '}
                <strong>{profile.height > 0 ? `${profile.height} ซม.` : '-'}</strong>
              </p>
              <p>
                BMI ก่อนตั้งครรภ์:{' '}
                <strong>
                  {bmiInfo.bmi !== null
                    ? `${bmiInfo.bmi.toFixed(1)} (${bmiInfo.label})`
                    : '-'}
                </strong>
              </p>
              <p className="col-span-2">
                โรงพยาบาล: <strong>{profile.hospitalName || '-'}</strong>
              </p>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-[#3F5D43] text-xs mb-1.5">
              2. บันทึกน้ำหนัก ความดันโลหิต และอาการ ({healthLogs.length} ครั้ง)
            </h3>
            <table className="w-full border-collapse border border-[#CBD5CD] text-[12px]">
              <thead>
                <tr className="bg-[#EFF5F0] text-[#3F5D43]">
                  <th className="border border-[#CBD5CD] p-1.5 text-left">วันที่</th>
                  <th className="border border-[#CBD5CD] p-1.5 text-center">นน.</th>
                  <th className="border border-[#CBD5CD] p-1.5 text-center">ความดัน</th>
                  <th className="border border-[#CBD5CD] p-1.5 text-center">ลูกดิ้น</th>
                  <th className="border border-[#CBD5CD] p-1.5 text-left">อาการ</th>
                </tr>
              </thead>
              <tbody>
                {healthLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="border border-[#CBD5CD] p-2.5 text-center text-[#64746B]">
                      ยังไม่มีบันทึกข้อมูลสุขภาพ
                    </td>
                  </tr>
                ) : (
                  [...healthLogs]
                    .reverse()
                    .slice(0, 12)
                    .map((log) => (
                      <tr key={log.id}>
                        <td className="border border-[#CBD5CD] p-1.5 whitespace-nowrap">
                          {formatThaiDate(new Date(log.date))}
                        </td>
                        <td className="border border-[#CBD5CD] p-1.5 text-center font-semibold tabular-nums">
                          {log.weight > 0 ? log.weight : '-'}
                        </td>
                        <td className="border border-[#CBD5CD] p-1.5 text-center tabular-nums">
                          {log.bpSys && log.bpDia ? `${log.bpSys}/${log.bpDia}` : '-'}
                        </td>
                        <td className="border border-[#CBD5CD] p-1.5 text-center tabular-nums">
                          {log.fetalKicks > 0 ? `${log.fetalKicks} ครั้ง` : '-'}
                        </td>
                        <td className="border border-[#CBD5CD] p-1.5">
                          {log.symptoms.join(', ')} {log.note ? `(${log.note})` : ''}
                        </td>
                      </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>

          <div>
            <h3 className="font-bold text-[#3F5D43] text-xs mb-1.5">
              3. รายการนัดหมายฝากครรภ์ ({appointments.length} รายการ)
            </h3>
            <table className="w-full border-collapse border border-[#CBD5CD] text-[12px]">
              <thead>
                <tr className="bg-[#EFF5F0] text-[#3F5D43]">
                  <th className="border border-[#CBD5CD] p-1.5 text-left">วัน/เวลา</th>
                  <th className="border border-[#CBD5CD] p-1.5 text-left">หัวข้อการตรวจ</th>
                  <th className="border border-[#CBD5CD] p-1.5 text-left">สถานที่</th>
                </tr>
              </thead>
              <tbody>
                {appointments.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="border border-[#CBD5CD] p-2.5 text-center text-[#64746B]">
                      ยังไม่มีรายการนัดหมายฝากครรภ์
                    </td>
                  </tr>
                ) : (
                  [...appointments]
                    .sort((a, b) => a.date.localeCompare(b.date))
                    .map((apt) => (
                      <tr key={apt.id}>
                        <td className="border border-[#CBD5CD] p-1.5 whitespace-nowrap">
                          {formatThaiDate(new Date(apt.date))} ({apt.time})
                        </td>
                        <td className="border border-[#CBD5CD] p-1.5 font-semibold">
                          {apt.title}
                        </td>
                        <td className="border border-[#CBD5CD] p-1.5">{apt.location}</td>
                      </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-[#ECEAE4] flex gap-2 shrink-0 no-print">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[44px] py-2.5 rounded-2xl bg-[#FAF8F5] text-[#263229] font-bold text-xs border border-[#DCE4DD]"
          >
            ปิดหน้าต่าง
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-[2] min-h-[44px] py-2.5 rounded-2xl bg-[#3F5D43] text-white font-bold text-xs flex items-center justify-center gap-2"
          >
            <Printer className="w-4 h-4" />
            <span>บันทึกเป็น PDF / พิมพ์เอกสาร</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
 * 6. Fetal Development Detail & References Modal
 * ========================================================= */
export function FetalDetailModal({
  pregInfo,
  onClose,
}: {
  pregInfo: PregnancyDetails;
  onClose: () => void;
}) {
  const initialWeek = Math.min(40, Math.max(1, pregInfo.fetalInfo.week || 1));
  const [selectedWeek, setSelectedWeek] = useState<number>(initialWeek);

  const stage = FETAL_GROWTH_DATA[selectedWeek] || pregInfo.fetalInfo;
  const stageTrimester: 1 | 2 | 3 =
    selectedWeek >= 28 ? 3 : selectedWeek >= 14 ? 2 : 1;
  const references = FETAL_GROWTH_REFERENCES[stageTrimester];
  const isCurrentWeek = selectedWeek === initialWeek;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fetal-detail-title"
    >
      <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-[440px] w-full p-5 sm:p-6 shadow-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-[#ECEAE4] shrink-0">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[13px] font-bold px-2.5 py-0.5 rounded-full bg-[#EFF5F0] text-[#3F5D43] tabular-nums">
                ไตรมาสที่ {stageTrimester} • สัปดาห์ที่ {stage.week}
              </span>
              {isCurrentWeek && (
                <span className="text-[13px] font-bold px-2.5 py-0.5 rounded-full bg-[#FDF2F8] text-[#BE185D]">
                  สัปดาห์ปัจจุบัน
                </span>
              )}
            </div>
            <h2
              id="fetal-detail-title"
              className="text-base sm:text-lg font-bold text-[#263229] leading-snug"
            >
              {stage.title || `พัฒนาการลูกน้อยสัปดาห์ที่ ${stage.week}`}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างพัฒนาการลูกน้อย"
            className="min-w-[40px] min-h-[40px] rounded-full bg-[#FAF8F5] hover:bg-[#ECEAE4] flex items-center justify-center text-[#4A584D] shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Week Navigation Bar */}
        <div className="mt-3 flex items-center justify-between gap-2 bg-[#FAF8F5] border border-[#ECEAE4] rounded-2xl p-1.5 shrink-0">
          <button
            type="button"
            disabled={selectedWeek <= 1}
            onClick={() => setSelectedWeek((w) => Math.max(1, w - 1))}
            className="min-h-[36px] px-2.5 rounded-xl bg-white border border-[#E8EFE9] text-xs font-bold text-[#3A5A3E] disabled:opacity-40 flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>สัปดาห์ก่อน</span>
          </button>

          <div className="text-center">
            <span className="text-xs font-bold text-[#263229] tabular-nums">
              สัปดาห์ที่ {selectedWeek} / 40
            </span>
            {!isCurrentWeek && (
              <button
                type="button"
                onClick={() => setSelectedWeek(initialWeek)}
                className="block mx-auto text-[12px] font-bold text-[#BE185D] underline underline-offset-2"
              >
                กลับสัปดาห์ปัจจุบัน ({initialWeek})
              </button>
            )}
          </div>

          <button
            type="button"
            disabled={selectedWeek >= 40}
            onClick={() => setSelectedWeek((w) => Math.min(40, w + 1))}
            className="min-h-[36px] px-2.5 rounded-xl bg-white border border-[#E8EFE9] text-xs font-bold text-[#3A5A3E] disabled:opacity-40 flex items-center gap-1"
          >
            <span>สัปดาห์ถัดไป</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="mt-4 space-y-4 overflow-y-auto pr-1 flex-1 text-xs sm:text-sm text-[#364339] leading-relaxed">
          {/* Smiling Baby Growth Visual */}
          {(() => {
            const growthStage = getBabyGrowthStageInfo(stage.week);
            return (
              <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-gradient-to-r from-[#FDF2F8] to-[#FAF8F5] border border-[#FBCFE8]">
                <div className="w-24 h-24 rounded-2xl bg-white/95 flex items-center justify-center shrink-0 shadow-xs">
                  <BabyFaceGrowthIcon week={stage.week} className="w-20 h-20" />
                </div>
                <div className="min-w-0 space-y-1">
                  <span className="text-[12px] font-bold text-[#9D2651] block tabular-nums">
                    ระยะที่ {growthStage.stage} ({growthStage.rangeLabel}) • {growthStage.title}
                  </span>
                  <p className="text-sm font-bold text-[#263229] leading-snug">
                    ขนาดเทียบเท่า {stage.size}
                  </p>
                  <p className="text-[12px] text-[#556358]">
                    {growthStage.cordNote}
                  </p>
                </div>
              </div>
            );
          })()}

          {/* Measurements Summary */}
          <div
            className={`grid gap-2 ${
              stage.length && stage.weight
                ? 'grid-cols-3'
                : stage.length || stage.weight
                ? 'grid-cols-2'
                : 'grid-cols-1'
            }`}
          >
            <div className="p-2.5 rounded-2xl bg-[#FDF2F8] border border-[#FBCFE8] text-center">
              <span className="text-[12px] text-[#9D2651] block">ขนาดเทียบเท่า</span>
              <strong className="text-xs font-bold text-[#831843] mt-0.5 block leading-tight">
                {stage.size}
              </strong>
            </div>
            {stage.length && (
              <div className="p-2.5 rounded-2xl bg-[#EFF5F0] border border-[#D5E3D7] text-center">
                <span className="text-[12px] text-[#556358] block">ความยาวโดยประมาณ</span>
                <strong className="text-xs font-bold text-[#3F5D43] mt-0.5 block tabular-nums">
                  {stage.length}
                </strong>
              </div>
            )}
            {stage.weight && (
              <div className="p-2.5 rounded-2xl bg-[#FAF8F5] border border-[#ECEAE4] text-center">
                <span className="text-[12px] text-[#556358] block">น้ำหนักโดยประมาณ</span>
                <strong className="text-xs font-bold text-[#263229] mt-0.5 block tabular-nums">
                  {stage.weight}
                </strong>
              </div>
            )}
          </div>

          {/* Weekly Fetal Development Text */}
          <div className="space-y-1.5">
            <h3 className="text-xs sm:text-sm font-bold text-[#3F5D43] flex items-center gap-1.5">
              <Baby className="w-4 h-4 text-[#EC4899]" />
              <span>พัฒนาการลูกน้อยในสัปดาห์ที่ {stage.week}</span>
            </h3>
            <p className="text-xs sm:text-sm text-[#364339] bg-[#FAF8F5] p-3.5 rounded-2xl border border-[#ECEAE4] leading-relaxed">
              {stage.detail || stage.desc}
            </p>
          </div>

          {/* Reference */}
          <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#ECEAE4] space-y-2.5">
            <span className="text-xs font-bold text-[#263229] flex items-center gap-1.5">
              <Award className="w-4 h-4 text-[#5F8263]" />
              <span>แหล่งอ้างอิง</span>
            </span>

            <div className="space-y-2.5">
              {references.map((ref) => (
                <div
                  key={ref.docName}
                  className="p-3 rounded-xl bg-white border border-[#ECEAE4] space-y-1 text-xs"
                >
                  <p className="font-bold text-[#3F5D43] flex items-start gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{ref.title}</span>
                  </p>
                  <p className="font-semibold text-[#263229]">{ref.docName}</p>
                  <p className="text-[13px] text-[#556358]">
                    {ref.org} • {ref.year}
                  </p>
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 pt-0.5 text-[13px] text-[#3F5D43] font-bold underline underline-offset-2"
                  >
                    <span>เปิดอ่านเอกสารอ้างอิง</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-4 pt-3 border-t border-[#ECEAE4] shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[44px] py-2.5 rounded-2xl bg-[#5F8263] hover:bg-[#4D6D51] text-white font-bold text-sm"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
}
