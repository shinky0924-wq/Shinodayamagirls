/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { HERO_IMAGE_URL } from '../data';
import LucideIcon from './LucideIcon';
import { SiteContent, getEffectiveLastUpdated } from '../siteContent';
import type { BlogArticle } from '../blogData';

interface HeroProps {
  content: SiteContent['hero'];
  lastUpdated?: string;
  onCtaclick: () => void;
  onScrollToRequirements?: () => void;
  onBlogClick?: () => void;
  articles?: BlogArticle[];
  onArticleClick?: (slug: string) => void;
}

export default function Hero({
  content,
  lastUpdated,
  onCtaclick,
  onScrollToRequirements,
}: HeroProps) {
  const effectiveUpdated = getEffectiveLastUpdated(lastUpdated);
  const reassurancePoints = [
    { icon: 'Sparkles', label: '未経験の方も相談OK' },
    { icon: 'CalendarDays', label: '週1日から相談OK' },
    { icon: 'Clock', label: '働き方の相談OK' },
    { icon: 'MessageCircle', label: 'LINEで事前相談OK' },
  ];

  const handleScrollJobs = () => {
    if (onScrollToRequirements) {
      onScrollToRequirements();
    } else {
      const el = document.getElementById('jobs');
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      className="relative pt-6 sm:pt-10 md:pt-14 pb-12 sm:pb-16 bg-gradient-to-b from-[#FFF6F8] via-[#FFFAFC] to-white overflow-hidden"
      id="hero"
    >
      <div className="max-w-[960px] mx-auto px-4 sm:px-6 relative z-10 flex flex-col items-center text-center">
        {/* Eyebrow + Freshness Badge */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-2.5 sm:mb-3">
          <p
            className="text-xs sm:text-sm font-bold tracking-[0.12em] text-[#A65D79]"
            id="hero-tagline"
          >
            {content.tagline}
          </p>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-[#EFE2E7] text-[11px] font-bold text-[#7A5463] shadow-2xs">
            <LucideIcon name="CalendarCheck" size={12} className="text-[#E85B91] shrink-0" />
            <span>{effectiveUpdated} 最新募集情報</span>
          </span>
        </div>

        {/* Main Display Title (H1) */}
        <h1
          className="font-display font-bold text-[22px] sm:text-3xl md:text-[42px] text-[#333333] leading-[1.35] mb-4 sm:mb-5 tracking-tight text-balance max-w-md sm:max-w-2xl md:max-w-3xl mx-auto"
          id="hero-title"
        >
          <span className="block text-base sm:text-xl md:text-2xl font-bold text-[#A65D79] mb-1.5 sm:mb-2">
            {content.titleLine1.includes('信太山ガールズ') ? (
              <>
                {content.titleLine1.split('信太山ガールズ')[0]}
                <span className="text-[#E85B91]">信太山ガールズ</span>
                {content.titleLine1.split('信太山ガールズ')[1]}
              </>
            ) : (
              content.titleLine1
            )}
          </span>
          <span className="block">
            {content.titleLine2.includes('、') ? (
              <>
                {content.titleLine2.split('、')[0]}、
                <br className="sm:hidden" />
                {content.titleLine2.split('、').slice(1).join('、')}
              </>
            ) : (
              content.titleLine2
            )}
          </span>
        </h1>

        {/* Concise Sub Description */}
        <div
          className="font-sans text-xs sm:text-sm md:text-base text-[#4A4A4A] leading-relaxed mb-5 sm:mb-6 max-w-md sm:max-w-2xl mx-auto text-pretty space-y-1.5"
          id="hero-description"
        >
          <p className="font-bold text-[#333333]">
            {content.descriptionLine1 || '大阪府和泉市・JR信太山駅徒歩5分の「信太山新地 求人・バイト」直営公式募集サイトです。'}
          </p>
          <p>
            {content.descriptionLine2 || '店先での顔出しなし（待機所待機）・15分3,800円〜の明確報酬・即日全額現金日払い（天引き0円）で、未経験の方も経験者の方も安心してお働きいただけます。'}
          </p>
          <p>
            {content.descriptionLine3 || '週1日や1日3〜4時間の短期・アルバイト感覚の掛け持ち（Wワーク）、個室マンション寮・託児サポートまでご希望の働き方をご案内します。'}
          </p>
        </div>

        {/* AI-Extractable Direct Definition Summary Block */}
        <div
          id="ai-direct-summary"
          className="w-full max-w-2xl mb-5 sm:mb-6 rounded-2xl bg-[#FFF9FB] border border-[#EFE2E7] px-4 py-3.5 sm:px-5 sm:py-4 text-left shadow-[0_2px_10px_rgba(166,93,121,0.04)]"
        >
          <p className="text-[11px] font-bold tracking-wider text-[#A65D79] mb-1">
            信太山新地 求人・バイト 公式要旨（30秒でわかるポイント）
          </p>
          <p className="ai-direct-answer text-xs sm:text-sm font-bold text-[#333333] leading-relaxed mb-2.5">
            信太山ガールズは大阪府和泉市・JR信太山駅徒歩5分の老舗旅館直営「お店直接求人」です。通りへの顔出し待機がなく、15分3,800円〜の明朗報酬・天引き0円の即日現金日払いで、週1日や短期バイト・副業Wワークも20歳以上の女性であれば未経験から相談できます。
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] sm:text-xs text-[#4A4A4A]">
            <li className="flex items-start gap-1.5">
              <span className="text-[#E85B91] font-bold shrink-0">・</span>
              <span>
                <strong className="text-[#333333]">待機方法：</strong>店先顔出しなし（待機所待機）
              </span>
            </li>
            <li className="flex items-start gap-1.5">
              <span className="text-[#E85B91] font-bold shrink-0">・</span>
              <span>
                <strong className="text-[#333333]">報酬基準：</strong>15分3,800円〜・即日全額日払い
              </span>
            </li>
            <li className="flex items-start gap-1.5">
              <span className="text-[#E85B91] font-bold shrink-0">・</span>
              <span>
                <strong className="text-[#333333]">シフト例：</strong>週1日〜／1日3〜4時間の短期可
              </span>
            </li>
            <li className="flex items-start gap-1.5">
              <span className="text-[#E85B91] font-bold shrink-0">・</span>
              <span>
                <strong className="text-[#333333]">応募年齢：</strong>20歳以上・事前見学のみ相談可
              </span>
            </li>
          </ul>
        </div>

        {/* 4 Reassurance Points with Subtle Icons */}
        <ul
          className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 w-full max-w-2xl mb-6 sm:mb-7"
          aria-label="信太山ガールズの安心ポイント"
          id="hero-reassurance-points"
        >
          {reassurancePoints.map((pt) => (
            <li
              key={pt.label}
              className="bg-white border border-[#EFE2E7] rounded-xl px-2.5 py-2 sm:py-2.5 flex items-center justify-center gap-1.5 shadow-[0_2px_8px_rgba(166,93,121,0.04)]"
            >
              <LucideIcon name={pt.icon} size={15} className="text-[#E85B91] shrink-0" />
              <span className="text-[11px] sm:text-xs font-bold text-[#333333] whitespace-nowrap">
                {pt.label}
              </span>
            </li>
          ))}
        </ul>

        {/* Main Image + Explicit Official Recruitment Caption */}
        <div className="w-full max-w-[820px] mb-5 sm:mb-6" id="hero-visual">
          <div className="bg-white p-2 sm:p-2.5 rounded-2xl sm:rounded-3xl border border-[#EFE2E7] shadow-[0_6px_24px_rgba(166,93,121,0.08)] overflow-hidden">
            <div className="relative rounded-xl sm:rounded-2xl overflow-hidden bg-[#F7F2EC]">
              <img
                src="/images/shinodayama_hero_banner_960w.webp"
                srcSet="/images/shinodayama_hero_banner_640w.webp 640w, /images/shinodayama_hero_banner_960w.webp 960w, /images/shinodayama_hero_banner_1792225964954.webp 1200w"
                sizes="(max-width: 640px) 92vw, 820px"
                alt="信太山新地 求人 お店直接募集 信太山ガールズ 雰囲気イメージ"
                className="w-full h-auto object-cover aspect-[1129/630] object-center"
                decoding="async"
                loading="eager"
                fetchPriority="high"
                width={1129}
                height={630}
                referrerPolicy="no-referrer"
                id="hero-img-element"
                onError={(e) => {
                  const target = e.currentTarget;
                  target.onerror = null;
                  target.src = HERO_IMAGE_URL;
                }}
              />
              <span className="absolute bottom-2.5 right-2.5 bg-black/65 backdrop-blur-xs text-white text-[11px] font-medium px-2.5 py-1 rounded-md">
                画像はイメージです
              </span>
            </div>

            {/* Integrated Clear Recruitment Bar Below Image (never ambiguous) */}
            <div className="px-3 sm:px-5 pt-2.5 pb-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-left">
              <p className="font-display font-bold text-xs sm:text-sm text-[#333333]">
                信太山新地・老舗旅館直営のお店直接募集｜天引き0円・店先顔出しなし・待機所待機
              </p>
              <span className="text-[11px] text-[#666666] shrink-0">
                ※画像はイメージです（店舗見学受付中）
              </span>
            </div>
          </div>
        </div>

        {/* Two Large Primary Action Buttons Directly Under Image (Visible in Mobile Viewport) */}
        <div
          className="w-full max-w-[640px] flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4"
          id="hero-primary-ctas"
        >
          <button
            type="button"
            onClick={onCtaclick}
            id="hero-line-cta-btn"
            className="flex-1 bg-[#06C755] hover:bg-[#05b34c] active:bg-[#049b42] text-white font-display font-bold text-sm sm:text-base py-3.5 sm:py-4 px-6 rounded-2xl shadow-[0_4px_16px_rgba(6,199,85,0.28)] hover:shadow-[0_6px_20px_rgba(6,199,85,0.36)] transition-all flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <LucideIcon name="MessageCircle" size={20} className="fill-white text-white shrink-0" />
            <span>LINEで気軽に相談する</span>
          </button>

          <button
            type="button"
            onClick={handleScrollJobs}
            id="hero-requirements-btn"
            className="sm:w-auto sm:min-w-[220px] bg-white hover:bg-[#FFF6F8] text-[#A65D79] font-display font-bold text-sm sm:text-base py-3.5 sm:py-4 px-6 rounded-2xl border-2 border-[#E2CED6] hover:border-[#A65D79] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <LucideIcon name="ClipboardList" size={18} className="text-[#E85B91] shrink-0" />
            <span>募集条件を確認する</span>
          </button>
        </div>

        <p className="text-[11px] sm:text-xs text-[#666666] mt-3">
          ※相談だけでも大丈夫です。応募を無理におすすめすることはありません。
        </p>
      </div>
    </section>
  );
}
