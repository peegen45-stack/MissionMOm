import React, { useMemo, useState } from 'react';
import { BookOpen, ChevronRight, Search, X } from 'lucide-react';
import type {
  KnowledgeArticle,
  KnowledgeCategory,
  PregnancyDetails,
} from '../types/pregnancy';
import { filterKnowledgeArticles } from '../utils/pregnancy';

interface KnowledgeBaseViewProps {
  articles: KnowledgeArticle[];
  pregInfo: PregnancyDetails;
  readArticleIds: string[];
  onOpenArticle: (article: KnowledgeArticle) => void;
}

export function KnowledgeBaseView({
  articles,
  pregInfo,
  readArticleIds,
  onOpenArticle,
}: KnowledgeBaseViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<KnowledgeCategory>('anemia');
  const [selectedTrimesterFilter, setSelectedTrimesterFilter] = useState<'all' | '1' | '2' | '3'>('all');

  const categoryCards = [
    {
      id: 'anemia' as const,
      title: 'เจาะลึกภาวะซีด',
      subtitle: '9 บทเรียนดูแลโลหิตจาง',
      emoji: '🩸',
      bg: 'bg-[#FFF1F2]',
      border: 'border-[#FECDD3]',
      accent: 'text-[#E11D48]',
    },
    {
      id: 'food' as const,
      title: 'อาหารเป็นยา & แสลง',
      subtitle: 'แก้อาการ & สิ่งควรเลี่ยง',
      emoji: '🍲',
      bg: 'bg-[#F0F7F1]',
      border: 'border-[#DCE6DD]',
      accent: 'text-[#3A5A3E]',
    },
    {
      id: 'herb' as const,
      title: 'สมุนไพร & นวดประคบ',
      subtitle: 'ปลอดภัย vs ข้อห้าม',
      emoji: '🌿',
      bg: 'bg-[#FFFBEB]',
      border: 'border-[#FDE68A]',
      accent: 'text-[#B45309]',
    },
    {
      id: 'trimester' as const,
      title: 'ดูแลตามไตรมาส',
      subtitle: 'สัปดาห์ที่ 1–40',
      emoji: '🤰',
      bg: 'bg-[#FDF2F8]',
      border: 'border-[#FBCFE8]',
      accent: 'text-[#BE185D]',
    },
    {
      id: 'birthprep' as const,
      title: 'เตรียมคลอด & เต้านม',
      subtitle: 'ก่อนคลอด & นมแม่ปลอดภัย',
      emoji: '🤱',
      bg: 'bg-[#EFF6FF]',
      border: 'border-[#BFDBFE]',
      accent: 'text-[#1D4ED8]',
    },
    {
      id: 'postpartum' as const,
      title: 'หลังคลอด & น้ำนม',
      subtitle: 'น้ำนมแม่ & คลายกังวล',
      emoji: '🍵',
      bg: 'bg-[#F5F3FF]',
      border: 'border-[#DDD6FE]',
      accent: 'text-[#6D28D9]',
    },
  ];

  const quickSearchSuggestions = [
    'น้ำนมมาน้อย',
    'อาหารแสลง',
    'ท้องผูก',
    'แสบร้อนยอดอก',
    'ตะคริว',
    'นวดไทย',
    'ดูแลเต้านม',
    'บำรุงน้ำนม',
    'ภาวะโลหิตจาง',
  ];

  const filteredArticles = useMemo(() => {
    return filterKnowledgeArticles(articles, {
      category: selectedCategory,
      trimesterFilter: selectedTrimesterFilter,
      query: searchQuery,
    });
  }, [articles, selectedCategory, selectedTrimesterFilter, searchQuery]);

  const currentCategoryInfo = categoryCards.find((c) => c.id === selectedCategory);

  const getEmojiBg = (art: KnowledgeArticle) => {
    if (art.id === 'anemia-1') return 'bg-[#FFE4E6]';
    if (art.id === 'anemia-2') return 'bg-[#FEF3C7]';
    if (art.id === 'anemia-3') return 'bg-[#DBEAFE]';
    if (art.id === 'anemia-4') return 'bg-[#F3E8FF]';
    if (art.id === 'anemia-5') return 'bg-[#DCFCE7]';
    if (art.id === 'anemia-6') return 'bg-[#E0F2FE]';
    if (art.id === 'anemia-7') return 'bg-[#FEF3C7]';
    if (art.id === 'anemia-8') return 'bg-[#FCE7F3]';
    if (art.id === 'anemia-9') return 'bg-[#FFE4E6]';
    if (art.category === 'food') return 'bg-[#F0F7F1]';
    if (art.category === 'herb') {
      return art.herbType === 'avoid' ? 'bg-[#FFE4E6]' : 'bg-[#FEF3C7]';
    }
    if (art.category === 'trimester') return 'bg-[#FDF2F8]';
    if (art.category === 'birthprep') return 'bg-[#EFF6FF]';
    if (art.category === 'postpartum') return 'bg-[#F5F3FF]';
    return 'bg-[#F3F6F3]';
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl p-5 border border-[#E8EFE9] soft-shadow">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E8EFE9] text-[#3A5A3E] text-[13px] font-bold mb-1">
              <BookOpen className="w-3 h-3" />
              <span>คลังความรู้แม่ตั้งครรภ์</span>
            </span>
            <h2 className="text-lg font-bold text-[#2D3748]">เลือกหมวดหมู่ที่สนใจ</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setSelectedTrimesterFilter('all');
              setSearchQuery('');
            }}
            className={`min-h-[36px] text-xs font-bold px-3 py-1.5 rounded-xl transition-colors shrink-0 ${
              selectedCategory === 'all' && !searchQuery
                ? 'bg-[#3A5A3E] text-white'
                : 'bg-[#F3F6F3] text-[#3A5A3E]'
            }`}
          >
            ดูทั้งหมด ({articles.length})
          </button>
        </div>

        {/* การ์ดหมวดหมู่ 2x2 ตามต้นฉบับ */}
        <div className="mt-3.5 grid grid-cols-2 gap-2.5">
          {categoryCards.map((cat) => {
            const count = articles.filter((a) => a.category === cat.id).length;
            const isSelected = selectedCategory === cat.id && !searchQuery.trim();
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  if (selectedCategory === cat.id && !searchQuery.trim()) {
                    setSelectedCategory('all');
                  } else {
                    setSelectedCategory(cat.id);
                    setSearchQuery('');
                  }
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all active:scale-95 flex flex-col justify-between ${
                  isSelected
                    ? `${cat.bg} ${cat.border} ring-2 ring-[#7A9E7E]/40 shadow-xs`
                    : 'bg-[#FAF8F5] border-[#EFECE6] hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1.5">
                  <span className="text-2xl" aria-hidden="true">
                    {cat.emoji}
                  </span>
                  <span
                    className={`text-[12px] font-bold px-2 py-0.5 rounded-full bg-white/90 tabular-nums ${cat.accent}`}
                  >
                    {count} บท
                  </span>
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[#2D3748] leading-tight">
                    {cat.title}
                  </h3>
                  <p className="text-[12px] text-[#64748B] mt-0.5">{cat.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* ช่องค้นหา + ตัวกรองไตรมาส */}
        <div className="mt-4 pt-3 border-t border-gray-100 space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-[#7A9E7E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <label htmlFor="kb-search" className="sr-only">
              ค้นหาบทความความรู้แม่ตั้งครรภ์
            </label>
            <input
              id="kb-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาบทเรียน เช่น ท้องผูก, ขิง, ค่า Hb, ไตรมาส 3..."
              className="w-full min-h-[42px] pl-10 pr-9 py-2 rounded-2xl bg-[#FAF8F5] border border-[#CBD5E1] text-xs focus:outline-none focus:border-[#7A9E7E]"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="ล้างคำค้นหา"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-gray-500"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {quickSearchSuggestions.map((sug) => {
              const isActiveSug = searchQuery.trim() === sug;
              return (
                <button
                  type="button"
                  key={sug}
                  aria-pressed={isActiveSug}
                  onClick={() => {
                    if (isActiveSug) {
                      setSearchQuery('');
                      setSelectedCategory('all');
                    } else {
                      setSearchQuery(sug);
                    }
                  }}
                  className={`text-[13px] px-2.5 py-1 rounded-full whitespace-nowrap shrink-0 transition-colors ${
                    isActiveSug
                      ? 'bg-[#3A5A3E] text-white font-semibold'
                      : 'bg-[#F3F6F3] active:bg-[#E8EFE9] text-[#3A5A3E]'
                  }`}
                >
                  {sug}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
            {(
              [
                { id: 'all', label: 'ทุกไตรมาส' },
                { id: '1', label: 'ไตรมาส 1' },
                { id: '2', label: 'ไตรมาส 2' },
                { id: '3', label: `ไตรมาส 3${pregInfo.trimester === 3 ? ' (คุณ)' : ''}` },
              ] as const
            ).map((t) => (
              <button
                type="button"
                key={t.id}
                aria-pressed={selectedTrimesterFilter === t.id}
                onClick={() =>
                  setSelectedTrimesterFilter((prev) => (prev === t.id ? 'all' : t.id))
                }
                className={`text-[13px] font-semibold px-2.5 py-1 rounded-xl whitespace-nowrap shrink-0 border ${
                  selectedTrimesterFilter === t.id
                    ? 'bg-[#3A5A3E] text-white border-[#3A5A3E]'
                    : 'bg-white text-[#4A5568] border-[#E2E8F0]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* หัวข้อหมวดหมู่ที่กำลังแสดง */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className="text-base" aria-hidden="true">
            {searchQuery.trim() ? '🔍' : currentCategoryInfo?.emoji || '📚'}
          </span>
          <div>
            <h3 className="text-sm font-bold text-[#2D3748]">
              {searchQuery.trim()
                ? `ผลการค้นหา "${searchQuery}"`
                : currentCategoryInfo?.title || 'บทเรียนทั้งหมด'}
            </h3>
            <p className="text-[13px] text-[#718096]">
              แตะที่การ์ดแต่ละบทเพื่ออ่านรายละเอียดฉบับเต็ม
            </p>
          </div>
        </div>
        <span className="text-[13px] font-bold text-[#3A5A3E] bg-white px-2.5 py-1 rounded-full border border-[#E8EFE9] tabular-nums shrink-0">
          {filteredArticles.length} บทเรียน
        </span>
      </div>

      {/* รายการบทเรียนสไตล์การ์ดแนวนอน (ใช้ Native <button>) */}
      {filteredArticles.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 text-center border border-[#E8EFE9]">
          <Search className="w-10 h-10 text-gray-300 mx-auto mb-2" />
          <h3 className="text-sm font-bold text-[#2D3748]">ไม่พบบทความที่ตรงกับคำค้นหา</h3>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setSelectedTrimesterFilter('all');
            }}
            className="mt-3 px-4 py-2 rounded-xl bg-[#7A9E7E] text-white text-xs font-bold"
          >
            แสดงบทความทั้งหมด
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredArticles.map((art, index) => {
            const isRead = readArticleIds.includes(art.id);
            const chapterLabel = art.chapter || `บทที่ ${index + 1}`;
            const defaultEmoji =
              art.category === 'food'
                ? '🍲'
                : art.category === 'herb'
                ? art.herbType === 'avoid'
                  ? '⚠️'
                  : '🌿'
                : art.category === 'trimester'
                ? '🤰'
                : art.category === 'birthprep'
                ? '👜'
                : art.category === 'postpartum'
                ? '🍵'
                : '🩸';

            return (
              <button
                type="button"
                key={art.id}
                onClick={() => onOpenArticle(art)}
                className={`w-full text-left rounded-3xl p-4 border transition-all card-hover flex items-center gap-3.5 ${
                  isRead
                    ? 'bg-[#F2F7F2] border-[#CFE0D0]'
                    : 'bg-white border-[#EFECE6] soft-shadow'
                }`}
              >
                <div
                  className={`w-[52px] h-[52px] rounded-2xl ${getEmojiBg(art)} flex items-center justify-center text-2xl shrink-0 shadow-2xs`}
                  aria-hidden="true"
                >
                  {art.iconEmoji || defaultEmoji}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center flex-wrap gap-1.5 mb-0.5">
                    <span className="text-[13px] font-bold text-[#E11D48]">
                      {chapterLabel}
                    </span>
                    {isRead && (
                      <span className="px-2 py-0.5 rounded-full bg-[#3A5A3E] text-white text-[12px] font-bold leading-none">
                        อ่านแล้ว
                      </span>
                    )}
                    {!art.chapter && (
                      <span className="text-[12px] text-[#718096]">
                        •{' '}
                        {art.category === 'postpartum'
                          ? 'หลังคลอด'
                          : `ไตรมาส ${art.trimester.join(', ')}`}
                      </span>
                    )}
                  </div>

                  <h4 className="text-sm font-bold text-[#1E293B] leading-snug line-clamp-1">
                    {art.title}
                  </h4>
                  <p className="text-xs text-[#64748B] line-clamp-1 mt-0.5">{art.summary}</p>
                </div>

                <ChevronRight className="w-5 h-5 text-[#94A3B8] shrink-0" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
