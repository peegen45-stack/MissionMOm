import React, { useState } from 'react';
import { CheckCircle2, Circle, MapPin, Phone, ShieldAlert } from 'lucide-react';
import type {
  HospitalBagItem,
  MomProfile,
  PregnancyDetails,
} from '../types/pregnancy';

interface BirthPrepViewProps {
  pregInfo: PregnancyDetails;
  profile: MomProfile;
  onUpdateProfile: (next: MomProfile) => void;
  hospitalBag: HospitalBagItem[];
  onToggleBagItem: (id: string) => void;
  onAddBagItem: (item: HospitalBagItem) => void;
  onOpenEmergencyModal: () => void;
}

export function BirthPrepView({
  pregInfo,
  profile,
  onUpdateProfile,
  hospitalBag,
  onToggleBagItem,
  onAddBagItem,
  onOpenEmergencyModal,
}: BirthPrepViewProps) {
  const [newItemText, setNewItemText] = useState('');
  const [newItemCat, setNewItemCat] =
    useState<HospitalBagItem['category']>('ของใช้คุณแม่');
  const [activePrepGuide, setActivePrepGuide] = useState<
    'labor-signs' | 'delivery-types' | 'postpartum' | 'breastfeeding'
  >('labor-signs');

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemText.trim()) return;
    onAddBagItem({
      id: `bag-${Date.now()}`,
      category: newItemCat,
      item: newItemText.trim(),
      checked: false,
    });
    setNewItemText('');
  };

  const checkedCount = hospitalBag.filter((i) => i.checked).length;
  const bagProgress =
    hospitalBag.length > 0 ? Math.round((checkedCount / hospitalBag.length) * 100) : 0;

  return (
    <div className="space-y-4">
      <section className="bg-gradient-to-r from-[#FDF2F8] via-[#FAF8F5] to-[#E8EFE9] rounded-3xl p-5 border border-[#FBCFE8] soft-shadow">
        <span className="px-2.5 py-0.5 rounded-full bg-[#FCE7F3] text-[#BE185D] text-[12px] font-bold">
          {pregInfo.trimester === 3
            ? `ไตรมาสที่ 3 (${pregInfo.weeks} สัปดาห์) • เตรียมพร้อมคลอด`
            : `อายุครรภ์ ${pregInfo.weeks} สัปดาห์ • ศึกษาเตรียมพร้อมล่วงหน้า`}
        </span>
        <h2 className="text-lg font-bold text-[#2D3748] mt-1.5">ศูนย์เตรียมพร้อมก่อนคลอด</h2>
        <div className="mt-3 bg-white/90 px-4 py-2.5 rounded-2xl border border-[#E8EFE9] flex items-center justify-between">
          <span className="text-xs font-medium text-[#4A5568]">ความพร้อมกระเป๋าคลอด</span>
          <span className="text-sm font-extrabold text-[#3A5A3E] tabular-nums">
            {checkedCount}/{hospitalBag.length} ({bagProgress}%)
          </span>
        </div>
      </section>

      {/* โรงพยาบาล & เบอร์ฉุกเฉิน */}
      <section className="bg-white rounded-3xl p-5 border border-[#E8EFE9] soft-shadow space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#2D3748] flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#EC4899]" />
            <span>โรงพยาบาลที่จะคลอด & เบอร์ฉุกเฉิน</span>
          </h3>
          <button
            type="button"
            onClick={onOpenEmergencyModal}
            className="text-[13px] font-bold text-[#BE123C] bg-[#FFF1F2] px-2.5 py-1 rounded-lg flex items-center gap-1 shrink-0"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>อาการฉุกเฉิน</span>
          </button>
        </div>

        <div className="space-y-2.5 text-xs">
          <div>
            <label htmlFor="bp-hosp" className="text-[13px] text-[#64748B] block">
              โรงพยาบาล
            </label>
            <input
              id="bp-hosp"
              type="text"
              placeholder="ระบุชื่อโรงพยาบาลที่จะคลอด"
              value={profile.hospitalName}
              onChange={(e) =>
                onUpdateProfile({ ...profile, hospitalName: e.target.value })
              }
              className="w-full min-h-[40px] mt-0.5 px-3 py-2 rounded-xl bg-[#FAF8F5] border border-gray-200 font-bold"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="bp-hphone" className="text-[13px] text-[#64748B] block">
                เบอร์ห้องคลอด/รพ.
              </label>
              <input
                id="bp-hphone"
                type="tel"
                placeholder="เช่น 02-xxx-xxxx"
                value={profile.hospitalPhone}
                onChange={(e) =>
                  onUpdateProfile({ ...profile, hospitalPhone: e.target.value })
                }
                className="w-full min-h-[40px] mt-0.5 px-3 py-2 rounded-xl bg-[#FAF8F5] border border-gray-200 font-bold tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="bp-ephone" className="text-[13px] text-[#64748B] block">
                เบอร์ผู้ติดต่อฉุกเฉิน
              </label>
              <input
                id="bp-ephone"
                type="tel"
                placeholder="เช่น 08x-xxx-xxxx"
                value={profile.emergencyContactPhone}
                onChange={(e) =>
                  onUpdateProfile({ ...profile, emergencyContactPhone: e.target.value })
                }
                className="w-full min-h-[40px] mt-0.5 px-3 py-2 rounded-xl bg-[#FAF8F5] border border-gray-200 font-bold tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            {profile.hospitalPhone.trim() ? (
              <a
                href={`tel:${profile.hospitalPhone.trim()}`}
                className="min-h-[42px] py-2.5 rounded-xl bg-[#3A5A3E] text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>โทร รพ.</span>
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="min-h-[42px] py-2.5 rounded-xl bg-gray-100 text-gray-400 text-xs font-bold flex items-center justify-center gap-1.5 cursor-not-allowed"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>ใส่เบอร์ รพ. ก่อนโทร</span>
              </button>
            )}
            {profile.emergencyContactPhone.trim() ? (
              <a
                href={`tel:${profile.emergencyContactPhone.trim()}`}
                className="min-h-[42px] py-2.5 rounded-xl bg-[#FCE7F3] text-[#BE185D] text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>โทรฉุกเฉิน</span>
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="min-h-[42px] py-2.5 rounded-xl bg-gray-100 text-gray-400 text-xs font-bold flex items-center justify-center gap-1.5 cursor-not-allowed"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>ใส่เบอร์ฉุกเฉินก่อนโทร</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Checklist กระเป๋าคลอด */}
      <section className="bg-white rounded-3xl p-5 border border-[#E8EFE9] soft-shadow">
        <h3 className="text-sm font-bold text-[#2D3748] mb-1">
          Checklist เตรียมของไปโรงพยาบาล
        </h3>
        <p className="text-[13px] text-[#718096] mb-3">
          แตะที่รายการเพื่อเช็กว่าเตรียมเรียบร้อยแล้ว
        </p>

        <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mb-4">
          <div
            className="h-full bg-[#7A9E7E] transition-all duration-500"
            style={{ width: `${bagProgress}%` }}
          />
        </div>

        <div className="space-y-4">
          {(['เอกสารสำคัญ', 'ของใช้คุณแม่', 'ของใช้ลูกน้อย'] as const).map((cat) => (
            <div key={cat}>
              <h4 className="text-[13px] font-bold text-[#3A5A3E] mb-1.5 bg-[#F3F6F3] px-3 py-1 rounded-lg">
                {cat}
              </h4>
              <div className="space-y-1.5">
                {hospitalBag
                  .filter((i) => i.category === cat)
                  .map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => onToggleBagItem(item.id)}
                      aria-pressed={item.checked}
                      className={`w-full text-left p-3 rounded-xl border flex items-center gap-2.5 transition-colors ${
                        item.checked
                          ? 'bg-[#F0F7F1]/60 border-[#DCE6DD] text-gray-500 line-through'
                          : 'bg-[#FAF8F5] border-gray-200/70 text-[#2D3748]'
                      }`}
                    >
                      {item.checked ? (
                        <CheckCircle2 className="w-4 h-4 text-[#7A9E7E] shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-gray-300 shrink-0" />
                      )}
                      <span className="text-xs">{item.item}</span>
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddSubmit} className="mt-4 pt-3 border-t border-gray-100 space-y-2">
          <div className="flex gap-2">
            <label htmlFor="bag-cat" className="sr-only">
              หมวดหมู่ของใช้
            </label>
            <select
              id="bag-cat"
              value={newItemCat}
              onChange={(e) =>
                setNewItemCat(e.target.value as HospitalBagItem['category'])
              }
              className="min-h-[40px] px-2.5 py-2 rounded-xl bg-[#FAF8F5] border border-gray-300 text-xs"
            >
              <option value="เอกสารสำคัญ">เอกสาร</option>
              <option value="ของใช้คุณแม่">ของแม่</option>
              <option value="ของใช้ลูกน้อย">ของลูก</option>
            </select>
            <label htmlFor="bag-item" className="sr-only">
              ชื่อรายการเพิ่มเติม
            </label>
            <input
              id="bag-item"
              type="text"
              placeholder="เพิ่มรายการของใช้..."
              value={newItemText}
              onChange={(e) => setNewItemText(e.target.value)}
              className="flex-1 min-h-[40px] px-3 py-2 rounded-xl bg-[#FAF8F5] border border-gray-300 text-xs"
            />
          </div>
          <button
            type="submit"
            className="w-full min-h-[42px] py-2.5 rounded-xl bg-[#7A9E7E] text-white text-xs font-bold"
          >
            + เพิ่มรายการลงกระเป๋าคลอด
          </button>
        </form>
      </section>

      {/* คู่มือความรู้ก่อนคลอดและหลังคลอด */}
      <section className="bg-white rounded-3xl p-5 border border-[#E8EFE9] soft-shadow">
        <h3 className="text-sm font-bold text-[#2D3748] mb-3">
          คู่มือความรู้ก่อนคลอดและหลังคลอด
        </h3>

        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-3">
          {(
            [
              { id: 'labor-signs', label: 'เจ็บครรภ์จริง vs เตือน' },
              { id: 'delivery-types', label: 'คลอดธรรมชาติ vs ผ่าคลอด' },
              { id: 'postpartum', label: 'ดูแลหลังคลอดแผนไทย' },
              { id: 'breastfeeding', label: 'การให้นมแม่' },
            ] as const
          ).map((tab) => (
            <button
              type="button"
              key={tab.id}
              onClick={() => setActivePrepGuide(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                activePrepGuide === tab.id
                  ? 'bg-[#7A9E7E] text-white'
                  : 'bg-[#FAF8F5] text-[#4A5568]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activePrepGuide === 'labor-signs' && (
          <div className="space-y-3 text-xs">
            <div className="p-4 rounded-2xl bg-[#FFF1F2] border border-[#FECDD3]">
              <h4 className="font-bold text-[#BE123C] text-sm mb-1.5">
                🚨 เจ็บครรภ์จริง (ไปโรงพยาบาลทันที)
              </h4>
              <ul className="space-y-1 text-[#4A5568]">
                <li>• ปวดบีบสม่ำเสมอ ถี่ขึ้นเรื่อยๆ (ทุก 5–10 นาที)</li>
                <li>• ปวดร้าวจากหลังส่วนล่างมาที่หน้าท้องส่วนล่าง</li>
                <li>• นอนพักแล้วไม่หาย มีมูกเลือดหรือน้ำเดินร่วมด้วย</li>
              </ul>
            </div>
            <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8EFE9]">
              <h4 className="font-bold text-[#3A5A3E] text-sm mb-1.5">🌿 เจ็บครรภ์เตือน</h4>
              <ul className="space-y-1 text-[#4A5568]">
                <li>• ท้องแข็งตึงเป็นพักๆ ไม่สม่ำเสมอ ไม่ถี่ขึ้น</li>
                <li>• เมื่อนอนพักหรือเปลี่ยนท่า อาการจะค่อยๆ หายไปเอง</li>
              </ul>
            </div>
          </div>
        )}

        {activePrepGuide === 'delivery-types' && (
          <div className="space-y-3 text-xs text-[#4A5568]">
            <div className="p-4 rounded-2xl bg-[#F0F7F1] border border-[#DCE6DD]">
              <h4 className="font-bold text-[#3A5A3E] text-sm mb-1">การคลอดธรรมชาติ</h4>
              <p className="leading-relaxed">
                ฟื้นตัวเร็ว เสียเลือดน้อย โอบกอดและให้ลูกดูดนมแม่ได้ทันทีหลังคลอด และประคบสมุนไพรฟื้นฟูร่างกายได้เร็ว
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8EFE9]">
              <h4 className="font-bold text-[#2D3748] text-sm mb-1">การผ่าตัดคลอด</h4>
              <p className="leading-relaxed">
                ทำเมื่อมีข้อบ่งชี้ทางการแพทย์ เช่น ทารกไม่กลับศีรษะ รกเกาะต่ำ ควรดูแลแผลผ่าตัดตามคำแนะนำแพทย์อย่างเคร่งครัด
              </p>
            </div>
          </div>
        )}

        {activePrepGuide === 'postpartum' && (
          <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8EFE9] space-y-2 text-xs text-[#4A5568]">
            <h4 className="font-bold text-[#3A5A3E] text-sm">
              การดูแลหลังคลอดตามศาสตร์แพทย์แผนไทย
            </h4>
            <p>
              • <strong>การประคบสมุนไพร:</strong> ใช้ลูกประคบสมุนไพร (ไพล ขมิ้นชัน ตะไคร้) ช่วยกระตุ้นการไหลเวียนโลหิตและเปิดท่อน้ำนม (ทำหลังคลอดธรรมชาติ 7 วัน / ผ่าคลอด 30 วัน)
            </p>
            <p>
              • <strong>อาหารเรียกน้ำนม:</strong> แกงเลียงหัวปลี ผัดขิง ต้มจืดตำลึง และดื่มน้ำอุ่นให้เพียงพอ
            </p>
            <p>
              • <strong>ข้อควรระวังหลังคลอด:</strong> งดเครื่องดื่มสมุนไพรรสเย็นจัด (เช่น น้ำใบบัวบก น้ำแตงโม น้ำมะพร้าว) แม้จะดื่มลดร้อนในขณะตั้งครรภ์ได้ แต่หลังคลอดต้องใช้รสร้อนเพื่อช่วยฟื้นฟูร่างกายและขับน้ำคาวปลา
            </p>
          </div>
        )}

        {activePrepGuide === 'breastfeeding' && (
          <div className="p-4 rounded-2xl bg-[#FDF2F8]/60 border border-[#FBCFE8] space-y-1.5 text-xs text-[#4A5568]">
            <h4 className="font-bold text-[#BE185D] text-sm">
              หลักการ 3 ดูด เพื่อความสำเร็จในการให้นมแม่
            </h4>
            <p>
              1. <strong>ดูดเร็ว:</strong> ภายใน 30–60 นาทีแรกหลังคลอด เพื่อรับหัวน้ำนมเหลือง
            </p>
            <p>
              2. <strong>ดูดบ่อย:</strong> ทุก 2–3 ชั่วโมง (8–12 ครั้ง/วัน) เพื่อกระตุ้นน้ำนม
            </p>
            <p>
              3. <strong>ดูดถูกวิธี:</strong> ปากลูกอ้ากว้างอมลึกถึงลานนม คางชิดเต้านมแม่
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
