import React from 'react';

/**
 * ภาพประกอบคุณแม่ตั้งครรภ์และธรรมชาติบำบัดสไตล์ Thai Wellness (Inline SVG)
 */
export function MomWellnessIllustration({ className = 'w-28 h-28' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="80" cy="80" r="72" fill="#F2F7F2" />
      <circle cx="80" cy="80" r="58" fill="#FCEFF4" />
      {/* Botanical leaves framing */}
      <path
        d="M28 106C28 82 44 64 58 58C52 78 44 98 28 106Z"
        fill="#A3C1A7"
        opacity="0.7"
      />
      <path
        d="M132 106C132 82 116 64 102 58C108 78 116 98 132 106Z"
        fill="#8BB090"
        opacity="0.7"
      />
      {/* Mother silhouette */}
      <circle cx="82" cy="46" r="14" fill="#F6D5C3" />
      <path
        d="M68 46C68 34 75 28 84 28C93 28 98 35 98 46C98 49 97 51 95 53C93 45 87 40 78 40C72 40 69 43 68 46Z"
        fill="#4A3B32"
      />
      <circle cx="96" cy="37" r="6" fill="#4A3B32" />
      {/* Mother dress and pregnant belly */}
      <path
        d="M68 64C62 72 56 88 56 108C56 122 66 132 82 132C98 132 106 120 106 104C106 90 100 74 92 64C88 60 72 60 68 64Z"
        fill="#5F8263"
      />
      {/* Gentle glowing heart over belly */}
      <circle cx="77" cy="98" r="14" fill="#FDE6EE" opacity="0.95" />
      <path
        d="M77 104.5C77 104.5 69 99.5 69 94.5C69 92 71 90 73.5 90C75 90 76.3 90.8 77 92C77.7 90.8 79 90 80.5 90C83 90 85 92 85 94.5C85 99.5 77 104.5 77 104.5Z"
        fill="#D86E92"
      />
      {/* Mother arm cradling belly */}
      <path
        d="M90 72C96 80 95 93 85 99"
        stroke="#F6D5C3"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * ภาพประกอบพัฒนาการทารกในครรภ์แยกตามไตรมาส
 */
export function FetalStageIllustration({
  trimester,
  className = 'w-20 h-20',
}: {
  trimester: 1 | 2 | 3;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="60" cy="60" r="54" fill="#FDF2F6" />
      <circle cx="60" cy="60" r="44" fill="#FFFFFF" stroke="#F4D8E2" strokeWidth="2" />
      {trimester === 1 && (
        <>
          {/* Early sprout & tiny bean */}
          <path d="M60 88V58" stroke="#7A9E7E" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M60 66C50 64 46 56 48 48C56 50 60 58 60 66Z" fill="#A3C1A7" />
          <path d="M60 60C70 58 74 50 72 42C64 44 60 52 60 60Z" fill="#7A9E7E" />
          <circle cx="60" cy="36" r="10" fill="#FBE3D3" />
        </>
      )}
      {trimester === 2 && (
        <>
          {/* Growing baby curled peacefully */}
          <circle cx="60" cy="44" r="14" fill="#FBE3D3" />
          <path
            d="M48 64C48 56 72 56 72 68C72 80 62 88 52 84C46 81 48 70 48 64Z"
            fill="#F6D5C3"
          />
          <path d="M55 43C56 41 58 41 59 43" stroke="#5D4B42" strokeWidth="2" strokeLinecap="round" />
          <path d="M63 43C64 41 66 41 67 43" stroke="#5D4B42" strokeWidth="2" strokeLinecap="round" />
          <circle cx="53" cy="47" r="2.5" fill="#EA8FA9" opacity="0.6" />
          <circle cx="68" cy="47" r="2.5" fill="#EA8FA9" opacity="0.6" />
          <path d="M58 50C60 52 62 52 64 50" stroke="#C95D82" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
      {trimester === 3 && (
        <>
          {/* Full-term happy baby face & gentle leaf crown */}
          <circle cx="60" cy="60" r="24" fill="#FBE3D3" />
          <path d="M51 57C52.5 54.5 55.5 54.5 57 57" stroke="#4A3B32" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M63 57C64.5 54.5 67.5 54.5 69 57" stroke="#4A3B32" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="49" cy="63" r="3.5" fill="#EA8FA9" opacity="0.6" />
          <circle cx="71" cy="63" r="3.5" fill="#EA8FA9" opacity="0.6" />
          <path d="M55 67C58 70.5 62 70.5 65 67" stroke="#C95D82" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M52 36C56 30 64 30 68 36" stroke="#7A9E7E" strokeWidth="3.5" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

/**
 * ภาพประกอบสมุนไพรไทยและอาหารเป็นยา
 */
export function HerbBowlIllustration({ className = 'w-16 h-16' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="48" cy="48" r="44" fill="#EFF5F0" />
      <path d="M48 48C48 34 58 24 70 24C70 36 60 48 48 48Z" fill="#6F9473" />
      <path d="M48 48C48 36 38 26 26 28C26 40 36 48 48 48Z" fill="#9BB99F" />
      <path d="M24 50H72C72 64 62 74 48 74C34 74 24 64 24 50Z" fill="#3F5D43" />
      <rect x="34" y="74" width="28" height="4" rx="2" fill="#2F4632" />
    </svg>
  );
}

export interface BabyGrowthStageInfo {
  stage: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  rangeLabel: string;
  title: string;
  cordNote: string;
}

export function getBabyGrowthStageInfo(week: number): BabyGrowthStageInfo {
  const w = Math.min(40, Math.max(1, Math.round(week || 1)));
  if (w <= 2) {
    return {
      stage: 1,
      rangeLabel: 'สัปดาห์ที่ 1–2',
      title: 'ระยะแบ่งเซลล์ (เล็กๆ กลมๆ)',
      cordNote: 'กลุ่มเซลล์ตัวอ่อนทรงกลมระยะเริ่มต้น เตรียมฝังตัวในโพรงมดลูก',
    };
  }
  if (w <= 4) {
    return {
      stage: 2,
      rangeLabel: 'สัปดาห์ที่ 3–4',
      title: 'ตัวอ่อนระยะแรกและถุงไข่แดง',
      cordNote: 'เริ่มสร้างตัวอ่อนโค้งมนพร้อมถุงไข่แดงกลมใสคอยหล่อเลี้ยง',
    };
  }
  if (w <= 7) {
    return {
      stage: 3,
      rangeLabel: 'สัปดาห์ที่ 5–7',
      title: 'ตัวอ่อนรูปตัว C และก้านสายสะดือ',
      cordNote: 'ลำตัวโค้งรูปตัว C ชัดเจนขึ้น เริ่มมีแขนขาจิ๋วและสายสะดือแรกเริ่ม',
    };
  }
  if (w <= 12) {
    return {
      stage: 4,
      rangeLabel: 'สัปดาห์ที่ 8–12',
      title: 'เริ่มเป็นรูปร่างทารกน้อย',
      cordNote: 'เห็นโครงหน้า แขน ขาชัดเจน พร้อมสายสะดือเกลียวพาสเทล',
    };
  }
  if (w <= 20) {
    return {
      stage: 5,
      rangeLabel: 'สัปดาห์ที่ 13–20',
      title: 'ทารกน้อยขดตัวสมส่วน',
      cordNote: 'แขนขายาวขึ้น ขยับตัวสบาย มีสายสะดือเกลียวเชื่อมคุณแม่',
    };
  }
  if (w <= 29) {
    return {
      stage: 6,
      rangeLabel: 'สัปดาห์ที่ 21–29',
      title: 'เริ่มมีแก้มยุ้ยและอ้วนขึ้น',
      cordNote: 'ผิวหนังเริ่มอิ่มเอิบ ขดตัวอบอุ่นพร้อมสายสะดือส่งสารอาหาร',
    };
  }
  return {
    stage: 7,
    rangeLabel: 'สัปดาห์ที่ 30–40',
    title: 'ทารกจ้ำม่ำสมบูรณ์ พร้อมคลอด',
    cordNote: 'ตัวโตเต็มที่ แก้มอิ่มน่ารัก และสายสะดืออุ่นใจจนถึงวันคลอด',
  };
}

/**
 * ภาพประกอบพัฒนาการทารกในครรภ์ 2D สไตล์พาสเทลน่ารัก 7 ระยะ (สัปดาห์ 1-40)
 * จากกลุ่มเซลล์กลมเล็กๆ (สัปดาห์ 1-2) -> ตัวอ่อนมีถุงไข่แดง (สัปดาห์ 3-7) -> น้องน้อยขดตัวพร้อมสายสะดือเกลียว (สัปดาห์ 8-40)
 */
export function BabyFaceGrowthIcon({
  week,
  className = 'w-14 h-14',
}: {
  week: number;
  className?: string;
}) {
  const clampedWeek = Math.min(40, Math.max(1, Math.round(week || 1)));
  const progress = (clampedWeek - 1) / 39; // 0.0 -> 1.0
  const stageInfo = getBabyGrowthStageInfo(clampedWeek);
  const stage = stageInfo.stage;

  // ขยายขนาดย่อยตามสัปดาห์อย่างต่อเนื่องเพื่อให้เห็นการเติบโตชัดเจน
  const stageScale =
    stage === 1
      ? clampedWeek === 1
        ? 0.86
        : 0.96
      : stage === 2
      ? Number((0.88 + ((clampedWeek - 3) / 1) * 0.1).toFixed(3))
      : stage === 3
      ? Number((0.86 + ((clampedWeek - 5) / 2) * 0.12).toFixed(3))
      : stage === 4
      ? Number((0.88 + ((clampedWeek - 8) / 4) * 0.1).toFixed(3))
      : stage === 5
      ? Number((0.92 + ((clampedWeek - 13) / 7) * 0.1).toFixed(3))
      : stage === 6
      ? Number((0.96 + ((clampedWeek - 21) / 8) * 0.08).toFixed(3))
      : Number((1.0 + ((clampedWeek - 30) / 10) * 0.06).toFixed(3));

  const haloRadius = Number((20 + progress * 15).toFixed(2));
  const ringRadius = 43;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = Number(
    (ringCircumference * (1 - (0.05 + progress * 0.95))).toFixed(2)
  );

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      {/* พื้นหลังและวงแหวนความคืบหน้าอายุครรภ์ */}
      <circle cx="50" cy="50" r="43" fill="#FDF2F8" stroke="#FBCFE8" strokeWidth="4.2" />
      <circle
        cx="50"
        cy="50"
        r={ringRadius}
        fill="none"
        stroke="#F472B6"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeDasharray={ringCircumference}
        strokeDashoffset={ringDashOffset}
        transform="rotate(-90 50 50)"
      />

      {/* รัศมีแสงชมพูอ่อนขยายตามสัปดาห์ */}
      <circle
        cx="50"
        cy="50"
        r={haloRadius}
        fill="#FCE7F3"
        className="animate-baby-glow"
      />

      <g transform={`translate(50 50) scale(${stageScale}) translate(-50 -50)`}>
        <g className="animate-baby-sway">
          {/* ระยะที่ 1: สัปดาห์ที่ 1–2 (2D กลุ่มเซลล์เล็กๆ กลมๆ น่ารัก) */}
          {stage === 1 && clampedWeek === 1 && (
            <g>
              <g transform="translate(-3, -3)">
                <circle cx="42" cy="43" r="12" fill="#FFFFFF" stroke="#F472B6" strokeWidth="1.6" />
                <circle cx="38.5" cy="40.5" r="4.6" fill="#FBCFE8" />
                <circle cx="45.5" cy="41.5" r="4.2" fill="#F9A8D4" />
                <circle cx="41.5" cy="46.5" r="4.4" fill="#FDE6EE" />
              </g>
              <g transform="translate(4, 4)">
                <circle cx="55" cy="55" r="10.5" fill="#FFFFFF" stroke="#F472B6" strokeWidth="1.5" />
                <circle cx="52" cy="53" r="3.2" fill="#FBCFE8" />
                <circle cx="57.5" cy="52.5" r="3.1" fill="#F9A8D4" />
                <circle cx="53" cy="57.5" r="3.1" fill="#F9A8D4" />
                <circle cx="57.8" cy="57.2" r="3" fill="#FBCFE8" />
              </g>
            </g>
          )}

          {stage === 1 && clampedWeek === 2 && (
            <g>
              <circle cx="50" cy="50" r="16.5" fill="#FFFFFF" stroke="#F472B6" strokeWidth="2" />
              <circle cx="50" cy="50" r="13" fill="#FDF2F8" />
              <circle cx="45" cy="46" r="4.3" fill="#FBCFE8" />
              <circle cx="53.5" cy="45.5" r="4.1" fill="#F9A8D4" />
              <circle cx="49" cy="51.5" r="4.4" fill="#FBCFE8" />
              <circle cx="43.5" cy="53" r="3.4" fill="#F9A8D4" />
              <circle cx="55" cy="52" r="3.5" fill="#FBCFE8" />
              <circle cx="50" cy="56" r="3.4" fill="#FDE68A" />
            </g>
          )}

          {/* ระยะที่ 2: สัปดาห์ที่ 3–4 (2D ตัวอ่อนโค้งตัว C น้อย + ถุงไข่แดงกลมใส) */}
          {stage === 2 && (
            <g>
              {/* ถุงไข่แดงกลมน่ารัก */}
              <circle cx="35.5" cy="47" r="9" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.4" opacity="0.9" />
              <circle cx="33" cy="44" r="2.2" fill="#FFFFFF" opacity="0.75" />
              {/* ก้านเชื่อมถุงไข่แดง */}
              <path d="M43.5 48.5 Q47 49.5 50 51" stroke="#F9A8D4" strokeWidth="3" strokeLinecap="round" fill="none" />
              {/* ตัวอ่อน 2D โค้งตัว C + หน้ายิ้มจิ๋ว */}
              <path
                d="M44 48 C39 55, 42 65, 51 64 C58 63, 62 56, 58 49"
                fill="#FDE6D8"
              />
              <circle cx="52" cy="41" r="10.5" fill="#FFEDD5" />
              <path d="M47 40.5 Q48.8 42.5 50.5 40.5" stroke="#4A5568" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              <path d="M53.5 40.5 Q55.3 42.5 57 40.5" stroke="#4A5568" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              <circle cx="46" cy="43.5" r="1.8" fill="#F472B6" opacity="0.6" />
              <circle cx="58" cy="43.5" r="1.8" fill="#F472B6" opacity="0.6" />
              <path d="M50.5 45.5 Q52 47 53.5 45.5" stroke="#E11D48" strokeWidth="1.6" fill="none" strokeLinecap="round" />
              <path d="M49 30.5 Q52 26 55 30.5" stroke="#7A9E7E" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            </g>
          )}

          {/* ระยะที่ 3: สัปดาห์ที่ 5–7 (2D ตัวอ่อนรูปตัว C + ถุงไข่แดง + สายสะดือเริ่มต้น) */}
          {stage === 3 && (
            <g>
              {/* ถุงไข่แดงเล็กลง */}
              <circle
                cx="29"
                cy="52"
                r={clampedWeek === 5 ? 7.5 : 5.8}
                fill="#FEF3C7"
                stroke="#F59E0B"
                strokeWidth="1.3"
                opacity="0.9"
              />
              {/* ก้านสายสะดือสีชมพู */}
              <path
                d="M35 53 Q42 54 49 55"
                stroke="#F9A8D4"
                strokeWidth="3.2"
                strokeLinecap="round"
                fill="none"
                className="animate-cord-pulse"
              />
              <path
                d="M35 53 Q42 54 49 55"
                stroke="#FFF1F2"
                strokeWidth="1.2"
                strokeDasharray="2 2.6"
                strokeLinecap="round"
                fill="none"
              />
              {/* ลำตัว 2D โค้งตัว C พร้อมแขนขาจิ๋ว */}
              <path
                d="M47 45 C60 44, 65 56, 56 66 C50 72, 43 68, 45 61"
                fill="#FDE6D8"
              />
              <circle cx="44" cy="54" r="3" fill="#FFEDD5" />
              <circle cx="44" cy="65" r="3.2" fill="#FFEDD5" />
              <circle cx="49" cy="55" r="2" fill="#F472B6" opacity="0.65" />
              {/* ศีรษะและหน้ายิ้ม */}
              <circle cx="49" cy="38" r="12" fill="#FFEDD5" />
              <g className="animate-baby-blink">
                <path d="M43.5 37.5 Q45.5 35 47.5 37.5" stroke="#4A5568" strokeWidth="2.1" fill="none" strokeLinecap="round" />
                <path d="M51 37.5 Q53 35 55 37.5" stroke="#4A5568" strokeWidth="2.1" fill="none" strokeLinecap="round" />
              </g>
              <circle cx="42.5" cy="41" r="2.1" fill="#F472B6" opacity="0.6" />
              <circle cx="56" cy="41" r="2.1" fill="#F472B6" opacity="0.6" />
              <path d="M47 43.5 Q49 45.5 51 43.5" stroke="#E11D48" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              <path d="M46 26 Q49 21.5 52 26" stroke="#7A9E7E" strokeWidth="2.6" fill="none" strokeLinecap="round" />
            </g>
          )}

          {/* ระยะที่ 4: สัปดาห์ที่ 8–12 (2D เริ่มเป็นรูปร่างทารกน้อย + สายสะดือเกลียวเชื่อมหัวใจ) */}
          {stage === 4 && (
            <g>
              {/* หัวใจน้อยจุดยึดสายสะดือ */}
              <path
                d="M75 72C75 72 70 68.8 70 65.8C70 64.2 71.2 63.2 72.7 63.2C73.7 63.2 74.5 63.7 75 64.5C75.5 63.7 76.3 63.2 77.3 63.2C78.8 63.2 80 64.2 80 65.8C80 68.8 75 72 75 72Z"
                fill="#F472B6"
                opacity="0.85"
              />
              {/* สายสะดือ 2D เกลียวพาสเทล */}
              <g className="animate-cord-pulse">
                <path
                  d="M52 58 C59 64, 64 70, 72 67"
                  stroke="#F9A8D4"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M52 58 C59 64, 64 70, 72 67"
                  stroke="#FFF1F2"
                  strokeWidth="1.4"
                  strokeDasharray="2.5 3"
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
              {/* ลำตัวและแขนขาน้อย */}
              <ellipse cx="46" cy="58" rx="9.5" ry="9" fill="#FDE6D8" />
              <circle cx="37" cy="55" r="3.2" fill="#FFEDD5" />
              <circle cx="54" cy="54" r="3.2" fill="#FFEDD5" />
              <circle cx="41" cy="66" r="3.3" fill="#FFEDD5" />
              <circle cx="50" cy="66" r="3.3" fill="#FFEDD5" />
              <circle cx="51.5" cy="58" r="2" fill="#F472B6" opacity="0.65" />
              {/* ศีรษะและหน้ายิ้ม */}
              <circle cx="46" cy="40" r="13.5" fill="#FFEDD5" />
              <g className="animate-baby-blink">
                <path d="M40 39 Q42 36.5 44 39" stroke="#4A5568" strokeWidth="2.2" fill="none" strokeLinecap="round" />
                <path d="M48 39 Q50 36.5 52 39" stroke="#4A5568" strokeWidth="2.2" fill="none" strokeLinecap="round" />
              </g>
              <circle cx="39" cy="43" r="2.2" fill="#F472B6" opacity="0.6" />
              <circle cx="53" cy="43" r="2.2" fill="#F472B6" opacity="0.6" />
              <path d="M43.5 45.5 Q46 48 48.5 45.5" stroke="#E11D48" strokeWidth="1.9" fill="none" strokeLinecap="round" />
              <path d="M42.5 26.5 Q46 22 49.5 26.5" stroke="#7A9E7E" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            </g>
          )}

          {/* ระยะที่ 5: สัปดาห์ที่ 13–20 (2D ทารกน้อยขดตัวสมส่วน โบกมือ + สายสะดือคล้องวง) */}
          {stage === 5 && (
            <g>
              <path
                d="M75 72C75 72 70 68.8 70 65.8C70 64.2 71.2 63.2 72.7 63.2C73.7 63.2 74.5 63.7 75 64.5C75.5 63.7 76.3 63.2 77.3 63.2C78.8 63.2 80 64.2 80 65.8C80 68.8 75 72 75 72Z"
                fill="#F472B6"
                opacity="0.85"
              />
              <g className="animate-cord-pulse">
                <path
                  d="M52 59 C60 54, 61 73, 72 67"
                  stroke="#F472B6"
                  strokeWidth="4"
                  strokeLinecap="round"
                  fill="none"
                  opacity="0.85"
                />
                <path
                  d="M52 59 C60 54, 61 73, 72 67"
                  stroke="#FFF1F2"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeDasharray="3 3"
                  fill="none"
                />
              </g>
              <ellipse cx="45" cy="58" rx="11" ry="10.5" fill="#FDE6D8" />
              <path d="M35 54 Q29 48 31 43" stroke="#FFEDD5" strokeWidth="5.5" strokeLinecap="round" fill="none" />
              <circle cx="55" cy="54" r="3.6" fill="#FFEDD5" />
              <circle cx="39" cy="68" r="3.8" fill="#FFEDD5" />
              <circle cx="50" cy="68" r="3.8" fill="#FFEDD5" />
              <circle cx="51.5" cy="59" r="2.2" fill="#F472B6" opacity="0.7" />
              <circle cx="45" cy="38" r="15" fill="#FFEDD5" />
              <g className="animate-baby-blink">
                <path d="M38.5 37 Q40.5 34.5 42.5 37" stroke="#4A5568" strokeWidth="2.3" fill="none" strokeLinecap="round" />
                <path d="M47.5 37 Q49.5 34.5 51.5 37" stroke="#4A5568" strokeWidth="2.3" fill="none" strokeLinecap="round" />
              </g>
              <circle cx="37" cy="41.5" r="2.4" fill="#F472B6" opacity="0.6" />
              <circle cx="53" cy="41.5" r="2.4" fill="#F472B6" opacity="0.6" />
              <path d="M42.5 44 Q45 47 47.5 44" stroke="#E11D48" strokeWidth="2" fill="none" strokeLinecap="round" />
              <path d="M41.5 23 Q45 18 48.5 23" stroke="#7A9E7E" strokeWidth="3" fill="none" strokeLinecap="round" />
            </g>
          )}

          {/* ระยะที่ 6: สัปดาห์ที่ 21–29 (2D ทารกแก้มยุ้ยอ้วนจ้ำม่ำ + สายสะดือเกลียว) */}
          {stage === 6 && (
            <g>
              <path
                d="M75 72C75 72 70 68.8 70 65.8C70 64.2 71.2 63.2 72.7 63.2C73.7 63.2 74.5 63.7 75 64.5C75.5 63.7 76.3 63.2 77.3 63.2C78.8 63.2 80 64.2 80 65.8C80 68.8 75 72 75 72Z"
                fill="#F472B6"
                opacity="0.88"
              />
              <g className="animate-cord-pulse">
                <path
                  d="M52 60 C58 53, 62 74, 72 67"
                  stroke="#F472B6"
                  strokeWidth="4.6"
                  strokeLinecap="round"
                  fill="none"
                  opacity="0.9"
                />
                <path
                  d="M52 60 C58 53, 62 74, 72 67"
                  stroke="#FFF1F2"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeDasharray="3 3.2"
                  fill="none"
                />
              </g>
              <ellipse cx="44" cy="59" rx="12.5" ry="11.5" fill="#FDE6D8" />
              <circle cx="33" cy="56" r="4" fill="#FFEDD5" />
              <circle cx="55" cy="55" r="4" fill="#FFEDD5" />
              <circle cx="37" cy="69" r="4.2" fill="#FFEDD5" />
              <circle cx="49" cy="69" r="4.2" fill="#FFEDD5" />
              <circle cx="51.5" cy="60" r="2.4" fill="#F472B6" opacity="0.75" />
              <circle cx="44" cy="37" r="16.5" fill="#FFEDD5" />
              <g className="animate-baby-blink">
                <path d="M37 36 Q39 33 41 36" stroke="#4A5568" strokeWidth="2.4" fill="none" strokeLinecap="round" />
                <path d="M47 36 Q49 33 51 36" stroke="#4A5568" strokeWidth="2.4" fill="none" strokeLinecap="round" />
              </g>
              <circle cx="35" cy="40.5" r="2.7" fill="#F472B6" opacity="0.65" />
              <circle cx="53" cy="40.5" r="2.7" fill="#F472B6" opacity="0.65" />
              <path d="M41 43.5 Q44 47 47 43.5" stroke="#E11D48" strokeWidth="2.1" fill="none" strokeLinecap="round" />
              <path d="M40 20.5 Q44 15.5 48 20.5" stroke="#7A9E7E" strokeWidth="3.2" fill="none" strokeLinecap="round" />
            </g>
          )}

          {/* ระยะที่ 7: สัปดาห์ที่ 30–40 (2D ทารกจ้ำม่ำสมบูรณ์ + สายสะดือเกลียวอุ่นใจ) */}
          {stage === 7 && (
            <g>
              <path
                d="M75 72C75 72 70 68.8 70 65.8C70 64.2 71.2 63.2 72.7 63.2C73.7 63.2 74.5 63.7 75 64.5C75.5 63.7 76.3 63.2 77.3 63.2C78.8 63.2 80 64.2 80 65.8C80 68.8 75 72 75 72Z"
                fill="#EC4899"
                opacity="0.88"
              />
              <g className="animate-cord-pulse">
                <path
                  d="M53 60 C60 51, 63 75, 72 67"
                  stroke="#EC4899"
                  strokeWidth="5"
                  strokeLinecap="round"
                  fill="none"
                  opacity="0.85"
                />
                <path
                  d="M53 60 C60 51, 63 75, 72 67"
                  stroke="#FFF1F2"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray="3.2 3.2"
                  fill="none"
                />
              </g>
              <ellipse cx="44" cy="60" rx="14" ry="12.5" fill="#FDE6D8" />
              <circle cx="31.5" cy="57" r="4.4" fill="#FFEDD5" />
              <circle cx="56" cy="56" r="4.4" fill="#FFEDD5" />
              <circle cx="36" cy="71" r="4.5" fill="#FFEDD5" />
              <circle cx="50" cy="71" r="4.5" fill="#FFEDD5" />
              <circle cx="52" cy="60.5" r="2.5" fill="#EC4899" opacity="0.7" />
              <circle cx="44" cy="36.5" r="18" fill="#FFEDD5" />
              <g className="animate-baby-blink">
                <path d="M36.5 35.5 Q38.5 32.5 40.5 35.5" stroke="#4A5568" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                <path d="M47.5 35.5 Q49.5 32.5 51.5 35.5" stroke="#4A5568" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              </g>
              <circle cx="34" cy="40.5" r="3" fill="#F472B6" opacity="0.65" />
              <circle cx="54" cy="40.5" r="3" fill="#F472B6" opacity="0.65" />
              <path d="M40.5 43.5 Q44 47.5 47.5 43.5" stroke="#E11D48" strokeWidth="2.2" fill="none" strokeLinecap="round" />
              <path d="M39 19 Q42.5 14 45 19" stroke="#7A9E7E" strokeWidth="3.2" fill="none" strokeLinecap="round" />
              <path d="M44.5 19 Q47.5 14.5 50 19" stroke="#5F8263" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}
