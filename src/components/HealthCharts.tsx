import React, { useState } from 'react';
import type { HealthLog } from '../types/pregnancy';

interface WeightChartProps {
  logs: HealthLog[];
  prePregnancyWeight: number;
}

export function WeightTrendChart({ logs, prePregnancyWeight }: WeightChartProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const data = logs.filter((l) => l.weight > 0).slice(-8);

  if (data.length === 0) {
    return (
      <div className="h-44 rounded-2xl bg-[#FAF8F5] border border-dashed border-[#D5DDD6] flex items-center justify-center text-xs text-[#64746B]">
        ยังไม่มีข้อมูลน้ำหนักสำหรับแสดงกราฟ
      </div>
    );
  }

  const width = 460;
  const height = 180;
  const padLeft = 42;
  const padRight = 18;
  const padTop = 20;
  const padBottom = 32;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const weights = data.map((d) => d.weight);
  const hasBaseline = prePregnancyWeight > 0;
  const boundValues = hasBaseline ? [prePregnancyWeight, ...weights] : weights;
  const minW = Math.floor(Math.min(...boundValues) - 2);
  const maxW = Math.ceil(Math.max(...boundValues) + 2);
  const range = Math.max(4, maxW - minW);

  const getX = (i: number) =>
    data.length === 1 ? padLeft + plotW / 2 : padLeft + (i / (data.length - 1)) * plotW;
  const getY = (w: number) => padTop + ((maxW - w) / range) * plotH;

  const points = data.map((d, i) => `${getX(i)},${getY(d.weight)}`).join(' ');
  const areaPoints = `${getX(0)},${padTop + plotH} ${points} ${getX(data.length - 1)},${padTop + plotH}`;

  const yTicks = [minW, Math.round((minW + maxW) / 2), maxW];
  const activeLog = selectedIndex !== null ? data[selectedIndex] : data[data.length - 1];

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-[#556358]">
        <span>
          {hasBaseline ? (
            <>
              ก่อนตั้งครรภ์ <strong className="tabular-nums text-[#263229]">{prePregnancyWeight} กก.</strong>
            </>
          ) : (
            'น้ำหนักที่บันทึกไว้'
          )}
        </span>
        {activeLog && (
          <span className="tabular-nums text-[#3F5D43] font-semibold">
            {activeLog.weekLabel}: {activeLog.weight} กก.
            {hasBaseline &&
              ` (${activeLog.weight - prePregnancyWeight >= 0 ? '+' : ''}${(
                activeLog.weight - prePregnancyWeight
              ).toFixed(1)} กก.)`}
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-44 select-none overflow-visible"
        role="img"
        aria-label="กราฟติดตามน้ำหนักคุณแม่"
      >
        <defs>
          <linearGradient id="weightAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5F8263" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#5F8263" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {yTicks.map((val) => {
          const y = getY(val);
          return (
            <g key={val}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#E4EAE5"
                strokeDasharray="3 3"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="12"
                fill="#6B7A6E"
                className="tabular-nums"
              >
                {val}
              </text>
            </g>
          );
        })}

        {data.length > 1 && <polygon points={areaPoints} fill="url(#weightAreaGrad)" />}
        {data.length > 1 && (
          <polyline
            fill="none"
            stroke="#5F8263"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={points}
          />
        )}

        {data.map((d, i) => {
          const cx = getX(i);
          const cy = getY(d.weight);
          const isSelected = selectedIndex === i;
          return (
            <g
              key={d.id}
              className="cursor-pointer"
              onClick={() => setSelectedIndex(i)}
            >
              <circle cx={cx} cy={cy} r={14} fill="transparent" />
              <circle
                cx={cx}
                cy={cy}
                r={isSelected ? 6 : 4.5}
                fill={isSelected ? '#C95D82' : '#3F5D43'}
                stroke="#FFFFFF"
                strokeWidth="2"
              />
              <text
                x={cx}
                y={height - 10}
                textAnchor="middle"
                fontSize="12"
                fill="#6B7A6E"
              >
                {d.weekLabel.replace(' สัปดาห์', 'w')}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

interface BloodPressureChartProps {
  logs: HealthLog[];
}

export function BloodPressureChart({ logs }: BloodPressureChartProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const bpLogs = logs.filter((l) => l.bpSys !== null && l.bpDia !== null).slice(-8);

  if (bpLogs.length === 0) {
    return (
      <div className="h-44 rounded-2xl bg-[#FAF8F5] border border-dashed border-[#D5DDD6] flex items-center justify-center text-xs text-[#64746B]">
        ยังไม่มีบันทึกความดันโลหิตจากโรงพยาบาล
      </div>
    );
  }

  const width = 460;
  const height = 186;
  const padLeft = 42;
  const padRight = 18;
  const padTop = 26;
  const padBottom = 32;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const minBP = 50;
  const maxBP = 160;
  const range = maxBP - minBP;

  const getX = (i: number) =>
    bpLogs.length === 1 ? padLeft + plotW / 2 : padLeft + (i / (bpLogs.length - 1)) * plotW;
  const getY = (val: number) => padTop + ((maxBP - Math.min(maxBP, Math.max(minBP, val))) / range) * plotH;

  const sysPoints = bpLogs.map((d, i) => `${getX(i)},${getY(d.bpSys as number)}`).join(' ');
  const diaPoints = bpLogs.map((d, i) => `${getX(i)},${getY(d.bpDia as number)}`).join(' ');
  const refY140 = getY(140);
  const activeLog = selectedIndex !== null ? bpLogs[selectedIndex] : bpLogs[bpLogs.length - 1];

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#556358]">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#C95D82]" /> ตัวบน
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#5B6EE1]" /> ตัวล่าง
          </span>
        </div>
        {activeLog && (
          <span className="tabular-nums font-semibold text-[#263229]">
            {activeLog.weekLabel}: {activeLog.bpSys}/{activeLog.bpDia} mmHg
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-44 select-none overflow-visible"
        role="img"
        aria-label="กราฟติดตามความดันโลหิต"
      >
        {[60, 90, 120, 140].map((val) => {
          const y = getY(val);
          const isWarningLine = val === 140;
          return (
            <g key={val}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke={isWarningLine ? '#E11D48' : '#E4EAE5'}
                strokeDasharray={isWarningLine ? '4 3' : '3 3'}
                opacity={isWarningLine ? 0.65 : 1}
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="12"
                fill={isWarningLine ? '#BE123C' : '#6B7A6E'}
                className="tabular-nums"
              >
                {val}
              </text>
            </g>
          );
        })}

        {bpLogs.length > 1 && (
          <>
            <polyline
              fill="none"
              stroke="#C95D82"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={sysPoints}
            />
            <polyline
              fill="none"
              stroke="#5B6EE1"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={diaPoints}
            />
          </>
        )}

        <text
          x={width - padRight}
          y={refY140 - 4}
          textAnchor="end"
          fontSize="11"
          fill="#BE123C"
        >
          เกณฑ์เฝ้าระวัง 140
        </text>

        {bpLogs.map((d, i) => {
          const cx = getX(i);
          const cySys = getY(d.bpSys as number);
          const cyDia = getY(d.bpDia as number);
          return (
            <g
              key={d.id}
              className="cursor-pointer"
              onClick={() => setSelectedIndex(i)}
            >
              <circle cx={cx} cy={cySys} r={12} fill="transparent" />
              <circle cx={cx} cy={cySys} r={4} fill="#C95D82" stroke="#FFFFFF" strokeWidth="1.5" />
              <circle cx={cx} cy={cyDia} r={4} fill="#5B6EE1" stroke="#FFFFFF" strokeWidth="1.5" />
              <text
                x={cx}
                y={height - 10}
                textAnchor="middle"
                fontSize="12"
                fill="#6B7A6E"
              >
                {d.weekLabel.replace(' สัปดาห์', 'w')}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
